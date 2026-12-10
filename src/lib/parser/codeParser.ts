import type { SupportedLanguage } from "@/types/lab";

const EXTENSION_LANGUAGE_MAP: Record<string, SupportedLanguage> = {
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  py: "python",
  java: "java",
  sql: "sql",
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  txt: "plaintext",
};

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  c: "C",
  cpp: "C++",
  python: "Python",
  java: "Java",
  sql: "SQL",
  javascript: "JavaScript",
  typescript: "TypeScript",
  plaintext: "Plain Text",
};

/**
 * Infers a supported programming language from a filename extension.
 */
export function detectLanguageFromFilename(filename: string): SupportedLanguage {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_LANGUAGE_MAP[ext] ?? "plaintext";
}

/**
 * Converts a filename like "exp3_binary_search.cpp" into "Binary Search".
 */
export function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  const cleaned = base
    .replace(/^(exp|expt|prac|practical|lab|p)[_\-\s]*\d*[_\-\s]*/i, "")
    .replace(/[_\-]+/g, " ")
    .trim();

  if (!cleaned) {
    return base.replace(/[_\-]+/g, " ").trim() || "Untitled Practical";
  }

  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Extracts a leading Aim comment (e.g. "// Aim: ..." or "# Aim: ...") if present.
 */
export function extractAimFromCode(code: string): string {
  const lines = code.split(/\r?\n/).slice(0, 12);
  for (const line of lines) {
    const match = line.match(/^\s*(?:\/\/|#|\/\*+|\*|--)\s*aim\s*[:\-]\s*(.+?)(?:\*\/)?\s*$/i);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return "";
}

/**
 * Normalizes line endings, expands tabs to 4 spaces, strips trailing spaces,
 * and removes accidental uniform leading indentation across all non-empty lines.
 */
export function normalizeCodeIndentation(rawCode: string): string {
  const normalizedLines = rawCode
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\t/g, "    ").replace(/\s+$/, ""));

  const nonEmptyLines = normalizedLines.filter((line) => line.trim().length > 0);
  if (nonEmptyLines.length === 0) return "";

  const minIndent = nonEmptyLines.reduce((min, line) => {
    const leadingSpaces = line.match(/^ */)?.[0].length ?? 0;
    return Math.min(min, leadingSpaces);
  }, Infinity);

  if (!Number.isFinite(minIndent) || minIndent === 0) {
    return normalizedLines.join("\n").trimEnd();
  }

  return normalizedLines
    .map((line) => (line.length >= minIndent ? line.slice(minIndent) : line))
    .join("\n")
    .trimEnd();
}
