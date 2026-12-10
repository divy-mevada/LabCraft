"use client";

import { useState } from "react";
import { Eye, PenLine, Sparkles } from "lucide-react";
import { NirmaCoverForm } from "@/components/shared/NirmaCoverForm";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { StudioHeader } from "@/components/shared/StudioHeader";
import { useProjectStore } from "@/store/useProjectStore";

export default function ProjectStudioPage() {
  const {
    report,
    hasHydrated,
    updateCover,
    addStudent,
    updateStudent,
    removeStudent,
    updateSources,
    loadSampleProject,
    resetProject,
  } = useProjectStore();

  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F2EC]">
      <StudioHeader
        mode="project"
        courseCode={report.cover.courseCode}
        hasHydrated={hasHydrated}
        onLoadSample={() => {
          loadSampleProject();
          showNotice("Loaded Chernobyl Disaster Case Study sample.");
        }}
        onReset={() => {
          resetProject();
          showNotice("Project workspace reset.");
        }}
        onExportPdf={() =>
          showNotice("Project Report PDF export will be wired in Phase 5.")
        }
        onExportDocx={() =>
          showNotice("Project Report Word (.docx) export will be wired in Phase 5.")
        }
      />

      {toast ? (
        <div className="fixed bottom-5 right-5 z-50 border border-[#273621] bg-[#0B0C0B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      ) : null}

      {/* Mobile Edit / Preview Switcher */}
      <div className="border-b border-[#DFDDD4] bg-white px-4 py-2 lg:hidden">
        <div className="grid grid-cols-2 border border-[#DFDDD4] bg-[#F3F2EC] p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 cursor-pointer ${
              mobileTab === "edit" ? "bg-[#0B0C0B] text-white" : "text-[#5A6156]"
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Edit Report
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 cursor-pointer ${
              mobileTab === "preview" ? "bg-[#0B0C0B] text-white" : "text-[#5A6156]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Live Cover
          </button>
        </div>
      </div>

      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE */}
        <div
          className={`space-y-5 border-r border-[#DFDDD4] p-4 sm:p-6 lg:col-span-6 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          <NirmaCoverForm
            cover={report.cover}
            onUpdateCover={updateCover}
            onAddStudent={addStudent}
            onUpdateStudent={updateStudent}
            onRemoveStudent={removeStudent}
          />

          {/* AI Ingestion Shell (Phase 4 wires GitHub fetch + Gemini synthesis) */}
          <section className="border border-[#DFDDD4] bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156]">
                  Source Ingestion
                </p>
                <h3 className="mt-0.5 text-base font-medium">
                  GitHub Repo or AI Chat Transcript
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#273621] px-2.5 py-1 text-[11px] font-medium text-white">
                <Sparkles className="h-3 w-3" />
                Phase 4 AI
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-[#5A6156]">
                  Public GitHub Repository URL
                </span>
                <input
                  type="url"
                  value={report.sources.githubUrl}
                  onChange={(e) => updateSources({ githubUrl: e.target.value })}
                  placeholder="https://github.com/username/project-repo"
                  className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#5A6156]">
                  Paste ChatGPT / Claude / Gemini Conversation or Notes
                </span>
                <textarea
                  rows={6}
                  value={report.sources.chatTranscript}
                  onChange={(e) =>
                    updateSources({ chatTranscript: e.target.value })
                  }
                  placeholder="Press Ctrl+A -> Ctrl+C in your AI chat and paste here..."
                  className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white"
                />
              </label>
            </div>
          </section>
        </div>

        {/* RIGHT PANE: STICKY LIVE COVER PREVIEW */}
        <div
          className={`desk-grid flex flex-col items-center p-5 sm:p-8 lg:sticky lg:top-14 lg:col-span-6 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto ${
            mobileTab === "preview" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="mb-4 flex w-full max-w-[500px] items-center justify-between">
            <span className="text-xs font-medium text-[#161815]">
              Nirma Project / Case Study Cover
            </span>
            <span className="font-mono text-[11px] text-[#5A6156]">
              A4 · Live Preview
            </span>
          </div>

          <div className="w-full max-w-[500px]">
            <NirmaCoverPreview cover={report.cover} />
          </div>
        </div>
      </main>
    </div>
  );
}
