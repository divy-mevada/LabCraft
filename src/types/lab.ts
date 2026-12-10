import type { NirmaCoverMetadata } from "./cover";

export type SupportedLanguage =
  | "c"
  | "cpp"
  | "python"
  | "java"
  | "sql"
  | "javascript"
  | "typescript"
  | "plaintext";

export interface OutputImage {
  id: string;
  name: string;
  dataUrl: string;
  caption?: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface PracticalItem {
  id: string;
  order: number;
  title: string;
  date?: string;
  aim: string;
  inputNotes?: string;
  language: SupportedLanguage;
  code: string;
  outputText?: string;
  outputImages: OutputImage[];
}

export interface LabTemplateOptions {
  showCoverPage: boolean;
  showIndexTable: boolean;
  showLineNumbers: boolean;
  showInputSection: boolean;
  pageSize: "A4" | "LETTER";
}

export interface LabProject {
  id: string;
  cover: NirmaCoverMetadata;
  practicals: PracticalItem[];
  templateOptions: LabTemplateOptions;
  updatedAt: number;
}

export const DEFAULT_LAB_TEMPLATE_OPTIONS: LabTemplateOptions = {
  showCoverPage: true,
  showIndexTable: true,
  showLineNumbers: true,
  showInputSection: false,
  pageSize: "A4",
};
