import { del, get, set } from "idb-keyval";
import type { StateStorage } from "zustand/middleware";

const memoryFallback = new Map<string, string>();

/**
 * IndexedDB storage adapter for Zustand persist.
 * Prevents the ~5MB localStorage quota crash when storing compressed screenshots.
 */
export const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === "undefined") return null;
    try {
      const value = await get<string>(name);
      return value ?? null;
    } catch {
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === "undefined") return;
    try {
      await set(name, value);
    } catch {
      memoryFallback.set(name, value);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    if (typeof window === "undefined") return;
    try {
      await del(name);
    } catch {
      memoryFallback.delete(name);
    }
  },
};
