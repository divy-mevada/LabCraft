import type { NirmaCoverMetadata } from "./cover";
import type { LabTemplateOptions } from "./lab";
import type { ProjectTemplateOptions } from "./project";

export type TemplateMode = "lab" | "project" | "both";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  rollNumber: string;
  department: string;
  universityName: string;
  cityLine: string;
  avatarUrl?: string;
}

export interface TemplateOptionsBundle {
  labOptions?: LabTemplateOptions;
  projectOptions?: ProjectTemplateOptions;
}

export interface UserTemplate {
  id: string;
  userId?: string;
  name: string;
  mode: TemplateMode;
  shareCode?: string | null;
  isShared: boolean;
  importCount: number;
  cover: NirmaCoverMetadata;
  options: TemplateOptionsBundle;
  createdAt: string;
  updatedAt: string;
}

export interface SharedTemplatePreview {
  shareCode: string;
  name: string;
  mode: TemplateMode;
  importCount: number;
  cover: NirmaCoverMetadata;
  options: TemplateOptionsBundle;
}
