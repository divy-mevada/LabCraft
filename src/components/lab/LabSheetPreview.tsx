"use client";

import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import type { NirmaCoverMetadata } from "@/types/cover";
import type { LabTemplateOptions, PracticalItem } from "@/types/lab";

interface LabSheetPreviewProps {
  practical: PracticalItem;
  cover: NirmaCoverMetadata;
  options: LabTemplateOptions;
}

/**
 * Live A4 preview of a single Practical page matching academic Nirma print styling.
 */
export function LabSheetPreview({
  practical,
  cover,
  options,
}: LabSheetPreviewProps) {
  const codeLines = practical.code ? practical.code.split(/\r?\n/) : [];
  const primaryStudent = cover.students[0];

  return (
    <div
      className="flex min-h-[707px] flex-col justify-between bg-white px-8 py-7 text-[#111111] shadow-[0_24px_60px_-20px_rgba(11,12,11,0.32)] sm:px-10 sm:py-8"
      style={{
        fontFamily: 'var(--font-serif-academic), "Times New Roman", Times, serif',
      }}
    >
      <div>
        {/* Running Header */}
        <div className="flex items-center justify-between border-b border-[#D4D4D4] pb-1.5 font-sans text-[10px] text-[#525252]">
          <span>
            {cover.courseCode.trim()
              ? `${cover.courseCode.trim().toUpperCase()} · `
              : ""}
            {cover.subjectName.trim() || "Lab Practical File"}
          </span>
          <span className="font-mono">
            {primaryStudent?.rollNumber?.trim().toUpperCase() || ""}
          </span>
        </div>

        {/* Practical Heading */}
        <div className="mt-4 flex items-baseline justify-between gap-3 border-b border-[#111111] pb-2">
          <h3 className="text-[16px] font-bold">
            Practical {practical.order}: {practical.title.trim() || "Untitled"}
          </h3>
          {practical.date ? (
            <span className="shrink-0 font-sans text-[10px] text-[#525252]">
              Date: {practical.date}
            </span>
          ) : null}
        </div>

        {/* Aim */}
        <div className="mt-3.5 text-[12.5px] leading-relaxed">
          <span className="font-bold">Aim: </span>
          <span>
            {practical.aim.trim() || (
              <span className="italic text-[#737373]">
                Enter the aim of this experiment...
              </span>
            )}
          </span>
        </div>

        {/* Optional Input Notes */}
        {options.showInputSection && practical.inputNotes?.trim() ? (
          <div className="mt-2.5 text-[12px] leading-relaxed">
            <span className="font-bold">Input: </span>
            <span>{practical.inputNotes.trim()}</span>
          </div>
        ) : null}

        {/* Program Code */}
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between">
            <p className="text-[12.5px] font-bold">Program Code:</p>
            <span className="font-mono text-[9.5px] uppercase text-[#525252]">
              {LANGUAGE_LABELS[practical.language]}
            </span>
          </div>

          <div className="border border-[#E2E2E2] bg-[#FAF9F7] px-3 py-2.5 font-mono text-[10px] leading-[1.48] text-[#161815]">
            {codeLines.length > 0 ? (
              <div className="space-y-0.5 overflow-x-auto">
                {codeLines.map((line, idx) => (
                  <div key={idx} className="flex whitespace-pre-wrap break-all">
                    {options.showLineNumbers ? (
                      <span className="mr-3 inline-block w-5 shrink-0 select-none text-right text-[#9CA3AF]">
                        {idx + 1}
                      </span>
                    ) : null}
                    <span>{line || " "}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="italic text-[#848A80]">
                // Paste or upload code to preview formatted lines here
              </p>
            )}
          </div>
        </div>

        {/* Output Text & Screenshots */}
        {practical.outputText?.trim() || practical.outputImages.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            <p className="text-[12.5px] font-bold">Output:</p>

            {practical.outputText?.trim() ? (
              <pre className="whitespace-pre-wrap break-words border border-[#E2E2E2] bg-[#F5F5F5] px-3 py-2 font-mono text-[10px] leading-[1.45] text-[#161815]">
                {practical.outputText.trim()}
              </pre>
            ) : null}

            {practical.outputImages.map((img, idx) => (
              <figure key={img.id} className="border border-[#E5E5E5] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.dataUrl}
                  alt={img.caption || `Output ${idx + 1}`}
                  className="mx-auto max-h-56 w-auto object-contain"
                />
                {img.caption?.trim() ? (
                  <figcaption className="mt-1.5 text-center font-sans text-[10px] text-[#525252]">
                    {img.caption.trim()}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        ) : null}
      </div>

      {/* Running Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-[#E5E5E5] pt-1.5 font-sans text-[9.5px] text-[#6B7280]">
        <span>{cover.instituteName} · {cover.universityName}</span>
        <span>Practical {practical.order}</span>
      </div>
    </div>
  );
}
