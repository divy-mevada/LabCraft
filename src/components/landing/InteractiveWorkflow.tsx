"use client";

import { useRef, useState } from "react";
import { Check, ClipboardPaste, Cpu, FileDown, Wand2 } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";

const INSPECT_STEPS = [
  {
    num: "1",
    tag: "PARSE & INDENT",
    icon: Wand2,
    headline: "Zero broken indentation.",
    copy: "Drop .cpp, .py, .java, or .sql files in bulk. LabCraft normalizes mixed tabs, extracts leading // Aim: comments, and assigns syntax colors automatically.",
    badge: "EXP 01 · C++ TOKENIZED",
    codeLines: [
      { ln: "01", text: "// Aim: Iterative Binary Search", color: "#495E40" },
      { ln: "02", text: "int binarySearch(vector<int>& a, int x) {", color: "#1D4ED8" },
      { ln: "03", text: "    int low = 0, high = a.size() - 1;", color: "#161815" },
      { ln: "04", text: "    while (low <= high) {", color: "#1D4ED8" },
      { ln: "05", text: "        int mid = low + (high - low) / 2;", color: "#161815" },
      { ln: "06", text: "        if (a[mid] == x) return mid;", color: "#166534" },
    ],
  },
  {
    num: "2",
    tag: "CTRL+V SCREENSHOTS",
    icon: ClipboardPaste,
    headline: "Paste straight from Snipping Tool.",
    copy: "Press Ctrl+V directly inside any experiment or report section. Images resize to print-optimal 1400px JPEG and persist safely in IndexedDB without crashing localStorage.",
    badge: "IMAGE PIPELINE · COMPRESSED",
    codeLines: [
      { ln: "IN", text: "clipboard_capture.png   1.94 MB (2560×1440)", color: "#5A6156" },
      { ln: "->", text: "canvas.toDataURL('image/jpeg', 0.82)", color: "#1D4ED8" },
      { ln: "OK", text: "Saved to IndexedDB      138 KB (-92%)", color: "#166534" },
      { ln: "PDF", text: "wrap={false} keeps figure intact across pages", color: "#161815" },
    ],
  },
  {
    num: "3",
    tag: "AI REPORT ENGINE",
    icon: Cpu,
    headline: "GitHub to multi-page technical report.",
    copy: "Fetch any public GitHub repository or paste your AI chat. Generates Abstract, Problem Statement, Architecture Flow Diagram PNG, and evaluation tables ready for editing.",
    badge: "GITHUB + GEMINI SYNTHESIS",
    codeLines: [
      { ln: "REPO", text: "Fetched README, tree & 7 key source files", color: "#495E40" },
      { ln: "DIAG", text: "Rendered 5-stage System Architecture PNG", color: "#1D4ED8" },
      { ln: "TBL1", text: "Tech Stack Matrix (Component | Role)", color: "#161815" },
      { ln: "TBL2", text: "Test & Validation Cases (TC-01..TC-05)", color: "#166534" },
    ],
  },
  {
    num: "4",
    tag: "DUAL EXPORT",
    icon: FileDown,
    headline: "Print-ready PDF & editable Word.",
    copy: "Download an exact A4 PDF compiled right in your browser alongside an editable .docx file with native double-line page borders and shaded Consolas code blocks.",
    badge: "READY IN < 10 SECONDS",
    codeLines: [
      { ln: "PDF", text: "2CS301CC24_24BCE282_LabFile.pdf    [300 DPI]", color: "#166534" },
      { ln: "DOCX", text: "2CS301CC24_24BCE282_LabFile.docx   [Word]", color: "#1D4ED8" },
      { ln: "PAGE", text: "Cover + Index + Practicals + Running Footers", color: "#161815" },
    ],
  },
];

export function InteractiveWorkflow() {
  const trackRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(
      INSPECT_STEPS.length - 1,
      Math.max(0, Math.floor(latest * INSPECT_STEPS.length * 0.999))
    );
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const current = INSPECT_STEPS[activeIndex];
  const Icon = current.icon;

  return (
    <section
      id="workflow"
      ref={trackRef}
      className="relative bg-[#F3F2EC] text-[#161815] lg:h-[260vh]"
    >
      <div className="px-6 py-20 sm:px-10 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:items-center lg:py-16">
        <div className="mx-auto w-full max-w-[1320px]">
          {/* Oversized Section Header */}
          <div className="mb-12 text-center">
            <h2 className="text-[40px] font-semibold uppercase leading-[0.95] tracking-[-0.04em] text-[#0B0C0B] sm:text-[60px] lg:text-[72px]">
              Verify
              <br />
              Everything
            </h2>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-[#4A4E48]">
              ON-DEVICE. NO GUESSWORK.
            </p>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left: 4 Step Pills */}
            <div className="flex flex-wrap gap-2.5 lg:col-span-3 lg:flex-col lg:items-start">
              {INSPECT_STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-all cursor-pointer ${
                      isActive
                        ? "border-[#0B0C0B] bg-[#0B0C0B] text-white shadow-md"
                        : "border-[#C9C6BC] bg-white text-[#4A4E48] hover:border-[#0B0C0B] hover:text-[#161815]"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive
                          ? "bg-[#C7D9B7] text-[#0B0C0B]"
                          : "bg-[#EAE8E0] text-[#161815]"
                      }`}
                    >
                      {step.num}
                    </span>
                    {step.tag}
                  </button>
                );
              })}
            </div>

            {/* Center: High-Contrast Live Visual Sheet */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-[540px] border border-[#C9C6BC] bg-white p-6 shadow-[0_30px_60px_-24px_rgba(11,12,11,0.22)] sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.num}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3">
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#273621]">
                        <Icon className="h-4 w-4" />
                        {current.badge}
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#273621] text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="mt-5 space-y-2 border border-[#DFDDD4] bg-[#FAF9F6] p-4 font-mono text-xs leading-relaxed">
                      {current.codeLines.map((line) => (
                        <div key={line.ln} className="flex gap-3">
                          <span className="w-10 shrink-0 select-none text-right text-[#848A80]">
                            {line.ln}
                          </span>
                          <span
                            className="break-all"
                            style={{ color: line.color }}
                          >
                            {line.text}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between font-mono text-[11px] text-[#5A6156]">
                      <span>STEP 0{current.num} / 04</span>
                      <span>A4 PRINT-READY OUTPUT</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Step Narrative */}
            <div className="lg:col-span-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.num}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="border-l-2 border-[#0B0C0B] pl-5"
                >
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#0B0C0B]">
                    {current.headline}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A4E48]">
                    {current.copy}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
