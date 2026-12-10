"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  FileCode2,
  FileText,
  Sparkles,
} from "lucide-react";
import { BentoStrip } from "@/components/landing/BentoStrip";
import { HeroShowcase } from "@/components/landing/HeroShowcase";
import { InteractiveWorkflow } from "@/components/landing/InteractiveWorkflow";
import { ScrollProgressBar } from "@/components/landing/ScrollProgressBar";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { useLabStore } from "@/store/useLabStore";

export default function HomePage() {
  const router = useRouter();
  const loadSampleLab = useLabStore((state) => state.loadSampleLab);

  const handleLoadSample = () => {
    loadSampleLab();
    router.push("/lab");
  };

  return (
    <div className="min-h-screen bg-[#F3F2EC] text-[#161815]">
      <ScrollProgressBar />

      {/* HERO ATMOSPHERE + ANCHORED BENTO STRIP */}
      <section className="hero-atmosphere relative overflow-hidden text-white">
        {/* Top Navigation */}
        <header className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 sm:px-10">
          <Link
            href="/"
            className="text-lg font-semibold tracking-[-0.03em] text-white"
          >
            LabCraft
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-white/85 md:flex">
            <Link href="/lab" className="transition hover:text-white">
              Lab File
            </Link>
            <Link href="/project" className="transition hover:text-white">
              Project Report
            </Link>
            <a href="#formats" className="transition hover:text-white">
              Nirma Format
            </a>
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/lab"
              aria-label="Open Lab Studio"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <FileCode2 className="h-4 w-4" />
            </Link>
            <Link
              href="/project"
              aria-label="Open Project Studio"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Sparkles className="h-4 w-4" />
            </Link>
            <Link
              href="/lab"
              className="hidden items-center gap-1.5 rounded-full bg-[#0B0C0B] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#1e221d] sm:inline-flex"
            >
              Open Studio
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Main Hero Grid */}
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-6 pb-16 pt-4 sm:px-10 lg:grid-cols-12 lg:pb-20 lg:pt-8">
          {/* Left Typography + CTA */}
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wide text-white/90 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C7D9B7]" />
              Nirma University Edition · PDF &amp; Word (.docx)
            </div>

            <h1 className="text-[44px] font-medium leading-[0.96] tracking-[-0.04em] sm:text-[62px] lg:text-[74px]">
              <span className="text-white">Every </span>
              <span className="text-white/55">Lab</span>
              <br />
              <span className="text-white/55">Manual in </span>
              <span className="text-white">Ten</span>
              <br />
              <span className="inline-flex items-center gap-3 text-white">
                Seconds
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 sm:h-11 sm:w-11">
                  <Check className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </span>
            </h1>

            <div className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <Link
                href="/lab"
                className="inline-flex items-center gap-3 bg-[#0B0C0B] px-7 py-4 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1d201c]"
              >
                Create Lab File
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <p className="max-w-xs text-sm leading-relaxed text-white/85">
                Drop your <code className="font-mono text-white">.cpp</code>,{" "}
                <code className="font-mono text-white">.py</code>, or{" "}
                <code className="font-mono text-white">.sql</code> files and output
                screenshots. Get a print-ready Nirma cover, index, and syntax-highlighted
                file instantly.
              </p>
            </div>
          </div>

          {/* Right Interactive Document Stack */}
          <div className="lg:col-span-5">
            <HeroShowcase />
          </div>
        </div>

        {/* Bottom 3-Column Interactive Bento Strip */}
        <BentoStrip onLoadSample={handleLoadSample} />
      </section>

      {/* BELOW THE FOLD: TWO MODES FOR NIRMA STUDENTS */}
      <section
        id="formats"
        className="mx-auto max-w-[1320px] px-6 py-16 sm:px-10 sm:py-20"
      >
        <ScrollReveal>
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DFDDD4] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5A6156]">
                Two Academic Modes
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
                Built around how Nirma evaluates submissions.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#5A6156]">
              Choose fast deterministic formatting for weekly practical files, or
              AI-assisted synthesis for detailed case studies and semester projects.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <ScrollReveal delayMs={60}>
            <div className="flex h-full flex-col justify-between border border-[#DFDDD4] bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#9BA095] hover:shadow-[0_18px_40px_-24px_rgba(11,12,11,0.22)]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#5A6156]">
                    01 / PRACTICAL FILE
                  </span>
                  <span className="rounded-full bg-[#F3F2EC] px-3 py-1 text-xs font-medium text-[#273621]">
                    100% Client-Side · No AI
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-medium tracking-[-0.02em]">
                  Lab Practical File Studio
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5A6156]">
                  Generates the exact Nirma double-bordered cover page, Index table,
                  Aim, syntax-highlighted Input/Code, and pasted terminal output
                  screenshots.
                </p>

                <ul className="mt-6 space-y-2 text-sm text-[#161815]">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#495E40]" />
                    Bulk drop <code className="font-mono text-xs">.c .cpp .py .java .sql</code> files
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#495E40]" />
                    Paste screenshots straight from Snipping Tool (
                    <code className="font-mono text-xs">Ctrl+V</code>)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#495E40]" />
                    Export print-ready PDF &amp; editable Word (
                    <code className="font-mono text-xs">.docx</code>)
                  </li>
                </ul>
              </div>

              <div className="mt-8 flex items-center gap-4 border-t border-[#DFDDD4] pt-6">
                <Link
                  href="/lab"
                  className="inline-flex items-center gap-2 bg-[#0B0C0B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#232722]"
                >
                  Open Lab Studio
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="text-sm font-medium text-[#495E40] underline underline-offset-4 hover:text-[#273621] cursor-pointer"
                >
                  Try with sample data
                </button>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={160}>
            <div className="flex h-full flex-col justify-between border border-[#DFDDD4] bg-[#EAE8E0]/60 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#9BA095] hover:shadow-[0_18px_40px_-24px_rgba(11,12,11,0.22)]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#5A6156]">
                    02 / PROJECT &amp; CASE STUDY
                  </span>
                  <span className="rounded-full bg-[#273621] px-3 py-1 text-xs font-medium text-white">
                    AI-Synthesized Draft
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-medium tracking-[-0.02em]">
                  Project &amp; Case Study Report
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5A6156]">
                  Bring a GitHub repository URL or paste your ChatGPT / Claude /
                  Gemini discussion. Structure Abstract, Problem Statement,
                  Architecture, Modules, and Conclusion cleanly.
                </p>

                <ul className="mt-6 space-y-2 text-sm text-[#161815]">
                  <li className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-[#495E40]" />
                    Exact Nirma Cover Page (supports individual &amp; team members)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-[#495E40]" />
                    GitHub Repo + AI chat transcript + uploaded code ingestion
                  </li>
                  <li className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-[#495E40]" />
                    Full section editor before exporting to PDF or Word
                  </li>
                </ul>
              </div>

              <div className="mt-8 flex items-center gap-4 border-t border-[#DFDDD4] pt-6">
                <Link
                  href="/project"
                  className="inline-flex items-center gap-2 bg-[#0B0C0B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#232722]"
                >
                  Open Project Studio
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* INTERACTIVE WORKFLOW */}
      <ScrollReveal>
        <InteractiveWorkflow />
      </ScrollReveal>
    </div>
  );
}
