"use client";

import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { idbStorage } from "@/store/idbStorage";
import { useTemplateStore } from "@/store/useTemplateStore";
import type { UserProfile, UserTemplate } from "@/types/template";

export function useAuthAndTemplates() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isCloudConfigured, setIsCloudConfigured] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const setTemplates = useTemplateStore((s) => s.setTemplates);
  const clearTemplates = useTemplateStore((s) => s.clearTemplates);

  const refreshCloudState = useCallback(async () => {
    setIsLoadingAuth(true);
    try {
      const profileRes = await fetch("/api/profile", { cache: "no-store" });
      const profileData = (await profileRes.json()) as {
        configured?: boolean;
        profile?: UserProfile | null;
      };

      setIsCloudConfigured(Boolean(profileData.configured));
      const activeProfile = profileData.profile ?? null;
      setProfile(activeProfile);

      if (activeProfile) {
        const tplRes = await fetch("/api/templates", { cache: "no-store" });
        const tplData = (await tplRes.json()) as { templates?: UserTemplate[] };
        setTemplates(Array.isArray(tplData.templates) ? tplData.templates : []);
      } else {
        clearTemplates();
      }
    } catch {
      clearTemplates();
    } finally {
      setIsLoadingAuth(false);
    }
  }, [setTemplates, clearTemplates]);

  useEffect(() => {
    void refreshCloudState();
  }, [refreshCloudState]);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    clearTemplates();
    await idbStorage.removeItem("labcraft-templates-v1");
    setProfile(null);
    window.location.reload();
  }, [clearTemplates]);

  return {
    profile,
    setProfile,
    isCloudConfigured,
    isLoadingAuth,
    refreshCloudState,
    signOut,
  };
}
