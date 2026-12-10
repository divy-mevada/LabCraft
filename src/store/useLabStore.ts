"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SAMPLE_NIRMA_LAB } from "@/lib/presets/sampleData";
import { normalizeCodeIndentation } from "@/lib/parser/codeParser";
import { idbStorage } from "@/store/idbStorage";
import { DEFAULT_COVER_METADATA, type NirmaCoverMetadata, type StudentMember } from "@/types/cover";
import {
  DEFAULT_LAB_TEMPLATE_OPTIONS,
  type LabProject,
  type LabTemplateOptions,
  type OutputImage,
  type PracticalItem,
} from "@/types/lab";

interface LabStoreState {
  project: LabProject;
  activePracticalId: string | null;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  updateCover: (patch: Partial<NirmaCoverMetadata>) => void;
  addStudent: () => void;
  updateStudent: (id: string, patch: Partial<StudentMember>) => void;
  removeStudent: (id: string) => void;
  updateTemplateOptions: (patch: Partial<LabTemplateOptions>) => void;
  setActivePracticalId: (id: string | null) => void;
  addPractical: (item?: Partial<PracticalItem>) => string;
  addPracticalsBulk: (items: Partial<PracticalItem>[]) => void;
  updatePractical: (id: string, patch: Partial<PracticalItem>) => void;
  duplicatePractical: (id: string) => void;
  deletePractical: (id: string) => void;
  movePractical: (id: string, direction: "up" | "down") => void;
  fixPracticalIndentation: (id: string) => void;
  addOutputImage: (practicalId: string, image: OutputImage) => void;
  updateOutputImageCaption: (
    practicalId: string,
    imageId: string,
    caption: string
  ) => void;
  removeOutputImage: (practicalId: string, imageId: string) => void;
  loadSampleLab: () => void;
  resetLab: () => void;
}

const createBlankLab = (): LabProject => ({
  id: "nirma-lab-workspace",
  cover: {
    ...DEFAULT_COVER_METADATA,
    submissionType: "LAB PRACTICAL FILE",
  },
  practicals: [
    {
      id: "prac-initial-1",
      order: 1,
      title: "Practical 1",
      aim: "",
      inputNotes: "",
      language: "cpp",
      code: "",
      outputText: "",
      outputImages: [],
    },
  ],
  templateOptions: { ...DEFAULT_LAB_TEMPLATE_OPTIONS },
  updatedAt: Date.now(),
});

function reindexPracticals(items: PracticalItem[]): PracticalItem[] {
  return items.map((item, idx) => ({ ...item, order: idx + 1 }));
}

