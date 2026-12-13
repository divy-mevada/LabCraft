"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SAMPLE_NIRMA_PROJECT } from "@/lib/presets/sampleData";
import { idbStorage } from "@/store/idbStorage";
import { DEFAULT_COVER_METADATA, type NirmaCoverMetadata, type StudentMember } from "@/types/cover";
import type { OutputImage } from "@/types/lab";
import {
  DEFAULT_PROJECT_TEMPLATE_OPTIONS,
  type ProjectModule,
  type ProjectReport,
  type ProjectSections,
  type ProjectSourceInput,
  type ProjectTable,
  type ProjectTemplateOptions,
} from "@/types/project";

interface ProjectStoreState {
  report: ProjectReport;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  updateCover: (patch: Partial<NirmaCoverMetadata>) => void;
  addStudent: () => void;
  updateStudent: (id: string, patch: Partial<StudentMember>) => void;
  removeStudent: (id: string) => void;
  updateTemplateOptions: (patch: Partial<ProjectTemplateOptions>) => void;
  updateSources: (patch: Partial<ProjectSourceInput>) => void;
  updateSections: (patch: Partial<ProjectSections>) => void;
  applySynthesizedReport: (
    sections: Omit<ProjectSections, "screenshots">,
    suggestedTitle?: string
  ) => void;
  updateModule: (id: string, patch: Partial<ProjectModule>) => void;
  addModule: () => void;
  removeModule: (id: string) => void;
  addTable: () => void;
  updateTable: (id: string, patch: Partial<ProjectTable>) => void;
  removeTable: (id: string) => void;
  addScreenshot: (image: OutputImage) => void;
  updateScreenshotCaption: (imageId: string, caption: string) => void;
  removeScreenshot: (imageId: string) => void;
  loadSampleProject: () => void;
  resetProject: () => void;
}

const createBlankProject = (): ProjectReport => ({
  id: "nirma-project-workspace",
  cover: {
    ...DEFAULT_COVER_METADATA,
    submissionType: "PROJECT REPORT",
  },
  sources: {
    githubUrl: "",
    fetchedRepoSummary: "",
    chatTranscript: "",
    uploadedFilesText: "",
    extraNotes: "",
  },
  sections: {
    abstract: "",
    introduction: "",
    problemStatement: "",
    objectives: [""],
    systemArchitecture: "",
    architectureFlow: [],
    techStack: [],
    tables: [],
    modules: [],
    resultsAndDiscussion: "",
    screenshots: [],
    conclusionAndFutureScope: "",
    references: [],
  },
  templateOptions: { ...DEFAULT_PROJECT_TEMPLATE_OPTIONS },
  updatedAt: Date.now(),
});

export const useProjectStore = create<ProjectStoreState>()(
  persist(
    (set) => ({
      report: createBlankProject(),
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),

      updateCover: (patch) =>
        set((state) => ({
          report: {
            ...state.report,
            cover: { ...state.report.cover, ...patch },
            updatedAt: Date.now(),
          },
        })),

      addStudent: () =>
        set((state) => ({
          report: {
            ...state.report,
            cover: {
              ...state.report.cover,
              students: [
                ...state.report.cover.students,
                { id: `ps-${crypto.randomUUID()}`, name: "", rollNumber: "" },
              ],
            },
            updatedAt: Date.now(),
          },
        })),

      updateStudent: (id, patch) =>
        set((state) => ({
          report: {
            ...state.report,
            cover: {
              ...state.report.cover,
              students: state.report.cover.students.map((s) =>
                s.id === id ? { ...s, ...patch } : s
              ),
            },
            updatedAt: Date.now(),
          },
        })),

      removeStudent: (id) =>
        set((state) => {
          const remaining = state.report.cover.students.filter((s) => s.id !== id);
          return {
            report: {
              ...state.report,
              cover: {
                ...state.report.cover,
                students:
                  remaining.length > 0
                    ? remaining
                    : [{ id: "ps-1", name: "", rollNumber: "" }],
              },
              updatedAt: Date.now(),
            },
          };
        }),

      updateSources: (patch) =>
        set((state) => ({
          report: {
            ...state.report,
            sources: { ...state.report.sources, ...patch },
            updatedAt: Date.now(),
          },
        })),

      updateTemplateOptions: (patch) =>
        set((state) => ({
          report: {
            ...state.report,
            templateOptions: {
              ...DEFAULT_PROJECT_TEMPLATE_OPTIONS,
              ...(state.report.templateOptions ?? {}),
              ...patch,
            },
            updatedAt: Date.now(),
          },
        })),

      updateSections: (patch) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: { ...state.report.sections, ...patch },
            updatedAt: Date.now(),
          },
        })),

      updateModule: (id, patch) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              modules: state.report.sections.modules.map((m) =>
                m.id === id ? { ...m, ...patch } : m
              ),
            },
            updatedAt: Date.now(),
          },
        })),

      addModule: () =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              modules: [
                ...state.report.sections.modules,
                {
                  id: `mod-${crypto.randomUUID()}`,
                  title: "New Module",
                  description: "",
                },
              ],
            },
            updatedAt: Date.now(),
          },
        })),

      removeModule: (id) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              modules: state.report.sections.modules.filter((m) => m.id !== id),
            },
            updatedAt: Date.now(),
          },
        })),

      addTable: () =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              tables: [
                ...(state.report.sections.tables ?? []),
                {
                  id: `tbl-${crypto.randomUUID()}`,
                  title: "New Specification / Comparison Table",
                  headers: ["Column 1", "Column 2", "Column 3"],
                  rows: [["Item A", "Detail", "Status"]],
                },
              ],
            },
            updatedAt: Date.now(),
          },
        })),

      updateTable: (id, patch) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              tables: (state.report.sections.tables ?? []).map((t) =>
                t.id === id ? { ...t, ...patch } : t
              ),
            },
            updatedAt: Date.now(),
          },
        })),

      removeTable: (id) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              tables: (state.report.sections.tables ?? []).filter((t) => t.id !== id),
            },
            updatedAt: Date.now(),
          },
        })),

      applySynthesizedReport: (generated, suggestedTitle) =>
        set((state) => ({
          report: {
            ...state.report,
            cover:
              !state.report.cover.reportTitle.trim() && suggestedTitle?.trim()
                ? { ...state.report.cover, reportTitle: suggestedTitle.trim() }
                : state.report.cover,
            sections: {
              ...generated,
              screenshots: state.report.sections.screenshots,
            },
            updatedAt: Date.now(),
          },
        })),

      addScreenshot: (image) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              screenshots: [...state.report.sections.screenshots, image],
            },
            updatedAt: Date.now(),
          },
        })),

      updateScreenshotCaption: (imageId, caption) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              screenshots: state.report.sections.screenshots.map((img) =>
                img.id === imageId ? { ...img, caption } : img
              ),
            },
            updatedAt: Date.now(),
          },
        })),

      removeScreenshot: (imageId) =>
        set((state) => ({
          report: {
            ...state.report,
            sections: {
              ...state.report.sections,
              screenshots: state.report.sections.screenshots.filter(
                (img) => img.id !== imageId
              ),
            },
            updatedAt: Date.now(),
          },
        })),

      loadSampleProject: () =>
        set({ report: structuredClone(SAMPLE_NIRMA_PROJECT) }),

      resetProject: () => set({ report: createBlankProject() }),
    }),
    {
      name: "labcraft-project-storage-v1",
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
