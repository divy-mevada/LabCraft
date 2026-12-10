"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SAMPLE_NIRMA_PROJECT } from "@/lib/presets/sampleData";
import { idbStorage } from "@/store/idbStorage";
import { DEFAULT_COVER_METADATA, type NirmaCoverMetadata, type StudentMember } from "@/types/cover";
import type { ProjectModule, ProjectReport, ProjectSections, ProjectSourceInput } from "@/types/project";

interface ProjectStoreState {
  report: ProjectReport;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  updateCover: (patch: Partial<NirmaCoverMetadata>) => void;
  addStudent: () => void;
  updateStudent: (id: string, patch: Partial<StudentMember>) => void;
  removeStudent: (id: string) => void;
  updateSources: (patch: Partial<ProjectSourceInput>) => void;
  updateSections: (patch: Partial<ProjectSections>) => void;
  updateModule: (id: string, patch: Partial<ProjectModule>) => void;
  addModule: () => void;
  removeModule: (id: string) => void;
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
    chatTranscript: "",
    extraNotes: "",
  },
  sections: {
    abstract: "",
    problemStatement: "",
    objectives: [""],
    systemArchitecture: "",
    techStack: [],
    modules: [],
    resultsAndDiscussion: "",
    screenshots: [],
    conclusionAndFutureScope: "",
    references: [],
  },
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
