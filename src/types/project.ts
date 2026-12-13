import type { NirmaCoverMetadata } from "./cover";
import type { OutputImage, SupportedLanguage } from "./lab";

export interface ProjectModule {
  id: string;
  title: string;
  description: string;
  language?: SupportedLanguage;
  codeSnippet?: string;
}

export interface ProjectTable {
  id: string;
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ArchitectureStep {
  id: string;
  label: string;
  detail?: string;
}

export interface ProjectSourceInput {
  githubUrl: string;
  fetchedRepoSummary?: string;
  chatTranscript: string;
  uploadedFilesText?: string;
  extraNotes: string;
}

export interface ProjectTemplateOptions {
  showCoverPage: boolean;
  showCertificate: boolean;
  showTableOfContents: boolean;
  showArchitectureDiagram: boolean;
  pageSize: "A4" | "LETTER";
}

export const DEFAULT_PROJECT_TEMPLATE_OPTIONS: ProjectTemplateOptions = {
  showCoverPage: true,
  showCertificate: false,
  showTableOfContents: true,
  showArchitectureDiagram: true,
  pageSize: "A4",
};

export interface ProjectSections {
  abstract: string;
  introduction?: string;
  problemStatement: string;
  objectives: string[];
  systemArchitecture: string;
  architectureFlow?: ArchitectureStep[];
  techStack: string[];
  tables?: ProjectTable[];
  modules: ProjectModule[];
  resultsAndDiscussion: string;
  screenshots: OutputImage[];
  conclusionAndFutureScope: string;
  references: string[];
}

export interface ProjectReport {
  id: string;
  cover: NirmaCoverMetadata;
  sources: ProjectSourceInput;
  sections: ProjectSections;
  templateOptions?: ProjectTemplateOptions;
  updatedAt: number;
}
