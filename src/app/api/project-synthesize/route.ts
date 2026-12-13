import { NextResponse } from "next/server";
import {
  buildProjectContextText,
  buildSynthesisPrompt,
  parseSynthesizedJson,
} from "@/lib/project/reportSchema";
import type { NirmaCoverMetadata } from "@/types/cover";
import type { ProjectSourceInput } from "@/types/project";

// Simple in-memory rate limit: 12 requests per 10 minutes per IP
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 12;
const requestHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (requestHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (hits.length >= RATE_MAX_REQUESTS) {
    requestHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  requestHits.set(ip, hits);
  return false;
}

async function callGeminiGenerate(
  modelName: string,
  apiKey: string,
  prompt: string,
  maxOutputTokens: number
): Promise<Response> {
  const normalizedModel = modelName.startsWith("models/")
    ? modelName
    : `models/${modelName}`;

  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/${normalizedModel}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.35,
          maxOutputTokens,
        },
      }),
    }
  );
}

async function discoverRankedModels(
  apiKey: string,
  preferPro: boolean
): Promise<string[]> {
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        headers: { "x-goog-api-key": apiKey },
        cache: "no-store",
      }
    );
    if (!res.ok) return [];

    const data = (await res.json()) as {
      models?: Array<{
        name?: string;
        supportedGenerationMethods?: string[];
      }>;
    };

    const usable = (data.models ?? [])
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("generateContent") &&
          !m.name.includes("embedding") &&
          !m.name.includes("imagen") &&
          !m.name.includes("veo") &&
          !m.name.includes("tts") &&
          !m.name.includes("image") &&
          !m.name.includes("audio") &&
          !m.name.includes("gemini-2.0") &&
          !m.name.includes("gemini-1.") &&
          m.name.includes("gemini")
      )
      .map((m) => m.name!);

    // Rank newest / highest-capability models first
    const score = (name: string): number => {
      let s = 0;
      if (preferPro && name.includes("pro")) s += 90;
      if (!preferPro && name.includes("flash") && !name.includes("lite")) s += 90;
      if (name.includes("3.8")) s += 50;
      else if (name.includes("3.")) s += 35;
      else if (name.includes("2.5")) s += 15;
      if (name.includes("pro")) s += 25;
      if (name.includes("flash") && !name.includes("lite")) s += 20;
      if (name.includes("latest")) s += 4;
      if (name.includes("lite")) s -= 15;
      return s;
    };

    return usable.sort((a, b) => score(b) - score(a));
  } catch {
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          error:
            "Rate limit reached (12 AI drafts per 10 minutes). Wait a bit or use the Copy-Prompt workflow.",
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      cover?: NirmaCoverMetadata;
      sources?: ProjectSourceInput;
      apiKeyOverride?: string;
      detailLevel?: "detailed" | "standard";
    };

    if (!body.cover || !body.sources) {
      return NextResponse.json(
        { error: "Missing cover metadata or project sources." },
        { status: 400 }
      );
    }

    const detailLevel = body.detailLevel ?? "detailed";
    const contextText = buildProjectContextText(body.cover, body.sources);
    if (contextText.trim().length < 40) {
      return NextResponse.json(
        {
          error:
            "Provide more project context first (fetch a GitHub repo, paste your AI chat, or drop source files).",
        },
        { status: 400 }
      );
    }

    const apiKey = body.apiKeyOverride?.trim() || process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          code: "NO_API_KEY",
          error:
            "No server GEMINI_API_KEY is configured. Enter a free Gemini API key below or use the Copy Prompt option.",
        },
        { status: 503 }
      );
    }

    const prompt = buildSynthesisPrompt(contextText, detailLevel);
    const maxTokens = detailLevel === "detailed" ? 16384 : 6144;

    // Build candidate model queue: env override -> live ranked models -> current defaults
    const envModel = process.env.GEMINI_MODEL?.trim();
    const discovered = await discoverRankedModels(
      apiKey,
      detailLevel === "detailed"
    );
    const candidates = Array.from(
      new Set([
        ...(envModel ? [envModel] : []),
        ...discovered.slice(0, 5),
        "gemini-3.8-flash",
        "gemini-2.5-pro",
        "gemini-2.5-flash",
      ])
    );

    let geminiRes: Response | null = null;
    let firstNon404Error: Response | null = null;
    let modelUsed = candidates[0];

    for (const candidate of candidates) {
      modelUsed = candidate;
      const attempt = await callGeminiGenerate(candidate, apiKey, prompt, maxTokens);
      geminiRes = attempt;
      if (attempt.ok) {
        break;
      }
      if (attempt.status !== 404 && !firstNon404Error) {
        firstNon404Error = attempt;
      }
      // Retry next candidate only on 404 (not found) or 429 (quota)
      if (attempt.status !== 404 && attempt.status !== 429) {
        break;
      }
    }

    if (geminiRes && !geminiRes.ok && geminiRes.status === 404 && firstNon404Error) {
      geminiRes = firstNon404Error;
    }

    if (!geminiRes || !geminiRes.ok) {
      let apiMessage = "";
      try {
        if (geminiRes) {
          const errJson = (await geminiRes.json()) as {
            error?: { message?: string };
          };
          apiMessage = errJson.error?.message || "";
        }
      } catch {
        // Ignore parse failure
      }

      const status = geminiRes?.status ?? 502;
      return NextResponse.json(
        {
          error:
            status === 400 || status === 403
              ? `Gemini API rejected the key/request${apiMessage ? `: ${apiMessage}` : "."}`
              : `Gemini API error (${status})${
                  apiMessage ? `: ${apiMessage}` : ". Try again or use Copy Prompt."
                }`,
        },
        { status: 502 }
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawOutput = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    if (!rawOutput) {
      return NextResponse.json(
        { error: "AI returned an empty response. Try again." },
        { status: 502 }
      );
    }

    const result = parseSynthesizedJson(rawOutput);
    result.modelUsed = modelUsed.replace(/^models\//, "");
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to synthesize project report JSON." },
      { status: 500 }
    );
  }
}