export const useLabStore = create<LabStoreState>()(
  persist(
    (set, get) => ({
      project: createBlankLab(),
      activePracticalId: "prac-initial-1",
      hasHydrated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      updateCover: (patch) =>
        set((state) => ({
          project: {
            ...state.project,
            cover: { ...state.project.cover, ...patch },
            updatedAt: Date.now(),
          },
        })),

      addStudent: () =>
        set((state) => ({
          project: {
            ...state.project,
            cover: {
              ...state.project.cover,
              students: [
                ...state.project.cover.students,
                { id: `student-${crypto.randomUUID()}`, name: "", rollNumber: "" },
              ],
            },
            updatedAt: Date.now(),
          },
        })),

      updateStudent: (id, patch) =>
        set((state) => ({
          project: {
            ...state.project,
            cover: {
              ...state.project.cover,
              students: state.project.cover.students.map((s) =>
                s.id === id ? { ...s, ...patch } : s
              ),
            },
            updatedAt: Date.now(),
          },
        })),

      removeStudent: (id) =>
        set((state) => {
          const remaining = state.project.cover.students.filter((s) => s.id !== id);
          return {
            project: {
              ...state.project,
              cover: {
                ...state.project.cover,
                students:
                  remaining.length > 0
                    ? remaining
                    : [{ id: "student-1", name: "", rollNumber: "" }],
              },
              updatedAt: Date.now(),
            },
          };
        }),

      updateTemplateOptions: (patch) =>
        set((state) => ({
          project: {
            ...state.project,
            templateOptions: { ...state.project.templateOptions, ...patch },
            updatedAt: Date.now(),
          },
        })),

      setActivePracticalId: (id) => set({ activePracticalId: id }),

      addPractical: (item) => {
        const newId = `prac-${crypto.randomUUID()}`;
        set((state) => {
          const nextOrder = state.project.practicals.length + 1;
          const nextPractical: PracticalItem = {
            id: newId,
            order: nextOrder,
            title: item?.title ?? `Practical ${nextOrder}`,
            date: item?.date ?? "",
            aim: item?.aim ?? "",
            inputNotes: item?.inputNotes ?? "",
            language: item?.language ?? "cpp",
            code: item?.code ?? "",
            outputText: item?.outputText ?? "",
            outputImages: item?.outputImages ?? [],
          };
          return {
            project: {
              ...state.project,
              practicals: [...state.project.practicals, nextPractical],
              updatedAt: Date.now(),
            },
            activePracticalId: newId,
          };
        });
        return newId;
      },

      addPracticalsBulk: (items) =>
        set((state) => {
          if (items.length === 0) return state;

          // Replace single empty starter card if untouched
          const isStarterEmpty =
            state.project.practicals.length === 1 &&
            !state.project.practicals[0].aim.trim() &&
            !state.project.practicals[0].code.trim() &&
            !state.project.practicals[0].outputText?.trim() &&
            state.project.practicals[0].outputImages.length === 0;

          const base = isStarterEmpty ? [] : state.project.practicals;
          const created: PracticalItem[] = items.map((item, idx) => ({
            id: `prac-${crypto.randomUUID()}`,
            order: base.length + idx + 1,
            title: item.title || `Practical ${base.length + idx + 1}`,
            date: item.date ?? "",
            aim: item.aim ?? "",
            inputNotes: item.inputNotes ?? "",
            language: item.language ?? "cpp",
            code: item.code ?? "",
            outputText: item.outputText ?? "",
            outputImages: item.outputImages ?? [],
          }));

          return {
            project: {
              ...state.project,
              practicals: [...base, ...created],
              updatedAt: Date.now(),
            },
            activePracticalId: created[0]?.id ?? state.activePracticalId,
          };
        }),

      updatePractical: (id, patch) =>
        set((state) => ({
          project: {
            ...state.project,
            practicals: state.project.practicals.map((p) =>
              p.id === id ? { ...p, ...patch } : p
            ),
            updatedAt: Date.now(),
          },
        })),

      duplicatePractical: (id) =>
        set((state) => {
          const idx = state.project.practicals.findIndex((p) => p.id === id);
          if (idx === -1) return state;
          const source = state.project.practicals[idx];
          const copyId = `prac-${crypto.randomUUID()}`;
          const copy: PracticalItem = {
            ...source,
            id: copyId,
            title: `${source.title} (Copy)`,
            outputImages: source.outputImages.map((img) => ({
              ...img,
              id: `img-${crypto.randomUUID()}`,
            })),
          };
          const updated = [
            ...state.project.practicals.slice(0, idx + 1),
            copy,
            ...state.project.practicals.slice(idx + 1),
          ];
          return {
            project: {
              ...state.project,
              practicals: reindexPracticals(updated),
              updatedAt: Date.now(),
            },
            activePracticalId: copyId,
          };
        }),

      deletePractical: (id) =>
        set((state) => {
          const filtered = reindexPracticals(
            state.project.practicals.filter((p) => p.id !== id)
          );
          const nextActive =
            state.activePracticalId === id
              ? (filtered[0]?.id ?? null)
              : state.activePracticalId;
          return {
            project: {
              ...state.project,
              practicals: filtered,
              updatedAt: Date.now(),
            },
            activePracticalId: nextActive,
          };
        }),

      movePractical: (id, direction) =>
        set((state) => {
          const list = [...state.project.practicals];
          const idx = list.findIndex((p) => p.id === id);
          if (idx === -1) return state;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= list.length) return state;
          [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
          return {
            project: {
              ...state.project,
              practicals: reindexPracticals(list),
              updatedAt: Date.now(),
            },
          };
        }),

      fixPracticalIndentation: (id) => {
        const target = get().project.practicals.find((p) => p.id === id);
        if (!target) return;
        get().updatePractical(id, {
          code: normalizeCodeIndentation(target.code),
        });
      },

      addOutputImage: (practicalId, image) =>
        set((state) => ({
          project: {
            ...state.project,
            practicals: state.project.practicals.map((p) =>
              p.id === practicalId
                ? { ...p, outputImages: [...p.outputImages, image] }
                : p
            ),
            updatedAt: Date.now(),
          },
        })),

      updateOutputImageCaption: (practicalId, imageId, caption) =>
        set((state) => ({
          project: {
            ...state.project,
            practicals: state.project.practicals.map((p) =>
              p.id === practicalId
                ? {
                    ...p,
                    outputImages: p.outputImages.map((img) =>
                      img.id === imageId ? { ...img, caption } : img
                    ),
                  }
                : p
            ),
            updatedAt: Date.now(),
          },
        })),

      removeOutputImage: (practicalId, imageId) =>
        set((state) => ({
          project: {
            ...state.project,
            practicals: state.project.practicals.map((p) =>
              p.id === practicalId
                ? {
                    ...p,
                    outputImages: p.outputImages.filter((img) => img.id !== imageId),
                  }
                : p
            ),
            updatedAt: Date.now(),
          },
        })),

      loadSampleLab: () =>
        set({
          project: structuredClone(SAMPLE_NIRMA_LAB),
          activePracticalId: SAMPLE_NIRMA_LAB.practicals[0].id,
        }),

      resetLab: () => {
        const blank = createBlankLab();
        set({
          project: blank,
          activePracticalId: blank.practicals[0].id,
        });
      },
    }),
    {
      name: "labcraft-lab-storage-v1",
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
