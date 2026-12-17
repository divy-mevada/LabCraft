"use client";

import { useState, type ChangeEvent, type ClipboardEvent } from "react";
import { ClipboardPaste, ImagePlus, Plus, Table2, Trash2 } from "lucide-react";
import { compressImageFile } from "@/lib/image/compressImage";
import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import type { OutputImage, SupportedLanguage } from "@/types/lab";
import type { ProjectModule, ProjectSections, ProjectTable } from "@/types/project";

interface ProjectSectionEditorProps {
  sections: ProjectSections;
  onUpdateSections: (patch: Partial<ProjectSections>) => void;
  onAddModule: () => void;
  onUpdateModule: (id: string, patch: Partial<ProjectModule>) => void;
  onRemoveModule: (id: string) => void;
  onAddTable: () => void;
  onUpdateTable: (id: string, patch: Partial<ProjectTable>) => void;
  onRemoveTable: (id: string) => void;
  onAddScreenshot: (image: OutputImage) => void;
  onUpdateScreenshotCaption: (id: string, caption: string) => void;
  onRemoveScreenshot: (id: string) => void;
  onNotice: (message: string) => void;
}

const LANGUAGES = Object.keys(LANGUAGE_LABELS) as SupportedLanguage[];

export function ProjectSectionEditor({
  sections,
  onUpdateSections,
  onAddModule,
  onUpdateModule,
  onRemoveModule,
  onAddTable,
  onUpdateTable,
  onRemoveTable,
  onAddScreenshot,
  onUpdateScreenshotCaption,
  onRemoveScreenshot,
  onNotice,
}: ProjectSectionEditorProps) {
  const [isCompressing, setIsCompressing] = useState(false);

  const flowSteps = sections.architectureFlow ?? [];
  const tables = sections.tables ?? [];

  const handleImageFiles = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    if (imgs.length === 0) return;

    setIsCompressing(true);
    try {
      for (const file of imgs) {
        const compressed = await compressImageFile(file, file.name || "figure.jpg");
        onAddScreenshot(compressed);
      }
      onNotice(`Attached ${imgs.length} compressed screenshot(s).`);
    } catch {
      onNotice("Could not process screenshot.");
    } finally {
      setIsCompressing(false);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const pasted: File[] = [];
    for (const item of Array.from(e.clipboardData.items)) {
      if (item.type.startsWith("image/")) {
        const f = item.getAsFile();
        if (f) pasted.push(f);
      }
    }
    if (pasted.length > 0) {
      e.preventDefault();
      void handleImageFiles(pasted);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) void handleImageFiles(Array.from(e.target.files));
    e.target.value = "";
  };

  return (
    <section className="space-y-4 border border-[#DFDDD4] bg-white p-5 dark:border-[#2B332B] dark:bg-[#151915]">
      <div className="border-b border-[#DFDDD4] pb-3.5 dark:border-[#2B332B]">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156] dark:text-[#A2ACA0]">
          Step 2 · Report Sections
        </p>
        <h3 className="mt-0.5 text-base font-medium text-[#161815] dark:text-[#F1EFE8]">
          Review &amp; Refine Academic Content, Diagrams &amp; Tables
        </h3>
      </div>

      {/* Abstract */}
      <label className="block">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">1. Abstract</span>
        <textarea
          rows={4}
          value={sections.abstract}
          onChange={(e) => onUpdateSections({ abstract: e.target.value })}
          placeholder="Concise summary of project objectives, methodology, and outcome..."
          className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
        />
      </label>

      {/* Introduction */}
      <label className="block">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
          2. Introduction &amp; Background
        </span>
        <textarea
          rows={4}
          value={sections.introduction ?? ""}
          onChange={(e) => onUpdateSections({ introduction: e.target.value })}
          placeholder="Domain background, motivation, and project scope..."
          className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
        />
      </label>

      {/* Problem Statement */}
      <label className="block">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
          3. Problem Statement
        </span>
        <textarea
          rows={3}
          value={sections.problemStatement}
          onChange={(e) => onUpdateSections({ problemStatement: e.target.value })}
          placeholder="What real-world or engineering problem does this solve?"
          className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
        />
      </label>

      {/* Objectives */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">4. Objectives</span>
          <button
            type="button"
            onClick={() =>
              onUpdateSections({ objectives: [...sections.objectives, ""] })
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#495E40] hover:text-[#273621] dark:text-[#A9C496] dark:hover:text-[#C7D9B7] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Objective
          </button>
        </div>

        {sections.objectives.map((obj, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={obj}
              onChange={(e) => {
                const updated = [...sections.objectives];
                updated[idx] = e.target.value;
                onUpdateSections({ objectives: updated });
              }}
              placeholder={`Objective ${idx + 1}`}
              className="w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-1.5 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
            <button
              type="button"
              onClick={() =>
                onUpdateSections({
                  objectives: sections.objectives.filter((_, i) => i !== idx),
                })
              }
              aria-label="Remove objective"
              className="border border-[#DFDDD4] px-2 text-[#5A6156] hover:text-[#991B1B] dark:border-[#2B332B] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* System Architecture + Diagram Stages */}
      <div className="space-y-3 border-t border-[#DFDDD4] pt-4 dark:border-[#2B332B]">
        <label className="block">
          <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
            5. System Architecture &amp; Data Flow
          </span>
          <textarea
            rows={4}
            value={sections.systemArchitecture}
            onChange={(e) =>
              onUpdateSections({ systemArchitecture: e.target.value })
            }
            placeholder="Describe components, data flow, and architectural choices..."
            className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
          />
        </label>

        {/* Architecture Flow Diagram Nodes */}
        <div className="border border-[#DFDDD4] bg-[#FAF9F6] p-3.5 dark:border-[#2B332B] dark:bg-[#1C211C]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#161815] dark:text-[#F1EFE8]">
              Architecture Block Diagram Stages ({flowSteps.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateSections({
                  architectureFlow: [
                    ...flowSteps,
                    {
                      id: `af-${crypto.randomUUID()}`,
                      label: `Stage ${flowSteps.length + 1}`,
                      detail: "",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#495E40] hover:text-[#273621] dark:text-[#A9C496] dark:hover:text-[#C7D9B7] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Add Stage
            </button>
          </div>

          {flowSteps.length > 0 ? (
            <div className="mt-2.5 space-y-2">
              {flowSteps.map((step, idx) => (
                <div key={step.id} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={step.label}
                    onChange={(e) => {
                      const next = [...flowSteps];
                      next[idx] = { ...step, label: e.target.value };
                      onUpdateSections({ architectureFlow: next });
                    }}
                    placeholder="Stage name"
                    className="col-span-5 border border-[#DFDDD4] bg-white px-2.5 py-1 text-xs font-medium text-[#161815] outline-none focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C]"
                  />
                  <input
                    type="text"
                    value={step.detail ?? ""}
                    onChange={(e) => {
                      const next = [...flowSteps];
                      next[idx] = { ...step, detail: e.target.value };
                      onUpdateSections({ architectureFlow: next });
                    }}
                    placeholder="Short role (optional)"
                    className="col-span-6 border border-[#DFDDD4] bg-white px-2.5 py-1 text-xs text-[#161815] outline-none focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSections({
                        architectureFlow: flowSteps.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove stage"
                    className="col-span-1 flex items-center justify-center border border-[#DFDDD4] bg-white text-[#5A6156] hover:text-[#991B1B] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">
              Auto-populated by AI or add stages manually to embed Figure 1 diagram in PDF &amp; Word.
            </p>
          )}
        </div>

        <label className="block">
          <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
            Technologies Used{" "}
            <span className="font-normal text-[#848A80] dark:text-[#6E786A]">(comma-separated)</span>
          </span>
          <input
            type="text"
            value={sections.techStack.join(", ")}
            onChange={(e) =>
              onUpdateSections({
                techStack: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            placeholder="Next.js, TypeScript, Tailwind CSS, Gemini API"
            className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
          />
        </label>
      </div>

      {/* Academic Tables Editor */}
      <div className="space-y-3 border-t border-[#DFDDD4] pt-4 dark:border-[#2B332B]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
            <Table2 className="h-3.5 w-3.5" />
            6. Specification &amp; Result Tables ({tables.length})
          </span>
          <button
            type="button"
            onClick={onAddTable}
            className="inline-flex items-center gap-1 border border-[#DFDDD4] bg-[#F3F2EC] px-2.5 py-1 text-[11px] font-medium text-[#161815] hover:bg-[#EAE8E0] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:hover:bg-[#232922] cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            Add Table
          </button>
        </div>

        {tables.map((tbl, tIdx) => (
          <div
            key={tbl.id}
            className="space-y-2.5 border border-[#DFDDD4] bg-[#FAF9F6] p-3.5 dark:border-[#2B332B] dark:bg-[#1C211C]"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={tbl.title}
                onChange={(e) =>
                  onUpdateTable(tbl.id, { title: e.target.value })
                }
                placeholder={`Table ${tIdx + 1} Title`}
                className="w-full border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#161815] outline-none focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C]"
              />
              <button
                type="button"
                onClick={() => onRemoveTable(tbl.id)}
                aria-label="Remove table"
                className="border border-[#DFDDD4] bg-white p-1.5 text-[#5A6156] hover:text-[#991B1B] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[11px]">
                <thead>
                  <tr>
                    {tbl.headers.map((h, hIdx) => (
                      <th key={hIdx} className="border border-[#DFDDD4] bg-[#EAE8E0] p-1 dark:border-[#2B332B] dark:bg-[#232A22]">
                        <input
                          type="text"
                          value={h}
                          onChange={(e) => {
                            const nextHeaders = [...tbl.headers];
                            nextHeaders[hIdx] = e.target.value;
                            onUpdateTable(tbl.id, { headers: nextHeaders });
                          }}
                          className="w-full bg-transparent px-1 py-0.5 font-semibold text-[#161815] outline-none dark:text-[#F1EFE8]"
                        />
                      </th>
                    ))}
                    <th className="w-7 border border-[#DFDDD4] bg-[#EAE8E0] dark:border-[#2B332B] dark:bg-[#232A22]" />
                  </tr>
                </thead>
                <tbody>
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {tbl.headers.map((_, cIdx) => (
                        <td key={cIdx} className="border border-[#DFDDD4] bg-white p-1 dark:border-[#2B332B] dark:bg-[#151915]">
                          <input
                            type="text"
                            value={row[cIdx] ?? ""}
                            onChange={(e) => {
                              const nextRows = tbl.rows.map((r, idx) => {
                                if (idx !== rIdx) return r;
                                const copy = [...r];
                                copy[cIdx] = e.target.value;
                                return copy;
                              });
                              onUpdateTable(tbl.id, { rows: nextRows });
                            }}
                            className="w-full bg-transparent px-1 py-0.5 text-[#161815] outline-none dark:text-[#F1EFE8]"
                          />
                        </td>
                      ))}
                      <td className="border border-[#DFDDD4] bg-white text-center dark:border-[#2B332B] dark:bg-[#151915]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTable(tbl.id, {
                              rows: tbl.rows.filter((_, idx) => idx !== rIdx),
                            })
                          }
                          aria-label="Remove row"
                          className="p-1 text-[#5A6156] hover:text-[#991B1B] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateTable(tbl.id, {
                  rows: [...tbl.rows, tbl.headers.map(() => "")],
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#495E40] hover:text-[#273621] dark:text-[#A9C496] dark:hover:text-[#C7D9B7] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Add Row
            </button>
          </div>
        ))}
      </div>

      {/* Modules */}
      <div className="space-y-3 border-t border-[#DFDDD4] pt-4 dark:border-[#2B332B]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
            7. Key Modules &amp; Implementation ({sections.modules.length})
          </span>
          <button
            type="button"
            onClick={onAddModule}
            className="inline-flex items-center gap-1 bg-[#0B0C0B] px-2.5 py-1 text-[11px] font-medium text-white dark:bg-[#E7ECE1] dark:text-[#0B0C0B] cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            Add Module
          </button>
        </div>

        {sections.modules.map((mod, idx) => (
          <div
            key={mod.id}
            className="space-y-2.5 border border-[#DFDDD4] bg-[#FAF9F6] p-3.5 dark:border-[#2B332B] dark:bg-[#1C211C]"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={mod.title}
                onChange={(e) =>
                  onUpdateModule(mod.id, { title: e.target.value })
                }
                placeholder={`Module ${idx + 1} Title`}
                className="w-full border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-sm font-medium text-[#161815] outline-none focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C]"
              />
              <button
                type="button"
                onClick={() => onRemoveModule(mod.id)}
                aria-label="Remove module"
                className="border border-[#DFDDD4] bg-white p-1.5 text-[#5A6156] hover:text-[#991B1B] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#A2ACA0] dark:hover:text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <textarea
              rows={3}
              value={mod.description}
              onChange={(e) =>
                onUpdateModule(mod.id, { description: e.target.value })
              }
              placeholder="Module responsibilities and implementation notes..."
              className="w-full border border-[#DFDDD4] bg-white px-2.5 py-1.5 text-xs text-[#161815] outline-none focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C]"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">
                Optional Code Snippet
              </span>
              <select
                value={mod.language ?? "plaintext"}
                onChange={(e) =>
                  onUpdateModule(mod.id, {
                    language: e.target.value as SupportedLanguage,
                  })
                }
                className="border border-[#DFDDD4] bg-white px-2 py-1 text-[11px] text-[#161815] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={4}
              spellCheck={false}
              value={mod.codeSnippet ?? ""}
              onChange={(e) =>
                onUpdateModule(mod.id, { codeSnippet: e.target.value })
              }
              placeholder="Optional key function or snippet..."
              className="w-full border border-[#DFDDD4] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#161815] outline-none focus:border-[#495E40] dark:border-[#2B332B] dark:bg-[#101310] dark:text-[#E7ECE1] dark:focus:border-[#8FB37C]"
            />
          </div>
        ))}
      </div>

      {/* Results + Screenshots */}
      <label className="block border-t border-[#DFDDD4] pt-4 dark:border-[#2B332B]">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
          8. Results &amp; Discussion
        </span>
        <textarea
          rows={3}
          value={sections.resultsAndDiscussion}
          onChange={(e) =>
            onUpdateSections({ resultsAndDiscussion: e.target.value })
          }
          placeholder="Observed results, evaluation, or system screenshots summary..."
          className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
        />
      </label>

      <div
        tabIndex={0}
        onPaste={handlePaste}
        className="border border-dashed border-[#C7C4B8] bg-[#FAF9F6] p-4 outline-none focus:border-[#0B0C0B] dark:border-[#2B332B] dark:bg-[#1C211C] dark:focus:border-[#8FB37C]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ClipboardPaste className="h-4 w-4 text-[#273621] dark:text-[#A9C496]" />
            <span className="text-xs font-medium text-[#161815] dark:text-[#F1EFE8]">
              {isCompressing
                ? "Compressing..."
                : "Click & press Ctrl+V to attach project screenshots"}
            </span>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#DFDDD4] bg-white px-3 py-1.5 text-xs font-medium text-[#161815] dark:border-[#2B332B] dark:bg-[#151915] dark:text-[#F1EFE8]">
            <ImagePlus className="h-3.5 w-3.5" />
            Add Screenshot
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {sections.screenshots.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sections.screenshots.map((img, idx) => (
              <div key={img.id} className="border border-[#DFDDD4] bg-white p-2 dark:border-[#2B332B] dark:bg-[#151915]">
                <div className="relative flex aspect-video items-center justify-center bg-[#F3F2EC] dark:bg-[#101310]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.dataUrl}
                    alt={img.caption || `Project Figure ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveScreenshot(img.id)}
                    aria-label="Remove screenshot"
                    className="absolute right-1.5 top-1.5 bg-[#0B0C0B]/85 p-1 text-white hover:bg-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <input
                  type="text"
                  value={img.caption ?? ""}
                  onChange={(e) =>
                    onUpdateScreenshotCaption(img.id, e.target.value)
                  }
                  placeholder={`Figure ${idx + 1} caption`}
                  className="mt-2 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2 py-1 text-[11px] text-[#161815] outline-none dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8]"
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Conclusion & References */}
      <label className="block">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
          9. Conclusion &amp; Future Scope
        </span>
        <textarea
          rows={3}
          value={sections.conclusionAndFutureScope}
          onChange={(e) =>
            onUpdateSections({ conclusionAndFutureScope: e.target.value })
          }
          placeholder="Final takeaway and future improvements..."
          className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
        />
      </label>

      <label className="block">
        <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
          10. References{" "}
          <span className="font-normal text-[#848A80] dark:text-[#6E786A]">(one per line)</span>
        </span>
        <textarea
          rows={3}
          value={sections.references.join("\n")}
          onChange={(e) =>
            onUpdateSections({
              references: e.target.value
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
          placeholder="IEEE / Official docs / Research citations..."
          className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
        />
      </label>
    </section>
  );
}
