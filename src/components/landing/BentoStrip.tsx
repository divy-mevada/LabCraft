"use client";

import { useEffect, useState } from "react";
import { ClipboardPaste, FileDown, FileText, Wand2 } from "lucide-react";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { SAMPLE_NIRMA_LAB } from "@/lib/presets/sampleData";

interface BentoStripProps {
  onLoadSample: () => void;
}

const HIGHLIGHTS = [
  {
    icon: FileDown,
    text: "Export print-ready PDFs for submission or editable Word (.docx) files locally.",
  },
  {
    icon: Wand2,
    text: "Auto-fixes messy tabs, trailing spaces, and broken indentation in one click.",
  },
  {
    icon: ClipboardPaste,
    text: "Press Ctrl+V directly from Snipping Tool to attach compressed output screenshots.",
  },
  {
    icon: FileText,
    text: "Generates exact Nirma University double-bordered cover pages & index tables.",
  },
];

export function BentoStrip({ onLoadSample }: BentoStripProps) {
  const [activeTick, setActiveTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTick((prev) => (prev + 1) % HIGHLIGHTS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const current = HIGHLIGHTS[activeTick];
  const Icon = current.icon;

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-1 md:grid-cols-12">
      {/* Block 1: Warm Bone — 1-Click Sample */}
      <div className="group flex items-center justify-between gap-4 bg-[#F3F2EC] p-7 text-[#161815] md:col-span-5 sm:p-8">
        <div className="max-w-[235px]">
          <h2 className="text-xl font-medium leading-snug tracking-[-0.02em]">
            Preview a ready Nirma lab manual right now
          </h2>
          <button
            type="button"
            onClick={onLoadSample}
            className="mt-4 inline-flex items-center gap-1.5 border-b border-[#161815] pb-0.5 text-sm font-medium text-[#161815] transition hover:opacity-70 cursor-pointer"
          >
            Load 3-Experiment Sample
          </button>
        </div>

        <div
          onClick={onLoadSample}
          className="hidden w-24 shrink-0 cursor-pointer rotate-3 transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1 sm:block"
        >
          <NirmaCoverPreview cover={SAMPLE_NIRMA_LAB.cover} compact />
        </div>
      </div>

      {/* Block 2: Pure White — Interactive Feature Rotator */}
      <div className="flex flex-col justify-between bg-white p-7 text-[#161815] md:col-span-3 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B0C0B] text-white transition-transform duration-300">
            <Icon className="h-4 w-4" />
          </span>
          <p
            key={activeTick}
            className="min-h-[60px] text-sm leading-relaxed text-[#4A4E48] transition-opacity duration-300"
          >
            {current.text}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-2" role="tablist" aria-label="Feature highlights">
          {HIGHLIGHTS.map((item, idx) => (
            <button
              key={item.text}
              type="button"
              onClick={() => setActiveTick(idx)}
              aria-label={`Show feature ${idx + 1}`}
              className="py-1 cursor-pointer"
            >
              <span
                className={`block h-1 transition-all duration-300 ${
                  idx === activeTick ? "w-9 bg-[#0B0C0B]" : "w-7 bg-[#D8D5CB] hover:bg-[#9BA095]"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Block 3: Matte Obsidian — Speed & Formats */}
      <div className="flex items-center gap-5 bg-[#0B0C0B] p-7 text-white md:col-span-4 sm:p-8">
        <div className="flex -space-x-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0C0B] bg-[#495E40] font-mono text-[11px] font-semibold transition-transform duration-300 hover:-translate-y-1">
            PDF
          </span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0C0B] bg-[#E8E5DC] font-mono text-[10px] font-semibold text-[#0B0C0B] transition-transform duration-300 hover:-translate-y-1">
            DOCX
          </span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0C0B] bg-[#2B3129] font-mono text-[10px] font-semibold text-white transition-transform duration-300 hover:-translate-y-1">
            C++
          </span>
        </div>

        <div>
          <p className="text-2xl font-medium tracking-[-0.03em] tabular-nums">
            &lt; 10 sec
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-white/70">
            Zero broken indentation, manual margins, or Word cover headaches.
          </p>
        </div>
      </div>
    </div>
  );
}
