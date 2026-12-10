import { refractor } from "refractor";
import type { SupportedLanguage } from "@/types/lab";

export interface SyntaxToken {
  text: string;
  color: string;
  bold?: boolean;
  italic?: boolean;
}

interface HastText {
  type: "text";
  value: string;
}

interface HastElement {
  type: "element";
  properties?: {
    className?: string[] | string;
  };
  children?: HastChild[];
}

type HastChild = HastText | HastElement | { type: string };

const DEFAULT_INK = "161815";

/**
 * Print-friendly high-contrast syntax colors (hex without leading #)
 * shared across both PDF and Word (.docx) exporters.
 */
const TOKEN_COLOR_MAP: Record<string, { color: string; bold?: boolean; italic?: boolean }> = {
  comment: { color: "6B7280", italic: true },
  prolog: { color: "6B7280", italic: true },
  doctype: { color: "6B7280", italic: true },
  cdata: { color: "6B7280", italic: true },
  punctuation: { color: "4B5563" },
  keyword: { color: "1D4ED8", bold: true },
  "control-flow": { color: "1D4ED8", bold: true },
  directive: { color: "7C2D12", bold: true },
  macro: { color: "7C2D12", bold: true },
  string: { color: "166534" },
  char: { color: "166534" },
  "template-string": { color: "166534" },
  regex: { color: "166534" },
  number: { color: "B45309" },
  boolean: { color: "B45309", bold: true },
  constant: { color: "B45309" },
  function: { color: "6D28D9" },
  "class-name": { color: "0F766E", bold: true },
  builtin: { color: "0F766E" },
  operator: { color: "991B1B" },
  variable: { color: "161815" },
  property: { color: "0369A1" },
  parameter: { color: "374151" },
};

const REFRACTOR_LANG_MAP: Record<SupportedLanguage, string | null> = {
  c: "c",
  cpp: "cpp",
  python: "python",
  java: "java",
  sql: "sql",
  javascript: "javascript",
  typescript: "typescript",
  plaintext: null,
};

function resolveTokenStyle(classes: string[]): {
  color: string;
  bold?: boolean;
  italic?: boolean;
} {
  for (let i = classes.length - 1; i >= 0; i -= 1) {
    const cls = classes[i];
    if (cls !== "token" && TOKEN_COLOR_MAP[cls]) {
      return TOKEN_COLOR_MAP[cls];
    }
  }
  return { color: DEFAULT_INK };
}

function collectTokens(
  nodes: HastChild[],
  inheritedClasses: string[],
  out: Array<SyntaxToken>
): void {
  for (const node of nodes) {
    if (node.type === "text" && "value" in node) {
      const style = resolveTokenStyle(inheritedClasses);
      out.push({
        text: node.value,
        color: style.color,
        bold: style.bold,
        italic: style.italic,
      });
    } else if (node.type === "element" && "children" in node) {
      const rawClass = node.properties?.className;
      const ownClasses = Array.isArray(rawClass)
        ? rawClass.map(String)
        : typeof rawClass === "string"
        ? rawClass.split(/\s+/)
        : [];
      collectTokens(
        node.children ?? [],
        [...inheritedClasses, ...ownClasses],
        out
      );
    }
  }
}

/**
 * Tokenizes source code into per-line syntax-highlighted spans.
 * Safely handles multi-line comments/strings by splitting on newlines.
 */
export function tokenizeCodeToLines(
  code: string,
  language: SupportedLanguage
): SyntaxToken[][] {
  const normalized = code.replace(/\r\n/g, "\n");
  if (!normalized) return [];

  const targetLang = REFRACTOR_LANG_MAP[language];
  let flatTokens: SyntaxToken[] = [];

  if (targetLang && refractor.registered(targetLang)) {
    try {
      const root = refractor.highlight(normalized, targetLang);
      collectTokens(root.children as HastChild[], [], flatTokens);
    } catch {
      flatTokens = [{ text: normalized, color: DEFAULT_INK }];
    }
  } else {
    flatTokens = [{ text: normalized, color: DEFAULT_INK }];
  }

  const lines: SyntaxToken[][] = [[]];

  for (const token of flatTokens) {
    const parts = token.text.split("\n");
    for (let i = 0; i < parts.length; i += 1) {
      if (i > 0) {
        lines.push([]);
      }
      const chunk = parts[i];
      if (chunk.length > 0) {
        lines[lines.length - 1].push({
          text: chunk,
          color: token.color,
          bold: token.bold,
          italic: token.italic,
        });
      }
    }
  }

  return lines;
}
