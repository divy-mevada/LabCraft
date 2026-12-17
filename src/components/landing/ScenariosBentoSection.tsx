"use client";

import { ScrollReveal } from "@/components/shared/ScrollReveal";

const SCENARIOS = [
  {
    title: "MIXED INDENTATION",
    body: "Copy-pasted snippets from IDEs or terminals often break tabs and margins. Our parser auto-dedents and normalizes spacing before rendering.",
    tag: "AUTO-NORMALIZED",
    svg: (
      <svg viewBox="0 0 120 96" fill="none" className="h-24 w-28 text-white/80" aria-hidden="true">
        <rect x="14" y="10" width="92" height="76" rx="4" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="26" y1="28" x2="72" y2="28" stroke="#C7D9B7" strokeWidth="2.5" />
        <line x1="36" y1="42" x2="88" y2="42" stroke="currentColor" strokeWidth="2" />
        <line x1="36" y1="54" x2="80" y2="54" stroke="currentColor" strokeWidth="2" />
        <line x1="26" y1="68" x2="62" y2="68" stroke="#C7D9B7" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    title: "OVERSIZED SCREENSHOTS",
    body: "High-DPI Retina or Snipping Tool captures bloat Word docs and crash storage. Images resize and compress automatically in your browser.",
    tag: "1400PX JPEG 82%",
    svg: (
      <svg viewBox="0 0 120 96" fill="none" className="h-24 w-28 text-white/80" aria-hidden="true">
        <rect x="14" y="14" width="92" height="68" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="40" cy="36" r="7" stroke="#C7D9B7" strokeWidth="2" />
        <path d="M22 72L48 48L66 64L80 52L98 72" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: "LAST-MINUTE REPORTS",
    body: "Built an app in code or an AI chat but lack documentation? Connect a public GitHub repo to synthesize tables, diagrams, and sections.",
    tag: "GITHUB + AI DRAFT",
    svg: (
      <svg viewBox="0 0 120 96" fill="none" className="h-24 w-28 text-white/80" aria-hidden="true">
        <rect x="14" y="18" width="28" height="22" rx="3" stroke="#C7D9B7" strokeWidth="1.8" />
        <rect x="78" y="18" width="28" height="22" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <rect x="46" y="58" width="28" height="22" rx="3" stroke="#C7D9B7" strokeWidth="1.8" />
        <path d="M42 29H78M60 40V58" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
      </svg>
    ),
  },
];

const COMPATIBILITY_ITEMS = [
  "C / C++",
  "PYTHON",
  "JAVA",
  "SQL",
  "TYPESCRIPT",
  "A4 & US LETTER",
  "300 DPI PDF",
  "EDITABLE .DOCX",
  "GITHUB SYNC",
  "LOCAL INDEXEDDB",
];

export function ScenariosBentoSection() {
  return (
    <section className="border-t border-white/10 bg-[#0B0C0B] px-6 pb-20 pt-12 text-white sm:px-10 sm:pb-24">
      <div className="mx-auto max-w-[1320px]">
        <ScrollReveal>
          <p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-white/70">
            SUBMISSION READY FOR REAL DEADLINES
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SCENARIOS.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between border border-white/15 bg-[#121411] p-7 transition-colors duration-300 hover:border-[#C7D9B7]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tracking-[0.12em] text-white">
                    {item.title}
                  </span>
                  <span className="font-mono text-[10px] text-[#C7D9B7]">
                    {item.tag}
                  </span>
                </div>

                <div className="my-10 flex justify-center">{item.svg}</div>

                <p className="text-xs leading-relaxed text-white/75">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {/* Compatibility Spec Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-white/10 py-4 font-mono text-[11px] tracking-[0.16em] text-white/60">
            {COMPATIBILITY_ITEMS.map((badge) => (
              <span key={badge}>{badge}</span>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
