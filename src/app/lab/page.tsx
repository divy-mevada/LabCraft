"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, Layers, LayoutTemplate, Loader2, PenLine, RefreshCw, Share2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BulkDropzone } from "@/components/lab/BulkDropzone";
import { LabSheetPreview } from "@/components/lab/LabSheetPreview";
import { PracticalEditor } from "@/components/lab/PracticalEditor";
import { PracticalQueue } from "@/components/lab/PracticalQueue";
import { NirmaCoverForm } from "@/components/shared/NirmaCoverForm";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { ProfileSettingsModal } from "@/components/shared/ProfileSettingsModal";
import { StudioHeader } from "@/components/shared/StudioHeader";
import { TemplateHubModal } from "@/components/templates/TemplateHubModal";
import { useAuthAndTemplates } from "@/hooks/useAuthAndTemplates";
import { buildLabExportFilename, triggerBlobDownload } from "@/lib/export/exportHelpers";
import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import { useLabStore } from "@/store/useLabStore";
import { useTemplateStore } from "@/store/useTemplateStore";
import type { UserTemplate } from "@/types/template";

type PreviewTab = "cover" | "index" | "practical" | "pdf";

export default function LabStudioPage() {
  const {
    project,
    activePracticalId,
    hasHydrated,
    updateCover,
    addStudent,
    updateStudent,
    removeStudent,
    updateTemplateOptions,
    setActivePracticalId,
    addPractical,
    addPracticalsBulk,
    updatePractical,
    duplicatePractical,
    deletePractical,
    movePractical,
    fixPracticalIndentation,
    addOutputImage,
    updateOutputImageCaption,
    removeOutputImage,
    loadSampleLab,
    resetLab,
  } = useLabStore();

  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [previewTab, setPreviewTab] = useState<PreviewTab>("cover");
  const [exportingFormat, setExportingFormat] = useState<"pdf" | "docx" | null>(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [showShareBanner, setShowShareBanner] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { profile, setProfile, signOut } = useAuthAndTemplates();
  const savedTemplates = useTemplateStore((s) => s.templates);

  const applyTemplateToLab = (tpl: UserTemplate) => {
    updateCover(structuredClone(tpl.cover));
    if (tpl.options.labOptions) {
      updateTemplateOptions(tpl.options.labOptions);
    }
  };

  const activePractical =
    project.practicals.find((p) => p.id === activePracticalId) ??
    project.practicals[0] ??
    null;

  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    };
  }, [pdfPreviewUrl]);

  const showNotice = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3400);
  };

  const buildPdfBlob = async (): Promise<Blob> => {
    const { generateLabPdfBlob } = await import("@/lib/pdf/generateLabPdf");
    return generateLabPdfBlob(project);
  };

  const handleRefreshPdfPreview = async () => {
    setIsGeneratingPreview(true);
    try {
      const blob = await buildPdfBlob();
      const nextUrl = URL.createObjectURL(blob);
      setPdfPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
    } catch (err) {
      console.error(err);
      showNotice("Could not render PDF preview. Check console for details.");
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleExportPdf = async () => {
    if (!project.templateOptions.showCoverPage && project.practicals.length === 0) {
      showNotice("Add at least one practical or enable the Cover Page first.");
      return;
    }

    setExportingFormat("pdf");
    try {
      const blob = await buildPdfBlob();
      const filename = buildLabExportFilename(project, "pdf");
      triggerBlobDownload(blob, filename);

      const nextUrl = URL.createObjectURL(blob);
      setPdfPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setShowShareBanner(true);
      showNotice(`Downloaded ${filename}`);
    } catch (err) {
      console.error(err);
      showNotice("Failed to generate PDF. Try removing corrupt images or retry.");
    } finally {
      setExportingFormat(null);
    }
  };

  const handleExportDocx = async () => {
    if (!project.templateOptions.showCoverPage && project.practicals.length === 0) {
      showNotice("Add at least one practical or enable the Cover Page first.");
      return;
    }

    setExportingFormat("docx");
    try {
      const { generateLabDocxBlob } = await import("@/lib/docx/generateLabDocx");
      const blob = await generateLabDocxBlob(project);
      const filename = buildLabExportFilename(project, "docx");
      triggerBlobDownload(blob, filename);
      setShowShareBanner(true);
      showNotice(`Downloaded ${filename}`);
    } catch (err) {
      console.error(err);
      showNotice("Failed to generate Word (.docx) file.");
    } finally {
      setExportingFormat(null);
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    "Just generated my Nirma Lab Practical File in 10 seconds using LabCraft — drop your .cpp/.py files & Ctrl+V output screenshots to get PDF + Word (.docx) automatically!"
  )}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F2EC] dark:bg-[#0D100D]">
      <StudioHeader
        mode="lab"
        courseCode={project.cover.courseCode}
        hasHydrated={hasHydrated}
        exportingFormat={exportingFormat}
        templateCount={savedTemplates.length}
        profile={profile}
        onOpenTemplates={() => setShowTemplatesModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        onLoadSample={() => {
          loadSampleLab();
          showNotice("Loaded 3-experiment Data Structures sample.");
        }}
        onReset={() => {
          resetLab();
          showNotice("Workspace reset.");
        }}
        onExportPdf={handleExportPdf}
        onExportDocx={handleExportDocx}
      />

      <TemplateHubModal
        open={showTemplatesModal}
        currentMode="lab"
        currentCover={project.cover}
        currentOptions={{ labOptions: project.templateOptions }}
        profile={profile}
        onClose={() => setShowTemplatesModal(false)}
        onApplyTemplate={applyTemplateToLab}
        onNotice={showNotice}
      />

      {profile ? (
        <ProfileSettingsModal
          open={showProfileModal}
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onProfileSaved={setProfile}
          onApplyToCover={(p) => {
            updateCover({
              instituteName: p.department || project.cover.instituteName,
              universityName: p.universityName || project.cover.universityName,
              locationLine: p.cityLine || project.cover.locationLine,
              students: [
                {
                  id: project.cover.students[0]?.id || "student-1",
                  name: p.fullName || project.cover.students[0]?.name || "",
                  rollNumber:
                    p.rollNumber || project.cover.students[0]?.rollNumber || "",
                },
                ...project.cover.students.slice(1),
              ],
            });
          }}
          onSignOut={signOut}
          onNotice={showNotice}
        />
      ) : null}

      {toast ? (
        <div className="fixed bottom-16 right-5 z-50 border border-[#273621] bg-[#0B0C0B] px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-[#394A32] dark:bg-[#1B221A] dark:text-[#F1EFE8]">
          {toast}
        </div>
      ) : null}

      {showShareBanner ? (
        <div className="border-b border-[#D2D6C8] bg-[#E8ECE2] px-4 py-2.5 text-xs text-[#161815] dark:border-[#394A32] dark:bg-[#1B2319] dark:text-[#F1EFE8]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-2">
              <Share2 className="h-3.5 w-3.5 text-[#273621] dark:text-[#A9C496]" />
              <span>
                <strong>File downloaded!</strong> Saved hours? Share LabCraft with your batchmates.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-[#0B0C0B] px-3 py-1 font-medium text-white transition hover:bg-[#232722] dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white"
              >
                Share on WhatsApp
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setShowShareBanner(false)}
                aria-label="Dismiss share banner"
                className="p-1 text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Edit / Preview Switcher */}
      <div className="border-b border-[#DFDDD4] bg-white px-4 py-2 dark:border-[#2B332B] dark:bg-[#151915] lg:hidden">
        <div className="grid grid-cols-2 border border-[#DFDDD4] bg-[#F3F2EC] p-0.5 text-xs font-medium dark:border-[#2B332B] dark:bg-[#101310]">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 cursor-pointer ${
              mobileTab === "edit"
                ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                : "text-[#5A6156] dark:text-[#A2ACA0]"
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Edit Lab
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 cursor-pointer ${
              mobileTab === "preview"
                ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                : "text-[#5A6156] dark:text-[#A2ACA0]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Live Sheet
          </button>
        </div>
      </div>

      {/* Main Split Studio */}
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: EDITOR */}
        <div
          className={`space-y-5 border-r border-[#DFDDD4] p-4 dark:border-[#2B332B] sm:p-6 lg:col-span-6 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          {/* Quick Templates Bar */}
          <section className="flex flex-wrap items-center justify-between gap-2 border border-[#DFDDD4] bg-white px-4 py-3 dark:border-[#2B332B] dark:bg-[#151915]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#5A6156] dark:text-[#A2ACA0]">
                <LayoutTemplate className="h-3.5 w-3.5 text-[#273621] dark:text-[#A9C496]" />
                Your Templates:
              </span>
              {!profile ? (
                <span className="text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                  Sign in to save, import &amp; share templates
                </span>
              ) : savedTemplates.length === 0 ? (
                <span className="text-xs text-[#848A80] dark:text-[#6E786A]">None saved yet</span>
              ) : (
                savedTemplates.slice(0, 3).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      applyTemplateToLab(tpl);
                      showNotice(`Applied template "${tpl.name}".`);
                    }}
                    className="border border-[#DFDDD4] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#161815] transition hover:border-[#0B0C0B] hover:bg-[#F3F2EC] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:hover:border-[#8FB37C] dark:hover:bg-[#232922] cursor-pointer"
                  >
                    {tpl.name}
                  </button>
                ))
              )}
            </div>

            {!profile ? (
              <Link
                href="/login?next=/lab"
                className="text-xs font-medium text-[#273621] underline underline-offset-4 hover:opacity-75 dark:text-[#A9C496]"
              >
                Sign in to unlock
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setShowTemplatesModal(true)}
                className="text-xs font-medium text-[#273621] underline underline-offset-4 hover:opacity-75 dark:text-[#A9C496] cursor-pointer"
              >
                Create / Import / Manage
              </button>
            )}
          </section>

          <NirmaCoverForm
            cover={project.cover}
            onUpdateCover={updateCover}
            onAddStudent={addStudent}
            onUpdateStudent={updateStudent}
            onRemoveStudent={removeStudent}
          />

          {/* Document Options */}
          <section className="border border-[#DFDDD4] bg-white px-5 py-4 dark:border-[#2B332B] dark:bg-[#151915]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
                <Layers className="h-3.5 w-3.5" />
                <span>Document Options</span>
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-[#161815] dark:text-[#F1EFE8]">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={project.templateOptions.showCoverPage}
                    onChange={(e) =>
                      updateTemplateOptions({ showCoverPage: e.target.checked })
                    }
                    className="accent-[#273621]"
                  />
                  Cover Page
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={project.templateOptions.showIndexTable}
                    onChange={(e) =>
                      updateTemplateOptions({ showIndexTable: e.target.checked })
                    }
                    className="accent-[#273621]"
                  />
                  Index Table
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={project.templateOptions.showInputSection}
                    onChange={(e) =>
                      updateTemplateOptions({ showInputSection: e.target.checked })
                    }
                    className="accent-[#273621]"
                  />
                  Input Notes
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={project.templateOptions.showLineNumbers}
                    onChange={(e) =>
                      updateTemplateOptions({ showLineNumbers: e.target.checked })
                    }
                    className="accent-[#273621]"
                  />
                  Line Numbers
                </label>
              </div>
            </div>
          </section>

          {/* Multi-file Bulk Dropzone */}
          <BulkDropzone
            onImportPracticals={(items, skipped) => {
              if (items.length === 0) {
                showNotice(
                  skipped > 0
                    ? `Skipped ${skipped} unsupported file(s). Use .c, .cpp, .py, .java, or .sql.`
                    : "No files imported."
                );
                return;
              }
              addPracticalsBulk(items);
              setPreviewTab("practical");
              showNotice(
                skipped > 0
                  ? `Imported ${items.length} practical(s), skipped ${skipped} unsupported.`
                  : `Imported ${items.length} practical(s) and fixed indentation.`
              );
            }}
          />

          {/* Experiments Queue */}
          <PracticalQueue
            practicals={project.practicals}
            activePracticalId={activePractical?.id ?? null}
            onSelect={(id) => {
              setActivePracticalId(id);
              setPreviewTab("practical");
            }}
            onAdd={() => {
              addPractical();
              setPreviewTab("practical");
            }}
            onDuplicate={(id) => {
              duplicatePractical(id);
              showNotice("Duplicated practical.");
            }}
            onDelete={(id) => {
              deletePractical(id);
              showNotice("Removed practical.");
            }}
            onMove={movePractical}
          />

          {/* Active Practical Detail Editor */}
          {activePractical ? (
            <PracticalEditor
              practical={activePractical}
              showInputSection={project.templateOptions.showInputSection}
              onUpdate={(patch) => updatePractical(activePractical.id, patch)}
              onFixIndentation={() => fixPracticalIndentation(activePractical.id)}
              onAddOutputImage={(img) => addOutputImage(activePractical.id, img)}
              onUpdateOutputImageCaption={(imageId, caption) =>
                updateOutputImageCaption(activePractical.id, imageId, caption)
              }
              onRemoveOutputImage={(imageId) =>
                removeOutputImage(activePractical.id, imageId)
              }
              onNotice={showNotice}
            />
          ) : null}
        </div>

        {/* RIGHT PANE: STICKY LIVE A4 & PDF PREVIEW */}
        <div
          data-lenis-prevent
          className={`desk-grid flex flex-col items-center p-5 sm:p-8 lg:sticky lg:top-14 lg:col-span-6 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto ${
            mobileTab === "preview" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="mb-4 flex w-full max-w-[540px] flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap border border-[#DFDDD4] bg-white p-0.5 text-xs font-medium dark:border-[#2B332B] dark:bg-[#151915]">
              <button
                type="button"
                onClick={() => setPreviewTab("cover")}
                className={`px-3 py-1 transition cursor-pointer ${
                  previewTab === "cover"
                    ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                    : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                }`}
              >
                Cover
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("index")}
                className={`px-3 py-1 transition cursor-pointer ${
                  previewTab === "index"
                    ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                    : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                }`}
              >
                Index ({project.practicals.length})
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("practical")}
                disabled={!activePractical}
                className={`px-3 py-1 transition cursor-pointer disabled:opacity-40 ${
                  previewTab === "practical"
                    ? "bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]"
                    : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                }`}
              >
                {activePractical ? `Practical #${activePractical.order}` : "Practical"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewTab("pdf");
                  void handleRefreshPdfPreview();
                }}
                className={`px-3 py-1 transition cursor-pointer ${
                  previewTab === "pdf"
                    ? "bg-[#273621] text-white dark:bg-[#495E40]"
                    : "text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8]"
                }`}
              >
                Compiled PDF
              </button>
            </div>

            {previewTab === "pdf" ? (
              <button
                type="button"
                onClick={() => void handleRefreshPdfPreview()}
                disabled={isGeneratingPreview}
                className="inline-flex items-center gap-1 border border-[#DFDDD4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#161815] hover:bg-[#FAF9F5] disabled:opacity-50 dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:hover:bg-[#1C211C] cursor-pointer"
              >
                <RefreshCw
                  className={`h-3 w-3 ${isGeneratingPreview ? "animate-spin" : ""}`}
                />
                Refresh PDF
              </button>
            ) : (
              <span className="font-mono text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">
                A4 · Live Preview
              </span>
            )}
          </div>

          <div className="w-full max-w-[540px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={previewTab === "practical" ? `practical-${activePractical?.id ?? "none"}` : previewTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {previewTab === "cover" ? (
                  <NirmaCoverPreview cover={project.cover} />
                ) : previewTab === "index" ? (
                  <div
                    className="bg-white p-8 text-[#111111] shadow-[0_24px_60px_-20px_rgba(11,12,11,0.32)]"
                    style={{
                      aspectRatio: "210 / 297",
                      fontFamily: 'var(--font-serif-academic), "Times New Roman", serif',
                    }}
                  >
                    <h3 className="border-b border-[#111111] pb-2 text-center text-lg font-bold uppercase tracking-wider">
                      Index
                    </h3>
                    <table className="mt-4 w-full border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#111111] text-left">
                          <th className="py-2 pr-2 font-bold">Sr.</th>
                          <th className="py-2 pr-2 font-bold">Aim / Practical Title</th>
                          <th className="py-2 text-right font-bold">Lang</th>
                        </tr>
                      </thead>
                      <tbody>
                        {project.practicals.map((p) => (
                          <tr key={p.id} className="border-b border-[#E5E5E5]">
                            <td className="py-2 pr-2 align-top">{p.order}</td>
                            <td className="py-2 pr-2 align-top">
                              <span className="font-semibold">{p.title}</span>
                              {p.aim ? (
                                <p className="mt-0.5 text-[11px] text-[#444]">
                                  {p.aim}
                                </p>
                              ) : null}
                            </td>
                            <td className="py-2 text-right align-top font-mono text-[10px]">
                              {LANGUAGE_LABELS[p.language]}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : previewTab === "practical" && activePractical ? (
                  <LabSheetPreview
                    practical={activePractical}
                    cover={project.cover}
                    options={project.templateOptions}
                  />
                ) : (
                  <div className="border border-[#DFDDD4] bg-white shadow-[0_24px_60px_-20px_rgba(11,12,11,0.32)] dark:border-[#2B332B] dark:bg-[#151915]">
                    {isGeneratingPreview ? (
                      <div className="flex h-[680px] flex-col items-center justify-center gap-3 text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                        <Loader2 className="h-5 w-5 animate-spin text-[#273621] dark:text-[#A9C496]" />
                        <span>Compiling syntax-highlighted LabCraft PDF...</span>
                      </div>
                    ) : pdfPreviewUrl ? (
                      <iframe
                        src={pdfPreviewUrl}
                        title="Compiled Lab PDF Preview"
                        className="h-[720px] w-full"
                      />
                    ) : (
                      <div className="flex h-[520px] flex-col items-center justify-center gap-3 p-6 text-center text-xs text-[#5A6156] dark:text-[#A2ACA0]">
                        <p>Click Refresh PDF to inspect the exact compiled pages.</p>
                        <button
                          type="button"
                          onClick={() => void handleRefreshPdfPreview()}
                          className="bg-[#0B0C0B] px-4 py-2 font-medium text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B] cursor-pointer"
                        >
                          Compile PDF Preview
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
