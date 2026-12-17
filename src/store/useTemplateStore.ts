"use client";

import { create } from "zustand";
import type { UserTemplate } from "@/types/template";

interface TemplateStoreState {
  templates: UserTemplate[];
  setTemplates: (templates: UserTemplate[]) => void;
  upsertTemplate: (template: UserTemplate) => void;
  removeLocalTemplate: (id: string) => void;
  clearTemplates: () => void;
}

/**
 * User-scoped template store populated strictly from the signed-in user's account
 * and cleared immediately on sign-out.
 */
export const useTemplateStore = create<TemplateStoreState>((set) => ({
  templates: [],

  setTemplates: (templates) => set({ templates }),

  upsertTemplate: (template) =>
    set((state) => {
      const exists = state.templates.some((t) => t.id === template.id);
      return {
        templates: exists
          ? state.templates.map((t) => (t.id === template.id ? template : t))
          : [template, ...state.templates],
      };
    }),

  removeLocalTemplate: (id) =>
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    })),

  clearTemplates: () => set({ templates: [] }),
}));
