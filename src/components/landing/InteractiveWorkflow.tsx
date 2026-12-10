"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";

const WORKFLOW_STEPS = [
  {
    id: "01",
    title: "Enter Nirma Details Once",
    summary:
      "Subject, course code, roll number, and faculty guide save automatically in IndexedDB.",
    previewTitle: "COVER METADATA",
    previewBody: `Subject: Data Structures & Algorithms
Code:    2CS301CC24
Student: Divy R Mevada (24BCE282)
Guide:   Prof. Ananya Patel`,
  },
  {
    id: "02",
    title: "Drop Code & Fix Indent",
    summary:
      "Multi-file dropzone detects language, pulls // Aim: comments, and fixes mixed tabs/spaces.",
    previewTitle: "PARSER OUTPUT",
    previewBody: `Detected: exp3_merge_sort.cpp -> C++
Aim:      "Implement recursive Merge Sort"
Indent:   Normalized 14 tabs -> clean 4 spaces`,
  },
  {
    id: "03",
    title: "Paste Output Screenshots",
    summary:
      "Hit Ctrl+V straight from Snipping Tool—images auto-resize and compress in your browser.",
    previewTitle: "IMAGE PIPELINE",
    previewBody: `Pasted:   terminal_output.png (1.9 MB)
Resized:  1400px max width · JPEG 82%
Result:   138 KB stored safely in IndexedDB`,
  },
  {
    id: "04",
    title: "Export PDF or Word (.docx)",
    summary:
      "Download a print-ready A4 PDF or an editable MS Word document sharing the exact Nirma cover.",
    previewTitle: "DUAL EXPORT",
    previewBody: `2CS301CC24_24BCE282_LabFile.pdf  [Ready]
2CS301CC24_24BCE282_LabFile.docx [Ready]
Pages: Cover + Index + 8 Practicals`,
  },
];

export function InteractiveWorkflow() {
  const [selected, setSelected] = useState(0);
  const activeStep = WORKFLOW_STEPS[selected];

  return (
    <section
      id="workflow"
      className="border-t border-[#DFDDD4] bg-white px-6 py-16 sm:px-10 sm:py-20"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A6156]">
              10-Second Pipeline
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-[-0.03em]">
              Click any step to inspect what happens.
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#F3F2EC] px-3.5 py-2 text-xs font-medium text-[#273621]">
            <ShieldCheck className="h-4 w-4" />
            100% Client-Side for Lab Files
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Step List */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {WORKFLOW_STEPS.map((step, index) => {
              const isSelected = index === selected;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setSelected(index)}
                  onMouseEnter={() => setSelected(index)}
                  className={`flex flex-col justify-between border p-5 text-left transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? "border-[#0B0C0B] bg-[#F3F2EC] -translate-y-0.5 shadow-sm"
                      : "border-[#DFDDD4] bg-white hover:border-[#9BA095]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#5A6156]">
                      STEP {step.id}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full transition ${
                        isSelected ? "bg-[#273621]" : "bg-[#DFDDD4]"
                      }`}
                    />
                  </div>
                  <div className="mt-4">
                    <h3 className="text-base font-medium text-[#161815]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5A6156]">
                      {step.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Step Inspector Terminal */}
          <div className="flex flex-col justify-between bg-[#0B0C0B] p-6 text-white lg:col-span-5 sm:p-8">
            <div>
              <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[11px] text-white/60">
                <span>{activeStep.previewTitle}</span>
                <span>STEP {activeStep.id} / 04</span>
              </div>
              <pre
                key={activeStep.id}
                className="mt-5 overflow-x-auto font-mono text-xs leading-7 text-[#C7D9B7]"
              >
                {activeStep.previewBody}
              </pre>
            </div>

            <div className="mt-8 flex items-center gap-2">
              {WORKFLOW_STEPS.map((step, index) => (
                <span
                  key={step.id}
                  className={`h-1 transition-all duration-300 ${
                    index === selected ? "w-10 bg-[#C7D9B7]" : "w-5 bg-white/20"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
