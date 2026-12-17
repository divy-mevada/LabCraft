"use client";

import Link from "next/link";
import {
  Download,
  FileText,
  LayoutTemplate,
  Loader2,
  RotateCcw,
  Sparkles,
  User,
} from "lucide-react";
import type { UserProfile } from "@/types/template";

interface StudioHeaderProps {
  mode: "lab" | "project";
  courseCode?: string;
  hasHydrated: boolean;
  exportingFormat?: "pdf" | "docx" | null;
  templateCount?: number;
  profile?: UserProfile | null;
  onOpenTemplates?: () => void;
  onOpenProfile?: () => void;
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
  templateCount = 0,
  profile = null,
  onOpenTemplates,
  onOpenProfile,
  onLoadSample,
  onReset,
  onExportPdf,
  onExportDocx,
}: StudioHeaderProps) {
  const isBusy = exportingFormat !== null;

  return (
    <header className="sticky top-0 z-30 border-b border-[#DFDDD4] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6">
        {/* Left: Brand + Mode Switcher */}
        <div className="flex items-center gap-2.5 sm:gap-4">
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
            <span className="hidden rounded border border-[#DFDDD4] bg-[#F3F2EC] px-2 py-0.5 font-mono text-[11px] font-medium text-[#273621] xl:inline-block">
              {courseCode.trim().toUpperCase()}
            </span>
          ) : null}

          <span className="hidden items-center gap-1.5 text-xs text-[#5A6156] xl:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                hasHydrated ? "bg-[#495E40]" : "bg-[#D1CFC5]"
              }`}
            />
            {profile ? "Cloud synced" : hasHydrated ? "Saved locally" : "Loading..."}
          </span>
        </div>

        {/* Right: Templates, Account, Sample, Export */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onOpenTemplates ? (
            <button
              type="button"
              onClick={onOpenTemplates}
              className="inline-flex items-center gap-1.5 border border-[#DFDDD4] bg-[#F3F2EC] px-2.5 py-1.5 text-xs font-medium text-[#161815] transition hover:border-[#0B0C0B] cursor-pointer"
            >
              <LayoutTemplate className="h-3.5 w-3.5 text-[#273621]" />
              <span className="hidden sm:inline">Templates</span>
              <span className="rounded bg-[#0B0C0B] px-1.5 py-0.2 font-mono text-[10px] text-white">
                {templateCount}
              </span>
            </button>
          ) : null}

          {profile && onOpenProfile ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="hidden items-center gap-1.5 border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161815] hover:border-[#0B0C0B] md:inline-flex cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-[#273621]" />
              <span className="max-w-[90px] truncate">
                {profile.fullName || profile.rollNumber || "Profile"}
              </span>
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5A6156] transition hover:border-[#0B0C0B] hover:text-[#161815] md:inline-flex"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={onLoadSample}
            className="hidden border border-[#DFDDD4] bg-[#F3F2EC] px-2.5 py-1.5 text-xs font-medium text-[#161815] transition hover:bg-[#EAE8E0] lg:inline-flex cursor-pointer"
          >
            Sample
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset workspace"
            className="inline-flex items-center gap-1 border border-[#DFDDD4] bg-white px-2 py-1.5 text-xs font-medium text-[#5A6156] transition hover:text-[#161815] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={onExportDocx}
            className="inline-flex items-center gap-1.5 border border-[#0B0C0B] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B0C0B] transition hover:bg-[#F3F2EC] disabled:opacity-50 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 bg-[#0B0C0B] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#232722] disabled:opacity-50 cursor-pointer"
          >
            {exportingFormat === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{exportingFormat === "pdf" ? "Generating..." : "PDF"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
