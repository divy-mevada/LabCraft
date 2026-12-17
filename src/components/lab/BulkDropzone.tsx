"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { UploadCloud } from "lucide-react";
import {
  detectLanguageFromFilename,
  extractAimFromCode,
  normalizeCodeIndentation,
  titleFromFilename,
} from "@/lib/parser/codeParser";
import type { PracticalItem } from "@/types/lab";

const ACCEPTED_EXTENSIONS = new Set([
  "c",
  "h",
  "cpp",
  "cc",
  "cxx",
  "hpp",
  "py",
  "java",
  "sql",
  "js",
  "jsx",
  "ts",
  "tsx",
  "txt",
]);

interface BulkDropzoneProps {
  onImportPracticals: (items: Partial<PracticalItem>[], skipped: number) => void;
}

export function BulkDropzone({ onImportPracticals }: BulkDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setIsReading(true);
    try {
      const files = Array.from(fileList).sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
      );

      const parsed: Partial<PracticalItem>[] = [];
      let skipped = 0;

      for (const file of files) {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
        if (!ACCEPTED_EXTENSIONS.has(ext)) {
          skipped += 1;
          continue;
        }

        const rawText = await file.text();
        const normalizedCode = normalizeCodeIndentation(rawText);
        const extractedAim = extractAimFromCode(rawText);

        parsed.push({
          title: titleFromFilename(file.name),
          aim: extractedAim,
          language: detectLanguageFromFilename(file.name),
          code: normalizedCode,
        });
      }

      onImportPracticals(parsed, skipped);
    } finally {
      setIsReading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    void processFiles(e.target.files);
    e.target.value = "";
  };

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`group flex cursor-pointer flex-col items-center justify-between gap-3 border border-dashed px-5 py-4 transition sm:flex-row ${
        isDragging
          ? "border-[#273621] bg-[#E3E7DD] dark:border-[#8FB37C] dark:bg-[#1E281B]"
          : "border-[#B8B5A8] bg-[#FAF9F5] hover:border-[#495E40] hover:bg-white dark:border-[#2B332B] dark:bg-[#151915] dark:hover:border-[#8FB37C] dark:hover:bg-[#1C211C]"
      }`}
    >
      <div className="flex items-center gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B0C0B] text-white transition group-hover:scale-105 dark:bg-[#E7ECE1] dark:text-[#0B0C0B]">
          <UploadCloud className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-medium text-[#161815] dark:text-[#F1EFE8]">
            {isReading
              ? "Reading code files..."
              : "Drop multiple .cpp, .py, .java, or .sql files here"}
          </p>
          <p className="text-xs text-[#5A6156] dark:text-[#A2ACA0]">
            Auto-detects language, cleans titles, fixes indentation, and reads{" "}
            <code className="font-mono text-[11px]">// Aim:</code> comments.
          </p>
        </div>
      </div>

      <span className="shrink-0 border border-[#0B0C0B] bg-white px-3 py-1.5 text-xs font-medium text-[#0B0C0B] transition group-hover:bg-[#0B0C0B] group-hover:text-white dark:border-[#8FB37C] dark:bg-[#1C211C] dark:text-[#E7ECE1] dark:group-hover:bg-[#E7ECE1] dark:group-hover:text-[#0B0C0B]">
        Browse Files
      </span>

      <input
        type="file"
        multiple
        accept=".c,.h,.cpp,.cc,.cxx,.hpp,.py,.java,.sql,.js,.jsx,.ts,.tsx,.txt"
        onChange={handleFileInput}
        className="hidden"
      />
    </label>
  );
}
