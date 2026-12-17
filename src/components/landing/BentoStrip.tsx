"use client";

import { useEffect, useState } from "react";
import { ClipboardPaste, FileDown, FileText, Wand2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { SHOWCASE_UNIVERSAL_COVER } from "@/lib/presets/sampleData";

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
    text: "Generates clean double-bordered academic cover pages & index tables for any university.",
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
      <div
        onClick={onLoadSample}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onLoadSample();
          }
        }}
        className="group flex cursor-pointer items-center justify-between gap-4 bg-[#F3F2EC] p-7 text-[#161815] dark:bg-[#171C16] dark:text-[#F1EFE8] md:col-span-5 sm:p-8"
      >
        <div className="max-w-[235px]">
          <h2 className="text-xl font-medium leading-snug tracking-[-0.02em]">
            Preview a ready academic lab manual right now
          </h2>
          <span className="mt-4 inline-flex items-center gap-1.5 border-b border-[#161815] pb-0.5 text-sm font-medium text-[#161815] transition group-hover:opacity-70 dark:border-[#C7D9B7] dark:text-[#C7D9B7]">
            Load 3-Experiment Sample
          </span>
        </div>

        <motion.div
          whileHover={{ rotate: 0, y: -5 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="hidden w-24 shrink-0 rotate-3 sm:block"
        >
          <NirmaCoverPreview cover={SHOWCASE_UNIVERSAL_COVER} compact />
        </motion.div>
      </div>

      {/* Block 2: Pure White — Animated Feature Rotator */}
      <div className="flex flex-col justify-between bg-white p-7 text-[#161815] dark:bg-[#121612] dark:text-[#F1EFE8] md:col-span-3 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTick}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-start gap-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B0C0B] text-white dark:bg-[#C7D9B7] dark:text-[#0B0C0B]">
              <Icon className="h-4 w-4" />
            </span>
            <p className="min-h-[60px] text-sm leading-relaxed text-[#4A4E48] dark:text-[#A2ACA0]">
              {current.text}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex items-center gap-2" role="tablist" aria-label="Feature highlights">
          {HIGHLIGHTS.map((item, idx) => (
            <button
              key={item.text}
              type="button"
              onClick={() => setActiveTick(idx)}
              aria-label={`Show feature ${idx + 1}`}
              className="relative py-1.5 cursor-pointer"
            >
              <span className="block h-1 w-8 bg-[#E4E2DA] dark:bg-[#2B332B]" />
              {idx === activeTick ? (
                <motion.span
                  layoutId="bento-active-bar"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="absolute left-0 top-1.5 h-1 w-8 bg-[#0B0C0B] dark:bg-[#C7D9B7]"
                />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* Block 3: Matte Obsidian — Speed & Formats */}
      <div className="flex items-center gap-5 bg-[#0B0C0B] p-7 text-white md:col-span-4 sm:p-8">
        <div className="flex -space-x-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0C0B] bg-[#495E40] font-mono text-[11px] font-semibold">
            PDF
          </span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0C0B] bg-[#E8E5DC] font-mono text-[10px] font-semibold text-[#0B0C0B]">
            DOCX
          </span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0B0C0B] bg-[#2B3129] font-mono text-[10px] font-semibold text-white">
            AI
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
