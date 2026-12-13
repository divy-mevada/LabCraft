import type { NirmaCoverMetadata } from "@/types/cover";
import type { SupportedLanguage } from "@/types/lab";
import type {
  ArchitectureStep,
  ProjectModule,
  ProjectSections,
  ProjectSourceInput,
  ProjectTable,
} from "@/types/project";

export interface SynthesizedReportPayload {
  suggestedTitle?: string;
  modelUsed?: string;
  sections: Omit<ProjectSections, "screenshots">;
}

const VALID_LANGUAGES = new Set<SupportedLanguage>([
  "c",
  "cpp",
  "python",
  "java",
  "sql",
  "javascript",
  "typescript",
  "plaintext",
]);

/**
 * Combines user-provided project sources into a rich bounded context string.
 */
export function buildProjectContextText(
  cover: NirmaCoverMetadata,
  sources: ProjectSourceInput
): string {
  const blocks: string[] = [];

  if (cover.subjectName.trim() || cover.courseCode.trim() || cover.reportTitle.trim()) {
    blocks.push(
      `Metadata:\nSubject: ${cover.subjectName || "N/A"}\nCourse Code: ${cover.courseCode || "N/A"}\nSubmission Type: ${cover.submissionType}\nWorking Title: ${cover.reportTitle || "Not specified"}`
    );
  }

  if (sources.fetchedRepoSummary?.trim()) {
    blocks.push(`=== GITHUB REPOSITORY CONTEXT ===\n${sources.fetchedRepoSummary.trim()}`);
  }
  if (sources.chatTranscript.trim()) {
    blocks.push(`=== AI CHAT / DISCUSSION TRANSCRIPT ===\n${sources.chatTranscript.trim()}`);
  }
  if (sources.uploadedFilesText?.trim()) {
    blocks.push(`=== UPLOADED SOURCE / DOC FILES ===\n${sources.uploadedFilesText.trim()}`);
  }
  if (sources.extraNotes.trim()) {
    blocks.push(`=== STUDENT NOTES ===\n${sources.extraNotes.trim()}`);
  }

  return blocks.join("\n\n").slice(0, 38000);
}

/**
 * Builds the deep structured academic synthesis prompt shared by the API route and Copy-Prompt fallback.
 */
export function buildSynthesisPrompt(
  contextText: string,
  detailLevel: "detailed" | "standard" = "detailed"
): string {
  const depthHint =
    detailLevel === "detailed"
      ? "Write thorough, publication-grade engineering documentation suitable for an 8–14 page Nirma University submission. Expand every section with concrete technical explanations grounded in the files, routes, schemas, and logic present in the sources."
      : "Write clear, concise academic sections suitable for a 4–6 page submission.";

  return `You are a senior academic technical writer helping a Nirma University engineering student prepare a formal Project / Case Study Report.

${depthHint}
Using ONLY the provided project sources below (never fabricate benchmark numbers, accuracy %, or features absent from the sources), return a single valid JSON object matching this exact schema:
{
  "suggestedTitle": "Formal academic project or case study title",
  "abstract": "180-240 word formal abstract covering context, problem, architecture, implementation, and outcomes",
  "introduction": "2-3 rich paragraphs introducing the domain background, motivation, and scope of the system",
  "problemStatement": "Detailed 1-2 paragraph problem statement describing limitations of manual/existing approaches and what this project solves",
  "objectives": ["5 to 6 specific, measurable engineering objectives"],
  "systemArchitecture": "2-3 paragraphs explaining architecture layers, component interactions, state/data flow, and key technical decisions",
  "architectureFlow": [
    { "label": "Short Stage Name (e.g. Client UI)", "detail": "Key responsibility (3-6 words)" }
  ],
  "techStack": ["List of actual technologies, frameworks, and libraries detected in the sources"],
  "tables": [
    {
      "title": "Table 1: Technology Stack & Component Roles",
      "headers": ["Layer / Category", "Technology", "Responsibility in System"],
      "rows": [["Frontend", "Example", "Role"]]
    },
    {
      "title": "Table 2: Functional Module Specifications",
      "headers": ["Module", "Input", "Processing / Logic", "Output"],
      "rows": [["Module A", "Input", "Logic", "Output"]]
    },
    {
      "title": "Table 3: Verification & Test Scenarios",
      "headers": ["Test ID", "Scenario", "Expected Behavior", "Status"],
      "rows": [["TC-01", "Scenario", "Expected outcome", "Observed / Verified"]]
    }
  ],
  "modules": [
    {
      "title": "Module Name (4 to 7 modules covering the codebase)",
      "description": "Thorough 2-paragraph technical explanation referencing actual files, APIs, components, or algorithms seen in the sources",
      "language": "cpp | python | java | sql | javascript | typescript | c | plaintext",
      "codeSnippet": "Representative 8-18 line snippet adapted/quoted from the provided code, or empty string if conceptual"
    }
  ],
  "resultsAndDiscussion": "2 detailed paragraphs discussing system behavior, edge-case handling, usability, and qualitative observations",
  "conclusionAndFutureScope": "2 paragraphs summarizing achievements and 3-4 concrete future enhancements",
  "references": ["4-6 real citations to official docs, frameworks, or standards mentioned in the project"]
}

Rules:
- Output ONLY raw JSON (no markdown fences, no commentary).
- architectureFlow must have 4 to 6 sequential stages matching the real system pipeline.
- tables must have 2 to 3 useful, accurate tables with 3-6 rows each; every row must match headers length.
- Keep academic tone formal, precise, and grounded in the source files.

PROJECT SOURCES:
${contextText}`;
}

