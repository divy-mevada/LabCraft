"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

/**
 * Bitkey-inspired Matte Obsidian section ("ONE STUDIO · TWO FORMATS")
 * with a scroll-driven exploded isometric document stack and high-contrast callouts.
 */
export function ExplodedStackSection() {
  const containerRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.6,
  });

  // Scroll-driven layer separation (explodes apart around mid-scroll)
  const layer1Y = useTransform(smoothProgress, [0.15, 0.55], [20, -64]);
  const layer2Y = useTransform(smoothProgress, [0.15, 0.55], [10, -18]);
  const layer3Y = useTransform(smoothProgress, [0.15, 0.55], [0, 26]);
  const layer4Y = useTransform(smoothProgress, [0.15, 0.55], [-10, 72]);

  return (
    <section
      id="formats"
      ref={containerRef}
      className="relative overflow-hidden bg-[#0B0C0B] px-6 py-24 text-white sm:px-10 sm:py-32"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Massive Centered Typography */}
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C7D9B7]">
            01 · ARCHITECTURE OF EVERY EXPORT
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-[46px] font-semibold uppercase leading-[0.94] tracking-[-0.04em] text-white sm:text-[68px] lg:text-[82px]">
            1 Studio
            <br />
            2 Formats
          </h2>
          <p className="mx-auto mt-4 font-mono text-xs uppercase tracking-[0.18em] text-white/65">
            LAB PRACTICAL FILES &amp; AI TECHNICAL REPORTS
          </p>
        </div>

        {/* Exploded 4-Layer Document Stack */}
        <div className="relative mx-auto mt-16 grid max-w-[1040px] grid-cols-1 items-center gap-10 lg:mt-20 lg:grid-cols-12">
          {/* Left Callout */}
          <div className="hidden space-y-20 text-right lg:col-span-3 lg:block">
            <div className="border-r border-white/25 pr-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C7D9B7]">
                COVER &amp; INDEX
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                Double-bordered serif cover and structured index table generated automatically.
              </p>
            </div>
            <div className="border-r border-white/25 pr-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C7D9B7]">
                SYNTAX + DIAGRAMS
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                Refractor token highlighting, auto-dedent, and Canvas-rendered flow diagrams.
              </p>
            </div>
          </div>

          {/* Center Stacked Layers */}
          <div className="relative flex min-h-[380px] flex-col items-center justify-center py-8 lg:col-span-6">
            {/* Layer 1: Cover Sheet */}
            <motion.div
              style={{ y: layer1Y }}
              className="z-40 w-full max-w-[340px] transform-gpu border border-[#D4D2C9] bg-white px-6 py-4 text-[#111111] shadow-xl will-change-transform"
            >
              <div className="flex items-center justify-between border-b border-[#111111] pb-2">
                <span className="font-serif text-xs font-bold uppercase tracking-wide">
                  University Cover Sheet
                </span>
                <span className="font-mono text-[10px] text-[#495E40]">LAYER 01</span>
              </div>
              <p className="mt-2 font-serif text-xs text-[#333333]">
                Double-line border · Candidate ID · Advisor · Institute Crest
              </p>
            </motion.div>

            {/* Layer 2: Index & Tables */}
            <motion.div
              style={{ y: layer2Y }}
              className="z-30 w-full max-w-[360px] transform-gpu border border-[#495E40] bg-[#182115] px-6 py-4 text-white shadow-xl will-change-transform"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-2">
                <span className="font-mono text-xs font-medium text-[#C7D9B7]">
                  Auto Index &amp; Specification Tables
                </span>
                <span className="font-mono text-[10px] text-white/60">LAYER 02</span>
              </div>
              <p className="mt-2 text-xs text-white/80">
                Ordered experiments, evaluation matrices, and Table of Contents.
              </p>
            </motion.div>

            {/* Layer 3: Code & Screenshots */}
            <motion.div
              style={{ y: layer3Y }}
              className="z-20 w-full max-w-[380px] transform-gpu border border-white/20 bg-[#1B1D1A] px-6 py-4 text-white shadow-xl will-change-transform"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-2">
                <span className="font-mono text-xs text-[#E8E5DC]">
                  Syntax-Highlighted Code + Ctrl+V Figures
                </span>
                <span className="font-mono text-[10px] text-white/60">LAYER 03</span>
              </div>
              <p className="mt-2 font-mono text-[11px] text-[#C7D9B7]">
                C / C++ / Python / Java / SQL · Compressed JPEG figures
              </p>
            </motion.div>

            {/* Layer 4: Dual Output */}
            <motion.div
              style={{ y: layer4Y }}
              className="z-10 w-full max-w-[400px] transform-gpu border border-white/15 bg-[#273621] px-6 py-4 text-white shadow-xl will-change-transform"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tracking-wide text-white">
                  Dual Output: Print PDF + Editable Word (.docx)
                </span>
                <span className="font-mono text-[10px] text-[#C7D9B7]">LAYER 04</span>
              </div>
            </motion.div>
          </div>

          {/* Right Callout */}
          <div className="hidden space-y-20 text-left lg:col-span-3 lg:block">
            <div className="border-l border-white/25 pl-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C7D9B7]">
                LAB FILE MODE
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                Zero AI needed. Bulk drop files &amp; paste terminal outputs locally in 10s.
              </p>
            </div>
            <div className="border-l border-white/25 pl-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C7D9B7]">
                PROJECT REPORT MODE
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                GitHub repo + AI chat synthesis into 8–14 page multi-table academic reports.
              </p>
            </div>
          </div>
        </div>

        {/* Distinct Mode Launchers */}
        <div className="mx-auto mt-14 grid max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/lab"
            className="group flex items-center justify-between border border-white/20 bg-[#151714] px-6 py-5 transition hover:border-[#C7D9B7] hover:bg-[#1C211A]"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C7D9B7]">
                01 / Practical File
              </p>
              <p className="mt-1 text-lg font-medium text-white">
                Lab Practical Mode
              </p>
              <p className="mt-0.5 text-xs text-white/70">
                100% Client-Side · Instant PDF &amp; .docx
              </p>
            </div>
            <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C7D9B7]" />
          </Link>

          <Link
            href="/project"
            className="group flex items-center justify-between border border-white/20 bg-[#151714] px-6 py-5 transition hover:border-[#C7D9B7] hover:bg-[#1C211A]"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C7D9B7]">
                02 / Technical Report
              </p>
              <p className="mt-1 text-lg font-medium text-white">
                Project &amp; Case Study
              </p>
              <p className="mt-0.5 text-xs text-white/70">
                GitHub Repo + AI Diagrams &amp; Tables
              </p>
            </div>
            <ArrowUpRight className="h-5 w-5 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C7D9B7]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
