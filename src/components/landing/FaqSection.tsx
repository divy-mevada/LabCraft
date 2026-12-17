"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { motion } from "motion/react";

const FAQS = [
  {
    q: "Does LabCraft work with my university's exact cover format?",
    a: "Yes. You can customize the Institute, Department, University Name, City line, Course Code, Submission Type, and upload your own university crest or seal. The double-line border and serif hierarchy adjust automatically in both PDF and Word exports.",
  },
  {
    q: "Can I edit the generated document afterwards in Microsoft Word?",
    a: "Yes. Every project and lab manual exports to both a print-ready PDF and a native OOXML Word (.docx) file with real editable tables, shaded syntax-colored Consolas code blocks, embedded figures, and running headers.",
  },
  {
    q: "Is my source code or screenshot uploaded to a server?",
    a: "Lab Practical mode runs 100% inside your browser—files are parsed locally and saved in your device's IndexedDB. Nothing leaves your browser unless you explicitly click AI synthesis in Project Report mode.",
  },
  {
    q: "How does GitHub Repository & AI Chat ingestion work?",
    a: "Paste any public GitHub repository URL or copy-paste a conversation from an AI assistant. LabCraft extracts the README, folder structure, and key code modules, then structures Abstract, Objectives, Architecture Diagram, Evaluation Tables, and Implementation sections.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#111310] px-6 py-20 text-white sm:px-10">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C7D9B7]">
            COMMON QUESTIONS
          </p>
          <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-white">
            Built for print accuracy and speed.
          </h2>
        </div>

        <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-8">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-[#C7D9B7] cursor-pointer"
                >
                  <span className="text-sm font-medium sm:text-base">{item.q}</span>
                  {isOpen ? (
                    <Minus className="h-4 w-4 shrink-0 text-[#C7D9B7]" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0 text-white/60" />
                  )}
                </button>
                {isOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pb-5 pr-8 text-sm leading-relaxed text-white/75"
                  >
                    {item.a}
                  </motion.div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
