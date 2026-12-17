"use client";

import { useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCopy,
  FileUp,
  FolderGit2,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  buildProjectContextText,
  buildSynthesisPrompt,
  parseSynthesizedJson,
  type SynthesizedReportPayload,
} from "@/lib/project/reportSchema";
import type { NirmaCoverMetadata } from "@/types/cover";
import type { ProjectSourceInput } from "@/types/project";

interface SourceIngestPanelProps {
  cover: NirmaCoverMetadata;
  sources: ProjectSourceInput;
  onUpdateSources: (patch: Partial<ProjectSourceInput>) => void;
  onApplyDraft: (payload: SynthesizedReportPayload) => void;
  onNotice: (message: string) => void;
}

const SHARE_URL_PATTERN =
  /https?:\/\/(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com|g\.co\/gemini)\/[^\s]+/i;

export function SourceIngestPanel({
  cover,
  sources,
  onUpdateSources,
  onApplyDraft,
  onNotice,
}: SourceIngestPanelProps) {
  const [isFetchingRepo, setIsFetchingRepo] = useState(false);
  const [repoMeta, setRepoMeta] = useState<string | null>(null);
  const [showRepoSummary, setShowRepoSummary] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [detailLevel, setDetailLevel] = useState<"detailed" | "standard">(
    "detailed",
  );
  const [lastModelUsed, setLastModelUsed] = useState<string | null>(null);
  const [showKeyTools, setShowKeyTools] = useState(false);
  const [apiKeyOverride, setApiKeyOverride] = useState("");
  const [manualJson, setManualJson] = useState("");
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const onlyShareLinkPasted =
    sources.chatTranscript.trim().length < 220 &&
    SHARE_URL_PATTERN.test(sources.chatTranscript);

  const handleFetchGithub = async () => {
    if (!sources.githubUrl.trim()) {
      setErrorBanner("Enter a public GitHub repository URL first.");
      return;
    }
    setErrorBanner(null);
    setIsFetchingRepo(true);

    try {
      const res = await fetch("/api/github-fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUrl: sources.githubUrl.trim() }),
      });
      const data = (await res.json()) as {
        error?: string;
        repoFullName?: string;
        primaryLanguage?: string;
        fileCount?: number;
        summaryText?: string;
      };

      if (!res.ok || !data.summaryText) {
        setErrorBanner(data.error || "Failed to fetch GitHub repository.");
        return;
      }

      onUpdateSources({ fetchedRepoSummary: data.summaryText });
      setRepoMeta(
        `${data.repoFullName} · ${data.fileCount ?? 0} files · ${data.primaryLanguage || "Mixed"}`,
      );
      onNotice(`Fetched ${data.repoFullName} successfully.`);
    } catch {
      setErrorBanner("Network error while fetching GitHub repository.");
    } finally {
      setIsFetchingRepo(false);
    }
  };

  const handleUploadContextFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const chunks: string[] = [];
    for (const file of files.slice(0, 8)) {
      const content = (await file.text()).slice(0, 3000);
      chunks.push(`--- ${file.name} ---\n${content}`);
    }

    const existing = sources.uploadedFilesText?.trim();
    const combined = existing
      ? `${existing}\n\n${chunks.join("\n\n")}`
      : chunks.join("\n\n");

    onUpdateSources({ uploadedFilesText: combined.slice(0, 14000) });
    onNotice(`Added ${files.length} file(s) to project context.`);
    e.target.value = "";
  };

  const handleSynthesizeWithAi = async () => {
    setErrorBanner(null);
    setIsSynthesizing(true);

    try {
      const res = await fetch("/api/project-synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cover,
          sources,
          detailLevel,
          apiKeyOverride: apiKeyOverride.trim() || undefined,
        }),
      });

      const data = (await res.json()) as SynthesizedReportPayload & {
        code?: string;
        error?: string;
      };

      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          setShowKeyTools(true);
        }
        setErrorBanner(data.error || "AI synthesis failed.");
        return;
      }

      onApplyDraft(data);
      setLastModelUsed(data.modelUsed ?? null);
      onNotice(
        data.modelUsed
          ? `Draft generated with ${data.modelUsed}! Review & export below.`
          : "Generated structured report draft! Review and edit sections below.",
      );
    } catch {
      setErrorBanner("Network error during AI synthesis.");
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleCopyPrompt = async () => {
    const ctx = buildProjectContextText(cover, sources);
    if (ctx.trim().length < 20) {
      setErrorBanner(
        "Add a GitHub repo, chat text, or notes before copying the prompt.",
      );
      return;
    }
    const prompt = buildSynthesisPrompt(ctx, detailLevel);
    await navigator.clipboard.writeText(prompt);
    onNotice(
      "Copied structured prompt! Paste it into ChatGPT/Gemini, then paste JSON below.",
    );
  };

  const handleImportManualJson = () => {
    setErrorBanner(null);
    try {
      const payload = parseSynthesizedJson(manualJson);
      onApplyDraft(payload);
      setManualJson("");
      onNotice("Imported JSON into report sections.");
    } catch {
      setErrorBanner(
        "Invalid JSON format. Copy the full JSON object from your AI reply.",
      );
    }
  };

  return (
    <section className="border border-[#DFDDD4] bg-white p-5 dark:border-[#2B332B] dark:bg-[#151915]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFDDD4] pb-3.5 dark:border-[#2B332B]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156] dark:text-[#A2ACA0]">
            Step 1 · Source Ingestion
          </p>
          <h3 className="mt-0.5 text-base font-medium text-[#161815] dark:text-[#F1EFE8]">
            GitHub Repo, AI Chat, or Project Files
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#273621] px-2.5 py-1 text-[11px] font-medium text-white dark:bg-[#495E40]">
          <Sparkles className="h-3 w-3" />
          AI Draft Builder
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {/* GitHub Repo Fetcher */}
        <div>
          <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
            Public GitHub Repository URL
          </span>
          <div className="mt-1 flex gap-2">
            <input
              type="url"
              value={sources.githubUrl}
              onChange={(e) => onUpdateSources({ githubUrl: e.target.value })}
              placeholder="https://github.com/username/project-repo"
              className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
            <button
              type="button"
              onClick={() => void handleFetchGithub()}
              disabled={isFetchingRepo}
              className="inline-flex shrink-0 items-center gap-1.5 bg-[#0B0C0B] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
            >
              {isFetchingRepo ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FolderGit2 className="h-3.5 w-3.5" />
              )}
              {isFetchingRepo ? "Fetching..." : "Fetch Repo"}
            </button>
          </div>

          {sources.fetchedRepoSummary ? (
            <div className="mt-2 border border-[#D2D6C8] bg-[#F3F2EC] px-3 py-2 text-xs text-[#273621] dark:border-[#394A32] dark:bg-[#1E281B] dark:text-[#C7D9B7]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {repoMeta || "GitHub repository context loaded"}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowRepoSummary((prev) => !prev)}
                    className="text-[11px] font-medium underline underline-offset-2 hover:opacity-75 cursor-pointer"
                  >
                    {showRepoSummary ? "Hide context" : "View context"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSources({ fetchedRepoSummary: "" });
                      setRepoMeta(null);
                      setShowRepoSummary(false);
                    }}
                    className="text-[11px] text-[#5A6156] hover:text-[#991B1B] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {showRepoSummary ? (
                <pre className="mt-2 max-h-44 overflow-auto border border-[#DFDDD4] bg-white p-2.5 font-mono text-[10.5px] leading-relaxed text-[#161815] dark:border-[#2B332B] dark:bg-[#101310] dark:text-[#E7ECE1]">
                  {sources.fetchedRepoSummary}
                </pre>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Paste AI Chat */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Paste ChatGPT / Claude / Gemini Conversation or Project
              Description
            </span>
          </div>
          <textarea
            rows={5}
            value={sources.chatTranscript}
            onChange={(e) =>
              onUpdateSources({ chatTranscript: e.target.value })
            }
            placeholder="Open your AI chat, press Ctrl+A then Ctrl+C, and paste the conversation here (works across ChatGPT, Claude, Gemini, and Cursor)..."
            className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
          />
          {onlyShareLinkPasted ? (
            <div className="mt-1.5 flex items-start gap-2 border border-[#E5D3B3] bg-[#FDF8EF] px-3 py-2 text-[11px] text-[#7A4E12] dark:border-[#5D4927] dark:bg-[#261E11] dark:text-[#FCD34D]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                ChatGPT/Claude/Gemini share links block automated scraping via
                Cloudflare. Open that link in your browser, press{" "}
                <code className="font-mono">Ctrl+A</code> →{" "}
                <code className="font-mono">Ctrl+C</code>, and paste the text
                above instead.
              </span>
            </div>
          ) : null}
        </div>

        {/* Upload Files + Extra Notes */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Upload Source / README Files
            </span>
            <label className="mt-1 flex cursor-pointer items-center justify-between border border-dashed border-[#B8B5A8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#5A6156] transition hover:border-[#495E40] hover:text-[#161815] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#A2ACA0] dark:hover:border-[#8FB37C] dark:hover:text-[#F1EFE8]">
              <span className="inline-flex items-center gap-1.5">
                <FileUp className="h-3.5 w-3.5" />
                {sources.uploadedFilesText
                  ? `Loaded (${Math.round(sources.uploadedFilesText.length / 1000)}k chars)`
                  : "Browse .py, .cpp, .ts, .md..."}
              </span>
              <input
                type="file"
                multiple
                accept=".py,.cpp,.cc,.c,.java,.ts,.tsx,.js,.jsx,.sql,.md,.txt,.json"
                onChange={handleUploadContextFiles}
                className="hidden"
              />
            </label>
            {sources.uploadedFilesText ? (
              <button
                type="button"
                onClick={() => onUpdateSources({ uploadedFilesText: "" })}
                className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#5A6156] hover:text-[#991B1B] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Clear uploaded context
              </button>
            ) : null}
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Extra Instructions / Focus
            </span>
            <input
              type="text"
              value={sources.extraNotes}
              onChange={(e) => onUpdateSources({ extraNotes: e.target.value })}
              placeholder="e.g. Emphasize Dijkstra algorithm & React UI"
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
          </label>
        </div>

        {errorBanner ? (
          <div className="flex items-start gap-2 border border-[#E5B8B8] bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#991B1B] dark:border-[#6B2828] dark:bg-[#2A1414] dark:text-[#FCA5A5]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        ) : null}

        {/* Depth Selector + Synthesize CTA */}
        <div className="space-y-3 border-t border-[#DFDDD4] pt-4 dark:border-[#2B332B]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Report Depth &amp; Model Tier
            </span>
            <div className="flex border border-[#DFDDD4] bg-[#F3F2EC] p-0.5 text-[11px] font-medium dark:border-[#2B332B] dark:bg-[#101310]">
              <button
                type="button"
                onClick={() => setDetailLevel("detailed")}
                className={`px-2.5 py-1 transition cursor-pointer ${
                  detailLevel === "detailed"
                    ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                    : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                }`}
              >
                Detailed (8–14p)
              </button>
              <button
                type="button"
                onClick={() => setDetailLevel("standard")}
                className={`px-2.5 py-1 transition cursor-pointer ${
                  detailLevel === "standard"
                    ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                    : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                }`}
              >
                Concise (4–6p)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleSynthesizeWithAi()}
                disabled={isSynthesizing}
                className="inline-flex items-center gap-2 bg-[#0B0C0B] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
              >
                {isSynthesizing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {isSynthesizing
                  ? "Synthesizing Deep Report..."
                  : "Generate Report Draft (AI)"}
              </button>
              {lastModelUsed ? (
                <span className="font-mono text-[11px] text-[#495E40] dark:text-[#A9C496]">
                  via {lastModelUsed}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
