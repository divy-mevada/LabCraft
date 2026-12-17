"use client";

import { useRef, useState } from "react";
import { Check, ClipboardPaste, Cpu, FileDown, Wand2 } from "lucide-react";
import {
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
      { ln: "01", text: "// Aim: Iterative Binary Search", colorClass: "text-[#495E40] dark:text-[#A9C496]" },
      { ln: "02", text: "int binarySearch(vector<int>& a, int x) {", colorClass: "text-[#1D4ED8] dark:text-[#7CB3FF]" },
      { ln: "03", text: "    int low = 0, high = a.size() - 1;", colorClass: "text-[#161815] dark:text-[#EFECE4]" },
      { ln: "04", text: "    while (low <= high) {", colorClass: "text-[#1D4ED8] dark:text-[#7CB3FF]" },
      { ln: "05", text: "        int mid = low + (high - low) / 2;", colorClass: "text-[#161815] dark:text-[#EFECE4]" },
      { ln: "06", text: "        if (a[mid] == x) return mid;", colorClass: "text-[#166534] dark:text-[#6EE7B7]" },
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
      { ln: "IN", text: "clipboard_capture.png   1.94 MB (2560×1440)", colorClass: "text-[#5A6156] dark:text-[#A2ACA0]" },
      { ln: "->", text: "canvas.toDataURL('image/jpeg', 0.82)", colorClass: "text-[#1D4ED8] dark:text-[#7CB3FF]" },
      { ln: "OK", text: "Saved to IndexedDB      138 KB (-92%)", colorClass: "text-[#166534] dark:text-[#6EE7B7]" },
      { ln: "PDF", text: "wrap={false} keeps figure intact across pages", colorClass: "text-[#161815] dark:text-[#EFECE4]" },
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
      { ln: "REPO", text: "Fetched README, tree & 7 key source files", colorClass: "text-[#495E40] dark:text-[#A9C496]" },
      { ln: "DIAG", text: "Rendered 5-stage System Architecture PNG", colorClass: "text-[#1D4ED8] dark:text-[#7CB3FF]" },
      { ln: "TBL1", text: "Tech Stack Matrix (Component | Role)", colorClass: "text-[#161815] dark:text-[#EFECE4]" },
      { ln: "TBL2", text: "Test & Validation Cases (TC-01..TC-05)", colorClass: "text-[#166534] dark:text-[#6EE7B7]" },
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
      { ln: "PDF", text: "CS301_Candidate_LabFile.pdf     [300 DPI]", colorClass: "text-[#166534] dark:text-[#6EE7B7]" },
      { ln: "DOCX", text: "CS301_Candidate_LabFile.docx    [Word]", colorClass: "text-[#1D4ED8] dark:text-[#7CB3FF]" },
      { ln: "PAGE", text: "Cover + Index + Practicals + Running Footers", colorClass: "text-[#161815] dark:text-[#EFECE4]" },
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
      className="relative bg-[#F3F2EC] text-[#161815] dark:bg-[#0D100D] dark:text-[#F1EFE8] lg:h-[260vh]"
    >
      <div className="px-6 py-20 sm:px-10 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:items-center lg:py-16">
        <div className="mx-auto w-full max-w-[1320px]">
          {/* Oversized Section Header */}
          <div className="mb-12 text-center">
            <h2 className="text-[40px] font-semibold uppercase leading-[0.95] tracking-[-0.04em] text-[#0B0C0B] dark:text-[#F1EFE8] sm:text-[60px] lg:text-[72px]">
              Verify
              <br />
              Everything
            </h2>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-[#4A4E48] dark:text-[#A2ACA0]">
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
                        ? "border-[#0B0C0B] bg-[#0B0C0B] text-white shadow-md dark:border-[#C7D9B7] dark:bg-[#C7D9B7] dark:text-[#0B0C0B]"
                        : "border-[#C9C6BC] bg-white text-[#4A4E48] hover:border-[#0B0C0B] hover:text-[#161815] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#A2ACA0] dark:hover:border-[#8FB37C] dark:hover:text-[#F1EFE8]"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive
                          ? "bg-[#C7D9B7] text-[#0B0C0B] dark:bg-[#0B0C0B] dark:text-[#C7D9B7]"
                          : "bg-[#EAE8E0] text-[#161815] dark:bg-[#232A22] dark:text-[#F1EFE8]"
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
              <div className="relative mx-auto max-w-[540px] border border-[#C9C6BC] bg-white p-6 shadow-lg dark:border-[#2B332B] dark:bg-[#151915] sm:p-8">
                <motion.div
                  key={current.num}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3 dark:border-[#2B332B]">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#273621] dark:text-[#A9C496]">
                      <Icon className="h-4 w-4" />
                      {current.badge}
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#273621] text-white dark:bg-[#495E40]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 border border-[#DFDDD4] bg-[#FAF9F6] p-4 font-mono text-xs leading-relaxed dark:border-[#2B332B] dark:bg-[#101310]">
                    {current.codeLines.map((line) => (
                      <div key={line.ln} className="flex gap-3">
                        <span className="w-10 shrink-0 select-none text-right text-[#848A80] dark:text-[#6E786A]">
                          {line.ln}
                        </span>
                        <span className={`break-all ${line.colorClass}`}>
                          {line.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between font-mono text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">
                    <span>STEP 0{current.num} / 04</span>
                    <span>A4 PRINT-READY OUTPUT</span>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Right: Step Narrative */}
            <div className="lg:col-span-3">
              <motion.div
                key={current.num}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="border-l-2 border-[#0B0C0B] pl-5 dark:border-[#C7D9B7]"
              >
                <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#0B0C0B] dark:text-[#F1EFE8]">
                  {current.headline}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A4E48] dark:text-[#A2ACA0]">
                  {current.copy}
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