/**
 * Safely parses and normalizes raw JSON text returned by an LLM or pasted manually.
 */
export function parseSynthesizedJson(rawText: string): SynthesizedReportPayload {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;

  const toStringList = (val: unknown): string[] =>
    Array.isArray(val)
      ? val.map((item) => String(item ?? "").trim()).filter(Boolean)
      : [];

  const rawModules = Array.isArray(parsed.modules) ? parsed.modules : [];
  const modules: ProjectModule[] = rawModules
    .map((m, idx): ProjectModule | null => {
      if (!m || typeof m !== "object") return null;
      const obj = m as Record<string, unknown>;
      const title = String(obj.title ?? "").trim() || `Module ${idx + 1}`;
      const description = String(obj.description ?? "").trim();
      const rawLang = String(obj.language ?? "plaintext").toLowerCase() as SupportedLanguage;
      const language = VALID_LANGUAGES.has(rawLang) ? rawLang : "plaintext";
      const codeSnippet = String(obj.codeSnippet ?? "").trim();

      return {
        id: `mod-${crypto.randomUUID()}`,
        title,
        description,
        language,
        codeSnippet: codeSnippet || undefined,
      };
    })
    .filter((m): m is ProjectModule => m !== null);

  const rawFlow = Array.isArray(parsed.architectureFlow) ? parsed.architectureFlow : [];
  const architectureFlow: ArchitectureStep[] = rawFlow
    .map((step): ArchitectureStep | null => {
      if (!step || typeof step !== "object") return null;
      const obj = step as Record<string, unknown>;
      const label = String(obj.label ?? "").trim();
      if (!label) return null;
      return {
        id: `af-${crypto.randomUUID()}`,
        label,
        detail: String(obj.detail ?? "").trim() || undefined,
      };
    })
    .filter((s): s is ArchitectureStep => s !== null);

  const rawTables = Array.isArray(parsed.tables) ? parsed.tables : [];
  const tables: ProjectTable[] = rawTables
    .map((tbl, idx): ProjectTable | null => {
      if (!tbl || typeof tbl !== "object") return null;
      const obj = tbl as Record<string, unknown>;
      const headers = toStringList(obj.headers);
      const rawRows = Array.isArray(obj.rows) ? obj.rows : [];
      const rows = rawRows
        .filter((r): r is unknown[] => Array.isArray(r))
        .map((r) => {
          const cells = r.map((c) => String(c ?? "").trim());
          while (cells.length < headers.length) cells.push("—");
          return cells.slice(0, Math.max(1, headers.length));
        });

      if (headers.length === 0 || rows.length === 0) return null;
      return {
        id: `tbl-${crypto.randomUUID()}`,
        title: String(obj.title ?? "").trim() || `Table ${idx + 1}`,
        headers,
        rows,
      };
    })
    .filter((t): t is ProjectTable => t !== null);

  return {
    suggestedTitle:
      typeof parsed.suggestedTitle === "string"
        ? parsed.suggestedTitle.trim()
        : undefined,
    sections: {
      abstract: String(parsed.abstract ?? "").trim(),
      introduction: String(parsed.introduction ?? "").trim(),
      problemStatement: String(parsed.problemStatement ?? "").trim(),
      objectives: toStringList(parsed.objectives),
      systemArchitecture: String(parsed.systemArchitecture ?? "").trim(),
      architectureFlow,
      techStack: toStringList(parsed.techStack),
      tables,
      modules,
      resultsAndDiscussion: String(parsed.resultsAndDiscussion ?? "").trim(),
      conclusionAndFutureScope: String(parsed.conclusionAndFutureScope ?? "").trim(),
      references: toStringList(parsed.references),
    },
  };
}
