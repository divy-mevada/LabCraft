"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Download, Loader2, LogIn } from "lucide-react";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { useAuthAndTemplates } from "@/hooks/useAuthAndTemplates";
import {
  buildPrivacySafeCover,
  decodeLocalShareToken,
} from "@/lib/templates/shareCodec";
import { useLabStore } from "@/store/useLabStore";
import { useProjectStore } from "@/store/useProjectStore";
import { useTemplateStore } from "@/store/useTemplateStore";
import type { SharedTemplatePreview, UserTemplate } from "@/types/template";

function SharedTemplateContent() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const code = params?.code ?? "";
  const localToken = searchParams.get("d");

  const [preview, setPreview] = useState<SharedTemplatePreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { profile, isLoadingAuth } = useAuthAndTemplates();
  const upsertTemplate = useTemplateStore((s) => s.upsertTemplate);
  const updateLabCover = useLabStore((s) => s.updateCover);
  const updateLabOptions = useLabStore((s) => s.updateTemplateOptions);
  const updateProjectCover = useProjectStore((s) => s.updateCover);
  const updateProjectOptions = useProjectStore((s) => s.updateTemplateOptions);

  const currentPath =
    code === "local" && localToken
      ? `/t/local?d=${encodeURIComponent(localToken)}`
      : `/t/${encodeURIComponent(code)}`;
  const loginUrl = `/login?next=${encodeURIComponent(currentPath)}`;

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      if (code === "local" && localToken) {
        const decoded = decodeLocalShareToken(localToken);
        if (!decoded) {
          if (active) setError("Invalid or incomplete template share link.");
        } else if (active) {
          setPreview(decoded);
        }
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/templates/shared/${encodeURIComponent(code)}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          template?: SharedTemplatePreview;
          error?: string;
        };
        if (!res.ok || !data.template) {
          if (active) setError(data.error || "Shared template link not found.");
        } else if (active) {
          setPreview(data.template);
        }
      } catch {
        if (active) setError("Could not reach server to fetch template.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [code, localToken]);

  const handleImportAndOpen = async () => {
    if (!preview) return;

    if (!profile) {
      router.push(loginUrl);
      return;
    }

    setImporting(true);
    try {
      let imported: UserTemplate | null = null;

      if (code === "local") {
        const scrubbedCover = buildPrivacySafeCover(preview.cover, profile);
        const res = await fetch("/api/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: preview.name,
            mode: preview.mode,
            cover: scrubbedCover,
            options: preview.options,
          }),
        });
        if (res.status === 401) {
          router.push(loginUrl);
          return;
        }
        const data = (await res.json()) as { template?: UserTemplate; error?: string };
        if (!res.ok || !data.template) {
          setError(data.error || "Failed to import template.");
          return;
        }
        imported = data.template;
        upsertTemplate(data.template);
      } else {
        const res = await fetch(`/api/templates/shared/${encodeURIComponent(code)}`, {
          method: "POST",
        });
        if (res.status === 401) {
          router.push(loginUrl);
          return;
        }
        const data = (await res.json()) as { template?: UserTemplate; error?: string };
        if (!res.ok || !data.template) {
          setError(data.error || "Failed to import template.");
          return;
        }
        imported = data.template;
        upsertTemplate(data.template);
      }

      if (imported.mode === "project") {
        updateProjectCover(imported.cover);
        if (imported.options.projectOptions) {
          updateProjectOptions(imported.options.projectOptions);
        }
        router.push("/project");
      } else {
        updateLabCover(imported.cover);
        if (imported.options.labOptions) {
          updateLabOptions(imported.options.labOptions);
        }
        router.push("/lab");
      }
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F2EC] px-6 py-10 text-[#161815] dark:bg-[#0D100D] dark:text-[#F1EFE8]">
      <div className="mx-auto max-w-[960px]">
        <Link
          href="/lab"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to LabCraft Studio
        </Link>

        {loading ? (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 py-20 text-xs text-[#5A6156] dark:text-[#A2ACA0]">
            <Loader2 className="h-5 w-5 animate-spin text-[#273621] dark:text-[#A9C496]" />
            <span>Loading shared template...</span>
          </div>
        ) : error || !preview ? (
          <div className="mt-12 border border-[#E5B8B8] bg-white p-8 text-center dark:border-[#6B2828] dark:bg-[#151915]">
            <AlertCircle className="mx-auto h-6 w-6 text-[#991B1B] dark:text-[#FCA5A5]" />
            <h1 className="mt-3 text-lg font-medium">Template unavailable</h1>
            <p className="mt-1 text-xs text-[#5A6156] dark:text-[#A2ACA0]">{error}</p>
            <Link
              href="/lab"
              className="mt-5 inline-block bg-[#0B0C0B] px-5 py-2.5 text-xs font-medium text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
            >
              Open Studio
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-center gap-8 border border-[#DFDDD4] bg-white p-6 dark:border-[#2B332B] dark:bg-[#151915] sm:p-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#495E40] dark:text-[#A9C496]">
                SHARED TEMPLATE · {preview.mode.toUpperCase()}
              </p>
              <h1 className="mt-2 text-2xl font-medium tracking-[-0.02em] sm:text-3xl">
                {preview.name}
              </h1>

              <dl className="mt-5 space-y-2 border-y border-[#DFDDD4] py-4 text-xs dark:border-[#2B332B]">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#5A6156] dark:text-[#A2ACA0]">Subject</dt>
                  <dd className="text-right font-medium">
                    {preview.cover.subjectName || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#5A6156] dark:text-[#A2ACA0]">Course Code</dt>
                  <dd className="font-mono font-medium">
                    {preview.cover.courseCode || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#5A6156] dark:text-[#A2ACA0]">University</dt>
                  <dd className="text-right font-medium">
                    {preview.cover.universityName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#5A6156] dark:text-[#A2ACA0]">Faculty Advisor</dt>
                  <dd className="text-right font-medium">
                    {preview.cover.facultyGuide || "—"}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-[#5A6156] dark:text-[#A2ACA0]">
                Personal student names &amp; roll numbers are stripped automatically.
                {profile
                  ? " Importing saves a copy to Your Templates and opens it in the studio."
                  : " Sign in with your LabCraft account to import this template into Your Templates."}
              </p>

              <button
                type="button"
                onClick={() => void handleImportAndOpen()}
                disabled={importing || isLoadingAuth}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#0B0C0B] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
              >
                {importing || isLoadingAuth ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : !profile ? (
                  <LogIn className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isLoadingAuth
                  ? "Checking session..."
                  : importing
                    ? "Importing..."
                    : !profile
                      ? "Sign In to Import & Open in Studio"
                      : "Import & Open in Studio"}
              </button>
            </div>

            <div className="mx-auto w-full max-w-[300px] md:col-span-6">
              <NirmaCoverPreview cover={preview.cover} compact />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SharedTemplatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F2EC] text-xs text-[#5A6156]">
          Loading shared template...
        </div>
      }
    >
      <SharedTemplateContent />
    </Suspense>
  );
}
