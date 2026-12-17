"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Link2,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import {
  buildPrivacySafeCover,
  decodeLocalShareToken,
  extractLocalTokenFromInput,
  extractShareCode,
} from "@/lib/templates/shareCodec";
import { useTemplateStore } from "@/store/useTemplateStore";
import type { NirmaCoverMetadata } from "@/types/cover";
import type {
  SharedTemplatePreview,
  TemplateMode,
  TemplateOptionsBundle,
  UserProfile,
  UserTemplate,
} from "@/types/template";

interface TemplateHubModalProps {
  open: boolean;
  currentMode: "lab" | "project";
  currentCover: NirmaCoverMetadata;
  currentOptions: TemplateOptionsBundle;
  profile: UserProfile | null;
  onClose: () => void;
  onApplyTemplate: (template: UserTemplate) => void;
  onNotice: (message: string) => void;
}

export function TemplateHubModal({
  open,
  currentMode,
  currentCover,
  currentOptions,
  profile,
  onClose,
  onApplyTemplate,
  onNotice,
}: TemplateHubModalProps) {
  const { templates, upsertTemplate, removeLocalTemplate } = useTemplateStore();

  // Create template state
  const [newName, setNewName] = useState("");
  const [newMode, setNewMode] = useState<TemplateMode>(currentMode);
  const [isCreating, setIsCreating] = useState(false);

  // Import via link state
  const [importInput, setImportInput] = useState("");
  const [isFetchingShare, setIsFetchingShare] = useState(false);
  const [previewShared, setPreviewShared] = useState<SharedTemplatePreview | null>(
    null
  );
  const [localImportToken, setLocalImportToken] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Card action states
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const loginHref = `/login?next=${encodeURIComponent(
    currentMode === "project" ? "/project" : "/lab"
  )}`;

  const handleCreateTemplate = async () => {
    if (!profile) return;

    const cleanName =
      newName.trim() ||
      currentCover.subjectName.trim() ||
      currentCover.courseCode.trim() ||
      "My University Template";

    setIsCreating(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          mode: newMode,
          cover: currentCover,
          options: currentOptions,
        }),
      });
      const data = (await res.json()) as { template?: UserTemplate; error?: string };
      if (!res.ok || !data.template) {
        onNotice(data.error || "Could not save template to your account.");
        return;
      }
      upsertTemplate(data.template);
      onNotice(`Saved "${data.template.name}" to your templates.`);
      setNewName("");
    } finally {
      setIsCreating(false);
    }
  };

  const handlePreviewSharedLink = async () => {
    if (!profile) return;
    setImportError(null);
    setPreviewShared(null);
    setLocalImportToken(null);

    const localToken = extractLocalTokenFromInput(importInput);
    if (localToken) {
      const decoded = decodeLocalShareToken(localToken);
      if (!decoded) {
        setImportError("Invalid or corrupted template share link.");
        return;
      }
      setLocalImportToken(localToken);
      setPreviewShared(decoded);
      return;
    }

    const code = extractShareCode(importInput);
    if (!code) {
      setImportError("Paste a valid template share link or code.");
      return;
    }

    setIsFetchingShare(true);
    try {
      const res = await fetch(`/api/templates/shared/${encodeURIComponent(code)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        template?: SharedTemplatePreview;
        error?: string;
      };
      if (!res.ok || !data.template) {
        setImportError(
          data.error || "Shared template not found. Check the link or share code."
        );
        return;
      }
      setPreviewShared(data.template);
    } catch {
      setImportError("Network error while looking up shared template.");
    } finally {
      setIsFetchingShare(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!previewShared || !profile) return;
    setIsImporting(true);
    try {
      let importedTemplate: UserTemplate | null = null;

      if (localImportToken) {
        const scrubbedCover = buildPrivacySafeCover(previewShared.cover, profile);
        const res = await fetch("/api/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: previewShared.name,
            mode: previewShared.mode,
            cover: scrubbedCover,
            options: previewShared.options,
          }),
        });
        const data = (await res.json()) as {
          template?: UserTemplate;
          error?: string;
        };
        if (!res.ok || !data.template) {
          setImportError(data.error || "Failed to import shared template.");
          return;
        }
        importedTemplate = data.template;
        upsertTemplate(data.template);
      } else {
        const res = await fetch(
          `/api/templates/shared/${encodeURIComponent(previewShared.shareCode)}`,
          { method: "POST" }
        );
        const data = (await res.json()) as {
          template?: UserTemplate;
          error?: string;
        };
        if (!res.ok || !data.template) {
          setImportError(data.error || "Failed to import shared template.");
          return;
        }
        importedTemplate = data.template;
        upsertTemplate(data.template);
      }

      if (importedTemplate) {
        onApplyTemplate(importedTemplate);
        onNotice(`Imported & applied "${importedTemplate.name}".`);
        setImportInput("");
        setPreviewShared(null);
        setLocalImportToken(null);
        onClose();
      }
    } finally {
      setIsImporting(false);
    }
  };

  const handleShareLink = async (tpl: UserTemplate) => {
    if (!profile) return;
    setBusyId(tpl.id);
    try {
      const res = await fetch(`/api/templates/${tpl.id}/share`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        template?: UserTemplate;
        shareCode?: string;
        error?: string;
      };
      if (!res.ok || !data.template || !data.shareCode) {
        onNotice(data.error || "Could not create share link.");
        return;
      }
      upsertTemplate(data.template);
      const shareUrl = `${window.location.origin}/t/${data.shareCode}`;

      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(tpl.id);
      setTimeout(() => setCopiedId((c) => (c === tpl.id ? null : c)), 2500);
      onNotice("Copied shareable template link to clipboard!");
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeShare = async (tpl: UserTemplate) => {
    if (!profile) return;
    setBusyId(tpl.id);
    try {
      const res = await fetch(`/api/templates/${tpl.id}/share`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { template?: UserTemplate };
      if (res.ok && data.template) {
        upsertTemplate(data.template);
        onNotice("Revoked public share link.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateTemplate = async (tpl: UserTemplate) => {
    if (!profile) return;
    setBusyId(tpl.id);
    try {
      const res = await fetch(`/api/templates/${tpl.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cover: currentCover,
          options: currentOptions,
        }),
      });
      const data = (await res.json()) as { template?: UserTemplate };
      if (res.ok && data.template) {
        upsertTemplate(data.template);
        onNotice(`Updated "${tpl.name}" with current studio settings.`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteTemplate = async (tpl: UserTemplate) => {
    if (!profile) return;
    setBusyId(tpl.id);
    try {
      const res = await fetch(`/api/templates/${tpl.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onNotice("Could not delete template.");
        return;
      }
      removeLocalTemplate(tpl.id);
      onNotice(`Deleted "${tpl.name}".`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0C0B]/65 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-[920px] flex-col border border-[#DFDDD4] bg-[#F3F2EC] shadow-2xl dark:border-[#2B332B] dark:bg-[#0D100D]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFDDD4] bg-white px-6 py-4 dark:border-[#2B332B] dark:bg-[#151915]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A6156] dark:text-[#A2ACA0]">
              TEMPLATE HUB ·{" "}
              {profile ? `CLOUD SYNC (${profile.email})` : "SIGN IN REQUIRED"}
            </p>
            <h2 className="mt-0.5 text-lg font-medium tracking-[-0.02em] text-[#161815] dark:text-[#F1EFE8]">
              Create, Import &amp; Share Templates
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates"
            className="p-1.5 text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {!profile ? (
          <div className="p-6 sm:p-10">
            <div className="mx-auto max-w-[540px] border border-[#DFDDD4] bg-white p-8 text-center dark:border-[#2B332B] dark:bg-[#151915]">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border border-[#D2D6C8] bg-[#F3F2EC] text-[#273621] dark:border-[#394A32] dark:bg-[#1E281B] dark:text-[#C7D9B7]">
                <Lock className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#495E40] dark:text-[#A9C496]">
                ACCOUNT-BOUND TEMPLATES
              </p>
              <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-[#161815] dark:text-[#F1EFE8]">
                Sign in to save, import &amp; share templates
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5A6156] dark:text-[#A2ACA0]">
                Templates are stored privately per account so you can switch subjects
                across devices, import a classmate&apos;s layout link with your own
                name and roll number, and clear everything automatically when you sign
                out.
              </p>

              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href={loginHref}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#0B0C0B] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#232722] dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white sm:w-auto"
                >
                  Sign In to Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex w-full items-center justify-center border border-[#DFDDD4] bg-white px-4 py-2.5 text-xs font-medium text-[#5A6156] hover:border-[#0B0C0B] hover:text-[#161815] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#A2ACA0] dark:hover:border-[#8FB37C] dark:hover:text-[#F1EFE8] sm:w-auto cursor-pointer"
                >
                  Continue Without Templates
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 overflow-y-auto p-6">
            {/* TWO WAYS TO CREATE / ADD */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Option 1: Create Your Own Template */}
              <div className="flex flex-col justify-between border border-[#DFDDD4] bg-white p-5 dark:border-[#2B332B] dark:bg-[#151915]">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#495E40] dark:text-[#A9C496]">
                    OPTION 01 · CREATE YOUR OWN
                  </p>
                  <h3 className="mt-1 text-base font-medium text-[#161815] dark:text-[#F1EFE8]">
                    Save Current Cover &amp; Options
                  </h3>
                  <p className="mt-1 text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                    Snapshots your subject, course code, university details, logo, and
                    formatting toggles into a reusable template.
                  </p>

                  <div className="mt-4 space-y-2.5">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Template name (e.g. Sem 4 OS Lab)"
                      className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#5A6156] dark:text-[#A2ACA0]">Mode:</span>
                      {(["lab", "project", "both"] as TemplateMode[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setNewMode(m)}
                          className={`border px-2.5 py-1 font-mono text-[11px] uppercase transition cursor-pointer ${
                            newMode === m
                              ? "border-[#0B0C0B] bg-[#0B0C0B] text-white dark:border-[#E7ECE1] dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                              : "border-[#DFDDD4] bg-[#FAF9F6] text-[#5A6156] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#A2ACA0]"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCreateTemplate()}
                  disabled={isCreating}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#0B0C0B] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
                >
                  {isCreating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  Save as Template
                </button>
              </div>

              {/* Option 2: Import Template via Link */}
              <div className="flex flex-col justify-between border border-[#DFDDD4] bg-white p-5 dark:border-[#2B332B] dark:bg-[#151915]">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#495E40] dark:text-[#A9C496]">
                    OPTION 02 · IMPORT FROM LINK
                  </p>
                  <h3 className="mt-1 text-base font-medium text-[#161815] dark:text-[#F1EFE8]">
                    Import a Classmate&apos;s Template
                  </h3>
                  <p className="mt-1 text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                    Paste a shared template URL or code. Imports course details, logo,
                    and layout while keeping your own Name &amp; Roll No.
                  </p>

                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={importInput}
                      onChange={(e) => setImportInput(e.target.value)}
                      placeholder="Paste share link (.../t/abc123) or code"
                      className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                    />
                    <button
                      type="button"
                      onClick={() => void handlePreviewSharedLink()}
                      disabled={isFetchingShare || !importInput.trim()}
                      className="inline-flex shrink-0 items-center gap-1.5 bg-[#273621] px-3.5 py-2 text-xs font-medium text-white disabled:opacity-50 dark:bg-[#495E40] cursor-pointer"
                    >
                      {isFetchingShare ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                      Lookup
                    </button>
                  </div>

                  {importError ? (
                    <p className="mt-2 border border-[#E5B8B8] bg-[#FDF2F2] px-3 py-1.5 text-[11px] text-[#991B1B] dark:border-[#6B2828] dark:bg-[#2A1414] dark:text-[#FCA5A5]">
                      {importError}
                    </p>
                  ) : null}

                  {previewShared ? (
                    <div className="mt-3 border border-[#D2D6C8] bg-[#F3F2EC] p-3 text-xs dark:border-[#394A32] dark:bg-[#1C211C]">
                      <div className="flex items-center justify-between font-medium text-[#161815] dark:text-[#F1EFE8]">
                        <span>{previewShared.name}</span>
                        <span className="font-mono text-[10px] uppercase text-[#495E40] dark:text-[#A9C496]">
                          {previewShared.mode}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">
                        {previewShared.cover.subjectName || "Subject"} ·{" "}
                        {previewShared.cover.courseCode || "Code"} ·{" "}
                        {previewShared.cover.universityName}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleConfirmImport()}
                        disabled={isImporting}
                        className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 bg-[#0B0C0B] px-3 py-2 text-xs font-medium text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B] cursor-pointer"
                      >
                        {isImporting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        Import to Your Templates &amp; Apply
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {/* SECTION 3: YOUR TEMPLATES */}
            <div className="border border-[#DFDDD4] bg-white p-5 dark:border-[#2B332B] dark:bg-[#151915]">
              <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3 dark:border-[#2B332B]">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156] dark:text-[#A2ACA0]">
                    YOUR TEMPLATES ({templates.length})
                  </p>
                  <h3 className="mt-0.5 text-base font-medium text-[#161815] dark:text-[#F1EFE8]">
                    Saved Configurations
                  </h3>
                </div>
              </div>

              {templates.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                  No saved templates yet. Save your current cover above or import a
                  link from a classmate.
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {templates.map((tpl) => {
                    const isBusy = busyId === tpl.id;
                    const isCopied = copiedId === tpl.id;

                    return (
                      <div
                        key={tpl.id}
                        className="flex flex-col justify-between border border-[#DFDDD4] bg-[#FAF9F6] p-4 dark:border-[#2B332B] dark:bg-[#1C211C]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-semibold text-[#161815] dark:text-[#F1EFE8]">
                                {tpl.name}
                              </h4>
                              <p className="mt-0.5 text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                                {tpl.cover.subjectName || "Subject"}
                                {tpl.cover.courseCode
                                  ? ` · ${tpl.cover.courseCode.toUpperCase()}`
                                  : ""}
                              </p>
                            </div>
                            <span className="shrink-0 border border-[#DFDDD4] bg-white px-2 py-0.5 font-mono text-[10px] uppercase text-[#273621] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#A9C496]">
                              {tpl.mode}
                            </span>
                          </div>

                          <p className="mt-1.5 truncate font-mono text-[10.5px] text-[#5A6156] dark:text-[#A2ACA0]">
                            {tpl.cover.universityName || "University"} ·{" "}
                            {tpl.cover.facultyGuide || "Advisor"}
                          </p>

                          {tpl.isShared && tpl.shareCode ? (
                            <div className="mt-2 flex items-center justify-between border border-[#D2D6C8] bg-[#E8ECE2] px-2.5 py-1 text-[10.5px] text-[#273621] dark:border-[#394A32] dark:bg-[#1E281B] dark:text-[#C7D9B7]">
                              <span className="font-mono">
                                /t/{tpl.shareCode} · {tpl.importCount} imports
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleRevokeShare(tpl)}
                                className="underline hover:text-[#991B1B] dark:hover:text-[#FCA5A5] cursor-pointer"
                              >
                                Revoke
                              </button>
                            </div>
                          ) : null}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DFDDD4] pt-3 dark:border-[#2B332B]">
                          <button
                            type="button"
                            onClick={() => {
                              onApplyTemplate(tpl);
                              onNotice(`Applied template "${tpl.name}".`);
                              onClose();
                            }}
                            className="bg-[#0B0C0B] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#232722] dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
                          >
                            Use Template
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleShareLink(tpl)}
                            className="inline-flex items-center gap-1 border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#161815] hover:border-[#0B0C0B] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:hover:border-[#8FB37C] cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3 text-[#273621] dark:text-[#A9C496]" />
                                Copied Link
                              </>
                            ) : (
                              <>
                                {tpl.isShared ? (
                                  <Copy className="h-3 w-3" />
                                ) : (
                                  <Share2 className="h-3 w-3" />
                                )}
                                Share Link
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleUpdateTemplate(tpl)}
                            title="Overwrite template with current studio fields"
                            className="inline-flex items-center gap-1 border border-[#DFDDD4] bg-white px-2 py-1.5 text-[11px] text-[#5A6156] hover:text-[#161815] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8] cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteTemplate(tpl)}
                            title="Delete template"
                            className="ml-auto inline-flex items-center gap-1 p-1.5 text-[#5A6156] hover:text-[#991B1B] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
