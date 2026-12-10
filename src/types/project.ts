import type { NirmaCoverMetadata } from "./cover";
import type { OutputImage, SupportedLanguage } from "./lab";

export interface ProjectModule {
  id: string;
  title: string;
  description: string;
  language?: SupportedLanguage;
  codeSnippet?: string;
}

export interface ProjectSourceInput {
  githubUrl: string;
  chatTranscript: string;
  extraNotes: string;
}

export interface ProjectSections {
  abstract: string;
  problemStatement: string;
  objectives: string[];
  systemArchitecture: string;
  techStack: string[];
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
  updatedAt: number;
}
