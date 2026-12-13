"use client";

import { useMemo } from "react";
import { renderArchitectureDiagramDataUrl } from "@/lib/image/renderArchitectureDiagram";
import { DEFAULT_PROJECT_TEMPLATE_OPTIONS, type ProjectReport } from "@/types/project";

interface ProjectReportPreviewProps {
  report: ProjectReport;
}

/**
 * Live A4 preview of the synthesized Nirma Project / Case Study Report body.
 */
export function ProjectReportPreview({ report }: ProjectReportPreviewProps) {
  const { cover, sections } = report;
  const options = report.templateOptions ?? DEFAULT_PROJECT_TEMPLATE_OPTIONS;
  const primaryStudent = cover.students[0];
  const flowSteps = sections.architectureFlow ?? [];
  const tables = sections.tables ?? [];

  const diagram = useMemo(() => {
    if (!options.showArchitectureDiagram || flowSteps.length === 0) return null;
    return renderArchitectureDiagramDataUrl(flowSteps);
  }, [options.showArchitectureDiagram, flowSteps]);

  const hasAnyContent =
    sections.abstract.trim() ||
    sections.introduction?.trim() ||
    sections.problemStatement.trim() ||
    sections.systemArchitecture.trim() ||
    sections.modules.length > 0;

  return (
    <div
      className="min-h-[707px] bg-white px-8 py-7 text-[#111111] shadow-[0_24px_60px_-20px_rgba(11,12,11,0.32)] sm:px-10 sm:py-8"
      style={{
        fontFamily: 'var(--font-serif-academic), "Times New Roman", Times, serif',
      }}
    >
      {/* Running Header */}
      <div className="flex items-center justify-between border-b border-[#D4D4D4] pb-1.5 font-sans text-[10px] text-[#525252]">
        <span>
          {cover.courseCode.trim()
            ? `${cover.courseCode.trim().toUpperCase()} · `
            : ""}
          {cover.reportTitle.trim() || cover.subjectName.trim() || "Project Report"}
        </span>
        <span className="font-mono">
          {primaryStudent?.rollNumber?.trim().toUpperCase() || ""}
        </span>
      </div>

      {!hasAnyContent ? (
        <div className="flex h-[540px] flex-col items-center justify-center text-center font-sans text-xs text-[#737373]">
          <p className="font-medium text-[#161815]">Report sections are empty.</p>
          <p className="mt-1 max-w-xs">
            Fetch a GitHub repo, paste your AI chat transcript, or click{" "}
            <strong>Load Sample</strong> to preview the full formatted report.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4 text-[11.5px] leading-relaxed">
          {sections.abstract.trim() ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                1. Abstract
              </h4>
              <p className="mt-2 whitespace-pre-line text-justify">
                {sections.abstract.trim()}
              </p>
            </div>
          ) : null}

          {sections.introduction?.trim() ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                2. Introduction &amp; Background
              </h4>
              <p className="mt-2 whitespace-pre-line text-justify">
                {sections.introduction.trim()}
              </p>
            </div>
          ) : null}

          {sections.problemStatement.trim() ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                3. Problem Statement
              </h4>
              <p className="mt-2 whitespace-pre-line text-justify">
                {sections.problemStatement.trim()}
              </p>
            </div>
          ) : null}

          {sections.objectives.filter((o) => o.trim()).length > 0 ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                4. Objectives
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {sections.objectives
                  .filter((o) => o.trim())
                  .map((obj, idx) => (
                    <li key={idx}>{obj.trim()}</li>
                  ))}
              </ul>
            </div>
          ) : null}

          {sections.systemArchitecture.trim() ||
          sections.techStack.length > 0 ||
          diagram ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                5. System Architecture &amp; Tech Stack
              </h4>
              {sections.systemArchitecture.trim() ? (
                <p className="mt-2 whitespace-pre-line text-justify">
                  {sections.systemArchitecture.trim()}
                </p>
              ) : null}
              {diagram ? (
                <figure className="mt-3 border border-[#E5E5E5] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={diagram.dataUrl}
                    alt="System Architecture Flow Diagram"
                    className="mx-auto w-full object-contain"
                  />
                  <figcaption className="mt-1.5 text-center font-sans text-[10px] text-[#525252]">
                    Figure 1: System Architecture &amp; Processing Pipeline
                  </figcaption>
                </figure>
              ) : null}
              {sections.techStack.length > 0 ? (
                <p className="mt-2 text-[11px]">
                  <span className="font-bold">Technologies: </span>
                  {sections.techStack.join(" · ")}
                </p>
              ) : null}
            </div>
          ) : null}

          {tables.length > 0 ? (
            <div className="space-y-3">
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                6. Technical Specifications &amp; Evaluation Tables
              </h4>
              {tables.map((tbl, tIdx) => (
                <div key={tbl.id} className="space-y-1">
                  <p className="text-[11px] font-bold">
                    {tbl.title || `Table ${tIdx + 1}`}
                  </p>
                  <table className="w-full border-collapse text-[10px]">
                    <thead>
                      <tr className="bg-[#F3F2EC]">
                        {tbl.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="border border-[#999999] px-2 py-1 text-left font-bold"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {tbl.headers.map((_, cIdx) => (
                            <td
                              key={cIdx}
                              className="border border-[#CCCCCC] px-2 py-1 align-top"
                            >
                              {row[cIdx] || "—"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          ) : null}

          {sections.modules.length > 0 ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                7. Key Modules &amp; Implementation
              </h4>
              <div className="mt-2 space-y-3">
                {sections.modules.map((mod, idx) => (
                  <div key={mod.id}>
                    <p className="font-bold">
                      7.{idx + 1} {mod.title}
                    </p>
                    {mod.description.trim() ? (
                      <p className="mt-0.5 whitespace-pre-line text-justify">
                        {mod.description.trim()}
                      </p>
                    ) : null}
                    {mod.codeSnippet?.trim() ? (
                      <pre className="mt-1.5 overflow-x-auto border border-[#E2E2E2] bg-[#FAF9F7] p-2.5 font-mono text-[9.5px] leading-snug">
                        {mod.codeSnippet.trim()}
                      </pre>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {sections.resultsAndDiscussion.trim() || sections.screenshots.length > 0 ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                8. Results &amp; Discussion
              </h4>
              {sections.resultsAndDiscussion.trim() ? (
                <p className="mt-2 whitespace-pre-line text-justify">
                  {sections.resultsAndDiscussion.trim()}
                </p>
              ) : null}
              {sections.screenshots.map((img, idx) => (
                <figure key={img.id} className="mt-2.5 border border-[#E5E5E5] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.dataUrl}
                    alt={img.caption || `Figure ${idx + 2}`}
                    className="mx-auto max-h-48 w-auto object-contain"
                  />
                  {img.caption?.trim() ? (
                    <figcaption className="mt-1 text-center font-sans text-[10px] text-[#525252]">
                      {img.caption.trim()}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : null}

          {sections.conclusionAndFutureScope.trim() ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                9. Conclusion &amp; Future Scope
              </h4>
              <p className="mt-2 whitespace-pre-line text-justify">
                {sections.conclusionAndFutureScope.trim()}
              </p>
            </div>
          ) : null}

          {sections.references.filter((r) => r.trim()).length > 0 ? (
            <div>
              <h4 className="border-b border-[#D4D4D4] pb-1 text-[13px] font-bold uppercase tracking-wide">
                10. References
              </h4>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[10.5px]">
                {sections.references
                  .filter((r) => r.trim())
                  .map((ref, idx) => (
                    <li key={idx}>{ref.trim()}</li>
                  ))}
              </ol>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
