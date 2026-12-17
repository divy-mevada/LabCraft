"use client";

import type { ChangeEvent, KeyboardEvent } from "react";
import { Upload, Wand2 } from "lucide-react";
import { OutputUploader } from "@/components/lab/OutputUploader";
import {
  detectLanguageFromFilename,
  extractAimFromCode,
  LANGUAGE_LABELS,
  normalizeCodeIndentation,
} from "@/lib/parser/codeParser";
import type { OutputImage, PracticalItem, SupportedLanguage } from "@/types/lab";

interface PracticalEditorProps {
  practical: PracticalItem;
  showInputSection: boolean;
  onUpdate: (patch: Partial<PracticalItem>) => void;
  onFixIndentation: () => void;
  onAddOutputImage: (image: OutputImage) => void;
  onUpdateOutputImageCaption: (imageId: string, caption: string) => void;
  onRemoveOutputImage: (imageId: string) => void;
  onNotice: (message: string) => void;
}

const LANGUAGES = Object.keys(LANGUAGE_LABELS) as SupportedLanguage[];

export function PracticalEditor({
  practical,
  showInputSection,
  onUpdate,
  onFixIndentation,
  onAddOutputImage,
  onUpdateOutputImageCaption,
  onRemoveOutputImage,
  onNotice,
}: PracticalEditorProps) {
  const lineCount = practical.code ? practical.code.split(/\r?\n/).length : 0;

  const handleCodeTabKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const target = e.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const nextValue =
      practical.code.slice(0, start) + "    " + practical.code.slice(end);
    onUpdate({ code: nextValue });

    requestAnimationFrame(() => {
      target.selectionStart = target.selectionEnd = start + 4;
    });
  };

  const handleSingleFileLoad = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const aim = practical.aim.trim() || extractAimFromCode(raw);
    onUpdate({
      language: detectLanguageFromFilename(file.name),
      code: normalizeCodeIndentation(raw),
      aim,
    });
    onNotice(`Loaded ${file.name} into Practical #${practical.order}.`);
    e.target.value = "";
  };

  return (
    <section className="border border-[#DFDDD4] bg-white p-5 dark:border-[#2B332B] dark:bg-[#151915]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFDDD4] pb-3.5 dark:border-[#2B332B]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156] dark:text-[#A2ACA0]">
            Editing Practical #{practical.order}
          </p>
          <h3 className="mt-0.5 text-base font-medium text-[#161815] dark:text-[#F1EFE8]">
            {practical.title.trim() || `Practical ${practical.order}`}
          </h3>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#DFDDD4] bg-[#F3F2EC] px-3 py-1.5 text-xs font-medium text-[#161815] transition hover:bg-[#EAE8E0] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:hover:bg-[#232922]">
          <Upload className="h-3.5 w-3.5" />
          Load File
          <input
            type="file"
            accept=".c,.h,.cpp,.cc,.cxx,.hpp,.py,.java,.sql,.js,.jsx,.ts,.tsx,.txt"
            onChange={handleSingleFileLoad}
            className="hidden"
          />
        </label>
      </div>

      <div className="mt-4 space-y-4">
        {/* Title, Language, Optional Date */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <label className="block sm:col-span-6">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Practical Title
            </span>
            <input
              type="text"
              value={practical.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="e.g. Binary Search on Sorted Array"
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
          </label>

          <label className="block sm:col-span-3">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Language</span>
            <select
              value={practical.language}
              onChange={(e) =>
                onUpdate({ language: e.target.value as SupportedLanguage })
              }
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2.5 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
          </label>

          <label className="block sm:col-span-3">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Date <span className="font-normal text-[#848A80] dark:text-[#6E786A]">(opt)</span>
            </span>
            <input
              type="date"
              value={practical.date ?? ""}
              onChange={(e) => onUpdate({ date: e.target.value })}
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2.5 py-2 text-xs text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
          </label>
        </div>

        {/* Aim */}
        <label className="block">
          <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Aim</span>
          <textarea
            rows={2}
            value={practical.aim}
            onChange={(e) => onUpdate({ aim: e.target.value })}
            placeholder="To implement and analyze..."
            className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
          />
        </label>

        {/* Optional Input Notes */}
        {showInputSection ? (
          <label className="block">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Input / Test Case Notes
            </span>
            <input
              type="text"
              value={practical.inputNotes ?? ""}
              onChange={(e) => onUpdate({ inputNotes: e.target.value })}
              placeholder="e.g. Array elements: 10 22 35 48 64 90, target = 48"
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
          </label>
        ) : null}

        {/* Source Code */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Source Code{" "}
              <span className="ml-1 font-mono text-[11px] text-[#848A80] dark:text-[#6E786A]">
                ({lineCount} {lineCount === 1 ? "line" : "lines"})
              </span>
            </span>

            <button
              type="button"
              onClick={() => {
                onFixIndentation();
                onNotice("Normalized tabs and indentation.");
              }}
              disabled={!practical.code.trim()}
              className="inline-flex items-center gap-1.5 border border-[#DFDDD4] bg-[#F3F2EC] px-2.5 py-1 text-[11px] font-medium text-[#273621] transition hover:bg-[#EAE8E0] disabled:opacity-40 dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#A9C496] dark:hover:bg-[#232922] cursor-pointer"
            >
              <Wand2 className="h-3 w-3" />
              Fix Indentation
            </button>
          </div>

          <textarea
            rows={11}
            spellCheck={false}
            value={practical.code}
            onChange={(e) => onUpdate({ code: e.target.value })}
            onKeyDown={handleCodeTabKey}
            placeholder="Paste your C, C++, Python, Java, or SQL program here..."
            className="mt-1.5 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-3 font-mono text-xs leading-relaxed text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#101310] dark:text-[#E7ECE1] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C]"
          />
        </div>

        {/* Output Text & Screenshots */}
        <OutputUploader
          outputText={practical.outputText ?? ""}
          outputImages={practical.outputImages}
          onChangeOutputText={(text) => onUpdate({ outputText: text })}
          onAddImage={onAddOutputImage}
          onUpdateImageCaption={onUpdateOutputImageCaption}
          onRemoveImage={onRemoveOutputImage}
          onNotice={onNotice}
        />
      </div>
    </section>
  );
}
