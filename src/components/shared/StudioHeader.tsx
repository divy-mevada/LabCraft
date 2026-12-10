"use client";

import Link from "next/link";
import { Download, FileText, Loader2, RotateCcw, Sparkles } from "lucide-react";

interface StudioHeaderProps {
  mode: "lab" | "project";
  courseCode?: string;
  hasHydrated: boolean;
  exportingFormat?: "pdf" | "docx" | null;
  onLoadSample: () => void;
  onReset: () => void;
  onExportPdf: () => void;
  onExportDocx: () => void;
}

export function StudioHeader({
  mode,
  courseCode,
  hasHydrated,
  exportingFormat = null,
  onLoadSample,
  onReset,
  onExportPdf,
  onExportDocx,
}: StudioHeaderProps) {
  const isBusy = exportingFormat !== null;

  return (
    <header className="sticky top-0 z-30 border-b border-[#DFDDD4] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand + Mode Switcher */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/"
            className="text-base font-semibold tracking-[-0.03em] text-[#161815]"
          >
            LabCraft
          </Link>

          <div className="flex items-center rounded-full border border-[#DFDDD4] bg-[#F3F2EC] p-0.5 text-xs font-medium">
            <Link
              href="/lab"
              className={`rounded-full px-3 py-1 transition ${
                mode === "lab"
                  ? "bg-[#0B0C0B] text-white"
                  : "text-[#5A6156] hover:text-[#161815]"
              }`}
            >
              Lab File
            </Link>
            <Link
              href="/project"
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition ${
                mode === "project"
                  ? "bg-[#0B0C0B] text-white"
                  : "text-[#5A6156] hover:text-[#161815]"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Project
            </Link>
          </div>

          {courseCode?.trim() ? (
            <span className="hidden rounded border border-[#DFDDD4] bg-[#F3F2EC] px-2 py-0.5 font-mono text-[11px] font-medium text-[#273621] md:inline-block">
              {courseCode.trim().toUpperCase()}
            </span>
          ) : null}

          <span className="hidden items-center gap-1.5 text-xs text-[#5A6156] lg:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                hasHydrated ? "bg-[#495E40]" : "bg-[#D1CFC5]"
              }`}
            />
            {hasHydrated ? "Saved locally" : "Loading..."}
          </span>
        </div>

        {/* Right: Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            className="hidden border border-[#DFDDD4] bg-[#F3F2EC] px-3 py-1.5 text-xs font-medium text-[#161815] transition hover:bg-[#EAE8E0] sm:inline-flex cursor-pointer"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset workspace"
            className="inline-flex items-center gap-1 border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5A6156] transition hover:text-[#161815] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={onExportDocx}
            className="inline-flex items-center gap-1.5 border border-[#0B0C0B] bg-white px-3 py-1.5 text-xs font-medium text-[#0B0C0B] transition hover:bg-[#F3F2EC] disabled:opacity-50 cursor-pointer"
          >
            {exportingFormat === "docx" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            <span>{exportingFormat === "docx" ? "Building..." : ".docx"}</span>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onExportPdf}
            className="inline-flex items-center gap-1.5 bg-[#0B0C0B] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 cursor-pointer"
          >
            {exportingFormat === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{exportingFormat === "pdf" ? "Generating..." : "Download PDF"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
