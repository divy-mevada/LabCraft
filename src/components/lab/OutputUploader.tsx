"use client";

import { useState, type ChangeEvent, type ClipboardEvent, type DragEvent } from "react";
import { ClipboardPaste, ImagePlus, Trash2 } from "lucide-react";
import { compressImageFile } from "@/lib/image/compressImage";
import type { OutputImage } from "@/types/lab";

interface OutputUploaderProps {
  outputText: string;
  outputImages: OutputImage[];
  onChangeOutputText: (text: string) => void;
  onAddImage: (image: OutputImage) => void;
  onUpdateImageCaption: (imageId: string, caption: string) => void;
  onRemoveImage: (imageId: string) => void;
  onNotice: (message: string) => void;
}

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
}

export function OutputUploader({
  outputText,
  outputImages,
  onChangeOutputText,
  onAddImage,
  onUpdateImageCaption,
  onRemoveImage,
  onNotice,
}: OutputUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const ingestImages = async (files: File[]) => {
    const imageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) {
      onNotice("Please drop or paste valid image files (PNG, JPG, WebP).");
      return;
    }

    setIsCompressing(true);
    try {
      for (const file of imageFiles) {
        const compressed = await compressImageFile(
          file,
          file.name || "screenshot.jpg"
        );
        onAddImage(compressed);
        if (file.size > 0) {
          onNotice(
            `Attached screenshot (${formatKb(file.size)} → ${formatKb(compressed.sizeBytes)})`
          );
        } else {
          onNotice(`Attached screenshot (${formatKb(compressed.sizeBytes)})`);
        }
      }
    } catch {
      onNotice("Could not process one of the images.");
    } finally {
      setIsCompressing(false);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData.items);
    const pastedImages: File[] = [];

    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) pastedImages.push(file);
      }
    }

    if (pastedImages.length > 0) {
      e.preventDefault();
      void ingestImages(pastedImages);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void ingestImages(Array.from(e.dataTransfer.files));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      void ingestImages(Array.from(e.target.files));
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
          Terminal / Text Output
        </span>
        <textarea
          rows={4}
          value={outputText}
          onChange={(e) => onChangeOutputText(e.target.value)}
          placeholder="Paste console output here (optional if attaching screenshots)..."
          className="mt-1 w-full border border-[#DFDDD4] bg-[#161815] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#D7E2CE] placeholder:text-white/35 outline-none transition focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#0D100D]"
        />
      </label>

      {/* Ctrl+V + Drag-and-Drop Screenshot Box */}
      <div
        tabIndex={0}
        onPaste={handlePaste}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border border-dashed p-4 outline-none transition focus:border-[#0B0C0B] dark:focus:border-[#8FB37C] ${
          isDragging
            ? "border-[#273621] bg-[#E3E7DD] dark:border-[#8FB37C] dark:bg-[#1E281B]"
            : "border-[#C7C4B8] bg-[#FAF9F6] dark:border-[#2B332B] dark:bg-[#1C211C]"
        }`}
      >
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B0C0B] text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B]">
              <ClipboardPaste className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-medium text-[#161815] dark:text-[#F1EFE8]">
                {isCompressing
                  ? "Compressing screenshot..."
                  : "Click here & press Ctrl+V to paste screenshot"}
              </p>
              <p className="text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">
                Works directly with Snipping Tool (Win+Shift+S), or drop/browse PNG &amp; JPG.
              </p>
            </div>
          </div>

          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#DFDDD4] bg-white px-3 py-1.5 text-xs font-medium text-[#161815] transition hover:border-[#0B0C0B] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:hover:border-[#8FB37C]">
            <ImagePlus className="h-3.5 w-3.5" />
            Add Image
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Attached Images Grid */}
        {outputImages.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {outputImages.map((img, idx) => (
              <div
                key={img.id}
                className="border border-[#DFDDD4] bg-white p-2.5 dark:border-[#2B332B] dark:bg-[#151915]"
              >
                <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-[#F3F2EC] dark:bg-[#101310]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.dataUrl}
                    alt={img.caption || `Output screenshot ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveImage(img.id)}
                    aria-label="Remove screenshot"
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center bg-[#0B0C0B]/85 text-white transition hover:bg-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={img.caption ?? ""}
                    onChange={(e) => onUpdateImageCaption(img.id, e.target.value)}
                    placeholder={`Output Figure ${idx + 1} caption (optional)`}
                    className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2 py-1 text-[11px] text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                  />
                  <span className="shrink-0 font-mono text-[10px] text-[#5A6156] dark:text-[#A2ACA0]">
                    {formatKb(img.sizeBytes)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
