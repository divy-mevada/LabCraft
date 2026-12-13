"use client";

import Link from "next/link";
import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

/**
 * High-contrast Warm Terracotta editorial statement band inspired by Bitkey's bold color block.
 * Contrast: #FFFDF8 cream ink on #B9411C deep terracotta (> 5.2:1) + #0B0C0B obsidian controls.
 */
export function PrivacyStatementBand() {
  return (
    <section className="overflow-hidden bg-[#B9411C] text-[#FFFDF8]">
      <div className="mx-auto max-w-[1320px] px-6 py-20 sm:px-10 sm:py-24">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFFDF8]/85">
            ZERO STORAGE · CLIENT-FIRST
          </p>
          <h2 className="mt-4 text-[42px] font-semibold uppercase leading-[0.94] tracking-[-0.04em] text-[#FFFDF8] sm:text-[64px] lg:text-[84px]">
            Your Code Is None
            <br />
            Of Our Business.
          </h2>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <div className="mt-12 grid grid-cols-1 items-center gap-8 border-t border-[#FFFDF8]/25 pt-10 md:grid-cols-12">
            {/* Minimalist Wireframe Eye/Shield Schematic */}
            <div className="flex items-center gap-5 md:col-span-5">
              <svg
                viewBox="0 0 120 76"
                fill="none"
                className="h-16 w-28 shrink-0 text-[#0B0C0B]"
                aria-hidden="true"
              >
                <path
                  d="M6 38C22 14 44 6 60 6C76 6 98 14 114 38C98 62 76 70 60 70C44 70 22 62 6 38Z"
                  fill="#FFFDF8"
                  stroke="#0B0C0B"
                  strokeWidth="2.5"
                />
                <circle
                  cx="60"
                  cy="38"
                  r="17"
                  stroke="#0B0C0B"
                  strokeWidth="2.5"
                />
                <line
                  x1="18"
                  y1="66"
                  x2="102"
                  y2="10"
                  stroke="#0B0C0B"
                  strokeWidth="3"
                />
              </svg>

              <p className="text-sm leading-relaxed text-[#FFFDF8]">
                Lab files compile completely inside your browser via IndexedDB and
                Web Workers. Nothing is uploaded or logged when you export.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:col-span-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0C0B] px-3.5 py-2 font-mono text-[11px] uppercase tracking-wide text-white">
                <Lock className="h-3.5 w-3.5 text-[#C7D9B7]" />
                Local IndexedDB
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0C0B] px-3.5 py-2 font-mono text-[11px] uppercase tracking-wide text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C7D9B7]" />
                No Sign-Up Required
              </span>
            </div>

            <div className="flex md:col-span-3 md:justify-end">
              <Link
                href="/lab"
                className="inline-flex items-center gap-2 bg-[#0B0C0B] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#1E211D]"
              >
                Open Studio
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
