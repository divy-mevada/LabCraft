"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpRight, Check, User } from "lucide-react";
import { motion } from "motion/react";
import { BentoStrip } from "@/components/landing/BentoStrip";
import { BlueprintSpecsFooter } from "@/components/landing/BlueprintSpecsFooter";
import { ExplodedStackSection } from "@/components/landing/ExplodedStackSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { HeroShowcase } from "@/components/landing/HeroShowcase";
import { InteractiveWorkflow } from "@/components/landing/InteractiveWorkflow";
import { PrivacyStatementBand } from "@/components/landing/PrivacyStatementBand";
import { ScenariosBentoSection } from "@/components/landing/ScenariosBentoSection";
import { ScrollProgressBar } from "@/components/landing/ScrollProgressBar";
import { useLabStore } from "@/store/useLabStore";
import type { UserProfile } from "@/types/template";

export default function HomePage() {
  const router = useRouter();
  const loadSampleLab = useLabStore((state) => state.loadSampleLab);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { profile?: UserProfile | null } | null) => {
        if (active && data?.profile) {
          setProfile(data.profile);
        }
      })
      .catch(() => {
        // Guest fallback
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadSample = () => {
    loadSampleLab();
    router.push("/lab");
  };

  return (
    <div className="min-h-screen bg-[#F3F2EC] text-[#161815] dark:bg-[#0D100D] dark:text-[#F1EFE8]">
      <ScrollProgressBar />

      {/* HERO ATMOSPHERE + ANCHORED BENTO STRIP */}
      <section className="hero-atmosphere relative overflow-hidden text-white">
        {/* Clean Minimal Navigation — only Open Studio */}
        <header className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 sm:px-10">
          <Link
            href="/"
            className="text-lg font-semibold tracking-[-0.03em] text-white"
          >
            LabCraft
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-white/85 md:flex">
            <a href="#formats" className="transition hover:text-white">
              Formats
            </a>
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
            <a href="#specs" className="transition hover:text-white">
              Specs
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {profile ? (
              <Link
                href="/lab"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <User className="h-3.5 w-3.5 text-[#C7D9B7]" />
                <span className="max-w-[110px] truncate">
                  {profile.fullName || profile.rollNumber || profile.email}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Sign In
              </Link>
            )}

            <Link
              href="/lab"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0C0B] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#1e221d]"
            >
              Open Studio
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Main Hero Grid */}
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-6 pb-16 pt-4 sm:px-10 lg:grid-cols-12 lg:pb-20 lg:pt-8">
          {/* Left Typography */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wide text-white/90 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C7D9B7]" />
              Universal Academic Studio · PDF &amp; Word (.docx)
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
              <a
                href="#formats"
                className="inline-flex items-center gap-3 bg-[#0B0C0B] px-7 py-4 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1d201c]"
              >
                Choose Submission Mode
                <ArrowDown className="h-4 w-4" />
              </a>

              <p className="max-w-xs text-sm leading-relaxed text-white/85">
                Drop your <code className="font-mono text-white">.cpp</code>,{" "}
                <code className="font-mono text-white">.py</code>, or{" "}
                <code className="font-mono text-white">.sql</code> files and output
                screenshots. Get a print-ready cover, index, and formatted
                document instantly.
              </p>
            </div>
          </motion.div>

          {/* Right Interactive Document Stack */}
          <div className="lg:col-span-5">
            <HeroShowcase />
          </div>
        </div>

        {/* Bottom 3-Column Interactive Bento Strip */}
        <BentoStrip onLoadSample={handleLoadSample} />
      </section>

      {/* SECTION 2: MATTE BLACK EXPLODED STACK */}
      <ExplodedStackSection />

      {/* SECTION 3: 3-CARD DEADLINE SCENARIOS + COMPATIBILITY STRIP */}
      <ScenariosBentoSection />

      {/* SECTION 4: STICKY SCROLL-PINNED WALKTHROUGH */}
      <InteractiveWorkflow />

      {/* SECTION 5: HIGH-CONTRAST STATEMENT BAND */}
      <PrivacyStatementBand />

      {/* SECTION 6: INTERACTIVE FAQ */}
      <FaqSection />

      {/* SECTION 7: TECHNICAL BLUEPRINT SPECS + CLOSING FOOTER */}
      <div id="specs">
        <BlueprintSpecsFooter />
      </div>
    </div>
  );
}
