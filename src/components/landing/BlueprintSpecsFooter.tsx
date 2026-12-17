"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

const SPECS = [
  {
    label: "PAPER GEOMETRY",
    value: "A4 (210 × 297 mm) & US Letter · 2pt + 0.8pt double cover border",
  },
  {
    label: "TYPOGRAPHY SYSTEM",
    value: "Times New Roman academic serif · Consolas / Courier syntax code",
  },
  {
    label: "EXPORT ENGINES",
    value: "Client-side @react-pdf/renderer + docx (.docx) dual compilation",
  },
  {
    label: "SUPPORTED LANGUAGES",
    value: "C, C++, Python, Java, SQL, JavaScript, TypeScript + Auto-Dedent",
  },
];

export function BlueprintSpecsFooter() {
  return (
    <>
      {/* TECHNICAL BLUEPRINT SPECS BAND */}
      <section className="bg-[#D9D7CE] px-6 py-20 text-[#161815] dark:bg-[#141814] dark:text-[#F1EFE8] sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[1320px]">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 border-b border-[#161815]/25 pb-5 dark:border-[#2B332B] sm:flex-row sm:items-end">
              <h2 className="text-3xl font-semibold uppercase tracking-[-0.03em] text-[#0B0C0B] dark:text-[#F1EFE8] sm:text-4xl">
                Specs
              </h2>
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#373A34] dark:text-[#A2ACA0]">
                PRINT &amp; DOCUMENT ARCHITECTURE
              </span>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
              {SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-[#161815]/15 pb-5 dark:border-[#2B332B]"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#3F433C] dark:text-[#A9C496]">
                    {spec.label}
                  </p>
                  <p className="mt-2 text-base font-medium text-[#0B0C0B] dark:text-[#F1EFE8]">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Wireframe A4 Double-Border Schematic */}
            <div className="mt-12 grid grid-cols-1 items-center gap-8 border border-[#161815]/25 bg-[#E5E3DB] p-8 dark:border-[#2B332B] dark:bg-[#1B201B] lg:grid-cols-12">
              <div className="flex justify-center lg:col-span-5">
                <svg
                  viewBox="0 0 280 180"
                  fill="none"
                  className="h-40 w-full max-w-[280px] text-[#161815] dark:text-[#C7D9B7]"
                  aria-hidden="true"
                >
                  {/* A4 Sheet Blueprint */}
                  <rect
                    x="22"
                    y="12"
                    width="110"
                    height="154"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="27"
                    y="17"
                    width="100"
                    height="144"
                    stroke="currentColor"
                    strokeWidth="0.8"
                  />
                  {/* Title lines */}
                  <line x1="48" y1="34" x2="106" y2="34" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="56" y1="43" x2="98" y2="43" stroke="currentColor" strokeWidth="1" />
                  <line x1="44" y1="68" x2="110" y2="68" stroke="currentColor" strokeWidth="2" />
                  <rect x="62" y="102" width="30" height="18" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
                  {/* Dimension lines */}
                  <line x1="142" y1="12" x2="142" y2="166" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" />
                  <text x="150" y="92" fill="currentColor" fontSize="9" fontFamily="monospace">
                    297 mm
                  </text>
                  {/* Code Sheet Blueprint */}
                  <rect
                    x="188"
                    y="24"
                    width="74"
                    height="130"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <line x1="196" y1="40" x2="246" y2="40" stroke="currentColor" strokeWidth="1.2" />
                  <rect x="196" y="52" width="58" height="44" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 2" />
                  <rect x="196" y="104" width="58" height="32" stroke="currentColor" strokeWidth="0.8" />
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-6 font-mono text-xs sm:grid-cols-3 lg:col-span-7">
                <div>
                  <p className="text-[#4A4E48] dark:text-[#A2ACA0]">COVER BORDER</p>
                  <p className="mt-1 font-semibold text-[#0B0C0B] dark:text-[#F1EFE8]">DOUBLE 2PT / 0.8PT</p>
                </div>
                <div>
                  <p className="text-[#4A4E48] dark:text-[#A2ACA0]">IMAGE CAP</p>
                  <p className="mt-1 font-semibold text-[#0B0C0B] dark:text-[#F1EFE8]">1400PX JPEG 82%</p>
                </div>
                <div>
                  <p className="text-[#4A4E48] dark:text-[#A2ACA0]">STORAGE</p>
                  <p className="mt-1 font-semibold text-[#0B0C0B] dark:text-[#F1EFE8]">INDEXEDDB PERSIST</p>
                </div>
                <div>
                  <p className="text-[#4A4E48] dark:text-[#A2ACA0]">COMPILE TIME</p>
                  <p className="mt-1 font-semibold text-[#0B0C0B] dark:text-[#F1EFE8]">&lt; 10 SECONDS</p>
                </div>
                <div>
                  <p className="text-[#4A4E48] dark:text-[#A2ACA0]">WORD SUPPORT</p>
                  <p className="mt-1 font-semibold text-[#0B0C0B] dark:text-[#F1EFE8]">OOXML (.DOCX)</p>
                </div>
                <div>
                  <p className="text-[#4A4E48] dark:text-[#A2ACA0]">DIAGRAMS</p>
                  <p className="mt-1 font-semibold text-[#0B0C0B] dark:text-[#F1EFE8]">CANVAS VECTOR PNG</p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* EDITORIAL OBSIDIAN CLOSING FOOTER */}
      <footer className="bg-[#0B0C0B] px-6 py-16 text-white sm:px-10 sm:py-20">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-8 border-b border-white/15 pb-12 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C7D9B7]">
                LABCRAFT STUDIO
              </p>
              <h2 className="mt-3 max-w-xl text-3xl font-medium tracking-[-0.03em] text-white sm:text-5xl">
                Ship every submission in seconds.
              </h2>
            </div>

            <Link
              href="/lab"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F3F2EC] px-6 py-3.5 text-sm font-medium text-[#0B0C0B] transition hover:bg-white"
            >
              Open Studio
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-4 font-mono text-xs text-white/60 sm:flex-row sm:items-center">
            <span>© 2026 LabCraft. Built for speed &amp; print clarity.</span>
            <div className="flex gap-6">
              <Link href="/lab" className="transition hover:text-white">
                Lab File
              </Link>
              <Link href="/project" className="transition hover:text-white">
                Project Report
              </Link>
              <a href="#formats" className="transition hover:text-white">
                Formats
              </a>
              <a href="#workflow" className="transition hover:text-white">
                Workflow
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
