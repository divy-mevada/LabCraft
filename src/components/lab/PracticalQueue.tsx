"use client";

import { ArrowDown, ArrowUp, Copy, FileCode2, Plus, Trash2 } from "lucide-react";
import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import type { PracticalItem } from "@/types/lab";

interface PracticalQueueProps {
  practicals: PracticalItem[];
  activePracticalId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
}

export function PracticalQueue({
  practicals,
  activePracticalId,
  onSelect,
  onAdd,
  onDuplicate,
  onDelete,
  onMove,
}: PracticalQueueProps) {
  return (
    <section className="border border-[#DFDDD4] bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156]">
            Practicals ({practicals.length})
          </p>
          <h3 className="mt-0.5 text-base font-medium">Experiments Queue</h3>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 bg-[#0B0C0B] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#232722] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Practical
        </button>
      </div>

      {practicals.length === 0 ? (
        <div className="mt-4 border border-dashed border-[#DFDDD4] bg-[#FAF9F5] p-6 text-center text-xs text-[#5A6156]">
          No practicals yet. Drop code files above or click <strong>Add Practical</strong>.
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {practicals.map((prac, index) => {
            const isActive = prac.id === activePracticalId;
            const hasCode = Boolean(prac.code.trim());
            const hasOutput =
              Boolean(prac.outputText?.trim()) || prac.outputImages.length > 0;

            return (
              <div
                key={prac.id}
                onClick={() => onSelect(prac.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(prac.id);
                  }
                }}
                className={`flex cursor-pointer items-center justify-between gap-2 border px-3.5 py-2.5 transition ${
                  isActive
                    ? "border-[#0B0C0B] bg-[#F3F2EC]"
                    : "border-[#DFDDD4] bg-white hover:bg-[#FAF9F5]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#5A6156]">
                      #{prac.order}
                    </span>
                    <p className="truncate text-sm font-medium text-[#161815]">
                      {prac.title.trim() || `Practical ${prac.order}`}
                    </p>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-mono text-[#273621]">
                      <FileCode2 className="h-3 w-3" />
                      {LANGUAGE_LABELS[prac.language]}
                    </span>
                    <span className="text-[#C7C4B8]">·</span>
                    <span
                      className={
                        hasCode ? "text-[#495E40]" : "text-[#9A5B25]"
                      }
                    >
                      {hasCode ? "Code ready" : "No code"}
                    </span>
                    <span className="text-[#C7C4B8]">·</span>
                    <span
                      className={
                        hasOutput ? "text-[#495E40]" : "text-[#848A80]"
                      }
                    >
                      {hasOutput
                        ? prac.outputImages.length > 0
                          ? `${prac.outputImages.length} img`
                          : "Output text"
                        : "No output"}
                    </span>
                  </div>
                </div>

                {/* Queue Action Buttons */}
                <div
                  className="flex shrink-0 items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onMove(prac.id, "up")}
                    disabled={index === 0}
                    title="Move up"
                    aria-label="Move practical up"
                    className="p-1 text-[#5A6156] transition hover:bg-white hover:text-[#161815] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(prac.id, "down")}
                    disabled={index === practicals.length - 1}
                    title="Move down"
                    aria-label="Move practical down"
                    className="p-1 text-[#5A6156] transition hover:bg-white hover:text-[#161815] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(prac.id)}
                    title="Duplicate"
                    aria-label="Duplicate practical"
                    className="p-1 text-[#5A6156] transition hover:bg-white hover:text-[#161815] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(prac.id)}
                    title="Delete"
                    aria-label="Delete practical"
                    className="p-1 text-[#5A6156] transition hover:bg-white hover:text-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
