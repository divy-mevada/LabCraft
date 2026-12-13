import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  Packer,
  PageBorderDisplay,
  PageBorderOffsetFrom,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import {
  dataUrlToImageAsset,
  resolveCoverLogoAsset,
} from "@/lib/export/exportHelpers";
import { renderArchitectureDiagramDataUrl } from "@/lib/image/renderArchitectureDiagram";
import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import { tokenizeCodeToLines } from "@/lib/syntax/tokenize";
import { DEFAULT_PROJECT_TEMPLATE_OPTIONS, type ProjectReport } from "@/types/project";

const SERIF_FONT = "Times New Roman";
const MONO_FONT = "Consolas";
const SANS_FONT = "Calibri";

function preserveWordSpaces(text: string): string {
  return text.replace(/ {2,}/g, (match) => "\u00A0".repeat(match.length));
}

function fitDimensions(
  width: number,
  height: number,
  maxWidth = 480,
  maxHeight = 310
): { width: number; height: number } {
  const ratio = Math.min(maxWidth / Math.max(1, width), maxHeight / Math.max(1, height), 1);
  return {
    width: Math.max(40, Math.round(width * ratio)),
    height: Math.max(30, Math.round(height * ratio)),
  };
}

function sectionHeadingParagraph(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 260, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 8, color: "222222" },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        font: SERIF_FONT,
        size: 26,
        bold: true,
      }),
    ],
  });
}

function bodyParagraphs(text: string): Paragraph[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (chunk) =>
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 140, line: 300 },
          children: [
            new TextRun({
              text: chunk,
              font: SERIF_FONT,
              size: 23,
            }),
          ],
        })
    );
}

/**
 * Generates a full Nirma Project / Case Study Report Word (.docx) Blob
 * including double-bordered cover, optional certificate, tables, architecture diagram,
 * syntax-highlighted module snippets, and screenshots.
 */
export async function generateProjectDocxBlob(report: ProjectReport): Promise<Blob> {
  const { cover, sections } = report;
  const options = report.templateOptions ?? DEFAULT_PROJECT_TEMPLATE_OPTIONS;
  const logoAsset = await resolveCoverLogoAsset(cover.logoDataUrl);

  const flowSteps = sections.architectureFlow ?? [];
  const diagram =
    options.showArchitectureDiagram && flowSteps.length > 0
      ? renderArchitectureDiagramDataUrl(flowSteps)
      : null;

  const pageSize =
    options.pageSize === "LETTER"
      ? { width: 12240, height: 15840 }
      : { width: 11906, height: 16838 };

  const filledStudents = cover.students.filter(
    (s) => s.name.trim() || s.rollNumber.trim()
  );
  const primaryRoll = filledStudents[0]?.rollNumber?.trim().toUpperCase() || "";
  const studentDisplay =
    filledStudents
      .map(
        (s) =>
          `${s.name.trim() || "Student"}${
            s.rollNumber.trim() ? ` (${s.rollNumber.trim().toUpperCase()})` : ""
          }`
      )
      .join(", ") || "Student Name (Roll Number)";

  const headerLeft = [
    cover.courseCode.trim().toUpperCase(),
    cover.reportTitle.trim() || cover.subjectName.trim() || "Project Report",
  ]
    .filter(Boolean)
    .join(" · ");

  const docSections = [];

  // SECTION 1: NIRMA DOUBLE-BORDERED COVER PAGE
  if (options.showCoverPage) {
    const coverChildren: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: cover.subjectName.trim() || "Subject Name",
            font: SERIF_FONT,
            size: 36,
            bold: true,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 640 },
        children: [
          new TextRun({
            text: (cover.courseCode.trim() || "COURSE CODE").toUpperCase(),
            font: SERIF_FONT,
            size: 32,
            bold: true,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: cover.reportTitle.trim() ? 220 : 700 },
        children: [
          new TextRun({
            text: cover.submissionType || "PROJECT REPORT",
            font: SERIF_FONT,
            size: 40,
            bold: true,
          }),
        ],
      }),
    ];

    if (cover.reportTitle.trim()) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [new TextRun({ text: "ON", font: SERIF_FONT, size: 24, bold: true })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 720 },
          children: [
            new TextRun({
              text: `“${cover.reportTitle.trim()}”`,
              font: SERIF_FONT,
              size: 36,
            }),
          ],
        })
      );
    }

    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 140 },
        children: [new TextRun({ text: "Submitted By", font: SERIF_FONT, size: 28, bold: true })],
      })
    );

    if (filledStudents.length > 0) {
      filledStudents.forEach((student, idx) => {
        coverChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: idx === filledStudents.length - 1 ? 560 : 80 },
            children: [
              new TextRun({
                text: `${student.name.trim() || "Student Name"}${
                  student.rollNumber.trim()
                    ? ` (${student.rollNumber.trim().toUpperCase()})`
                    : ""
                }`,
                font: SERIF_FONT,
                size: 28,
                bold: true,
              }),
            ],
          })
        );
      });
    } else {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 560 },
          children: [
            new TextRun({
              text: "Student Name (Roll Number)",
              font: SERIF_FONT,
              size: 28,
              bold: true,
            }),
          ],
        })
      );
    }

    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: "Faculty Guide:", font: SERIF_FONT, size: 28, bold: true })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 520 },
        children: [
          new TextRun({
            text: cover.facultyGuide.trim() || "Faculty Name",
            font: SERIF_FONT,
            size: 28,
          }),
        ],
      })
    );

    if (logoAsset) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 160 },
          children: [
            new ImageRun({
              type: logoAsset.type,
              data: logoAsset.bytes,
              transformation: { width: 170, height: 96 },
            }),
          ],
        })
      );
    }

    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [new TextRun({ text: cover.instituteName, font: SERIF_FONT, size: 24 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [new TextRun({ text: cover.universityName, font: SERIF_FONT, size: 24 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 640 },
        children: [new TextRun({ text: cover.locationLine, font: SERIF_FONT, size: 24 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: cover.monthYear.trim() || "December 2026",
            font: SERIF_FONT,
            size: 26,
          }),
        ],
      })
    );

    docSections.push({
      properties: {
        page: {
          size: pageSize,
          margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
          borders: {
            pageBorders: {
              display: PageBorderDisplay.ALL_PAGES,
              offsetFrom: PageBorderOffsetFrom.PAGE,
            },
            pageBorderTop: { style: BorderStyle.DOUBLE, size: 18, space: 24, color: "111111" },
            pageBorderRight: { style: BorderStyle.DOUBLE, size: 18, space: 24, color: "111111" },
            pageBorderBottom: { style: BorderStyle.DOUBLE, size: 18, space: 24, color: "111111" },
            pageBorderLeft: { style: BorderStyle.DOUBLE, size: 18, space: 24, color: "111111" },
          },
        },
      },
      children: coverChildren,
    });
  }

  // SECTION 2: REPORT BODY
  const bodyChildren: (Paragraph | Table)[] = [];

  if (options.showCertificate) {
    bodyChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 360 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: "111111" } },
        children: [
          new TextRun({ text: "CERTIFICATE", font: SERIF_FONT, size: 34, bold: true }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 640, line: 360 },
        children: [
          new TextRun({
            text: `This is to certify that the ${(
              cover.submissionType || "PROJECT REPORT"
            ).toLowerCase()} titled “${
              cover.reportTitle.trim() || cover.subjectName.trim() || "Project Title"
            }” has been satisfactorily carried out and submitted by ${studentDisplay} in partial fulfillment of the requirements for the course ${
              cover.subjectName.trim() || "Subject"
            } (${
              cover.courseCode.trim().toUpperCase() || "COURSE"
            }) at ${cover.instituteName}, ${cover.universityName}, during ${
              cover.monthYear.trim() || "December 2026"
            }.`,
            font: SERIF_FONT,
            size: 24,
          }),
        ],
      }),
      new Paragraph({
        spacing: { before: 640, after: 80 },
        children: [
          new TextRun({
            text: `Faculty Guide: ${cover.facultyGuide.trim() || "________________"}`,
            font: SERIF_FONT,
            size: 23,
            bold: true,
          }),
        ],
      }),
      new Paragraph({ children: [new PageBreak()] })
    );
  }

  if (sections.abstract.trim()) {
    bodyChildren.push(sectionHeadingParagraph("1. Abstract"), ...bodyParagraphs(sections.abstract));
  }

  if (sections.introduction?.trim()) {
    bodyChildren.push(
      sectionHeadingParagraph("2. Introduction & Background"),
      ...bodyParagraphs(sections.introduction)
    );
  }

  if (sections.problemStatement.trim()) {
    bodyChildren.push(
      sectionHeadingParagraph("3. Problem Statement"),
      ...bodyParagraphs(sections.problemStatement)
    );
  }

  const objectives = sections.objectives.filter((o) => o.trim());
  if (objectives.length > 0) {
    bodyChildren.push(sectionHeadingParagraph("4. Objectives"));
    objectives.forEach((obj) => {
      bodyChildren.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 80, line: 280 },
          children: [new TextRun({ text: obj.trim(), font: SERIF_FONT, size: 23 })],
        })
      );
    });
  }

  let figureCounter = 0;

  if (sections.systemArchitecture.trim() || sections.techStack.length > 0 || diagram) {
    bodyChildren.push(sectionHeadingParagraph("5. System Architecture & Tech Stack"));
    if (sections.systemArchitecture.trim()) {
      bodyChildren.push(...bodyParagraphs(sections.systemArchitecture));
    }

    if (diagram) {
      const diagAsset = dataUrlToImageAsset(diagram.dataUrl, diagram.width, diagram.height);
      if (diagAsset) {
        const dims = fitDimensions(diagram.width, diagram.height, 490, 290);
        bodyChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 140, after: 60 },
            children: [
              new ImageRun({
                type: diagAsset.type,
                data: diagAsset.bytes,
                transformation: dims,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 160 },
            children: [
              new TextRun({
                text: `Figure ${(figureCounter += 1)}: System Architecture & Processing Pipeline`,
                font: SANS_FONT,
                size: 18,
                italics: true,
                color: "525252",
              }),
            ],
          })
        );
      }
    }

    if (sections.techStack.length > 0) {
      bodyChildren.push(
        new Paragraph({
          spacing: { after: 140 },
          children: [
            new TextRun({ text: "Core Technologies: ", font: SERIF_FONT, size: 23, bold: true }),
            new TextRun({
              text: sections.techStack.join(" · "),
              font: SERIF_FONT,
              size: 23,
            }),
          ],
        })
      );
    }
  }

  const tables = sections.tables ?? [];
  if (tables.length > 0) {
    bodyChildren.push(sectionHeadingParagraph("6. Technical Specifications & Evaluation Tables"));
    tables.forEach((tbl, tIdx) => {
      bodyChildren.push(
        new Paragraph({
          spacing: { before: 120, after: 80 },
          children: [
            new TextRun({
              text: tbl.title || `Table ${tIdx + 1}`,
              font: SERIF_FONT,
              size: 22,
              bold: true,
            }),
          ],
        })
      );

      const colWidth = Math.floor(100 / Math.max(1, tbl.headers.length));
      const rows = [
        new TableRow({
          tableHeader: true,
          children: tbl.headers.map(
            (h) =>
              new TableCell({
                width: { size: colWidth, type: WidthType.PERCENTAGE },
                shading: { type: ShadingType.CLEAR, fill: "F3F2EC", color: "auto" },
                margins: { top: 90, bottom: 90, left: 100, right: 100 },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: h, font: SERIF_FONT, size: 20, bold: true })],
                  }),
                ],
              })
          ),
        }),
        ...tbl.rows.map(
          (row) =>
            new TableRow({
              children: tbl.headers.map(
                (_, cIdx) =>
                  new TableCell({
                    width: { size: colWidth, type: WidthType.PERCENTAGE },
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: row[cIdx] || "—",
                            font: SERIF_FONT,
                            size: 19,
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            })
        ),
      ];

      bodyChildren.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows,
        })
      );
    });
  }

  if (sections.modules.length > 0) {
    bodyChildren.push(sectionHeadingParagraph("7. Key Modules & Implementation"));
    sections.modules.forEach((mod, idx) => {
      bodyChildren.push(
        new Paragraph({
          spacing: { before: 160, after: 80 },
          children: [
            new TextRun({
              text: `7.${idx + 1} ${mod.title}`,
              font: SERIF_FONT,
              size: 24,
              bold: true,
            }),
          ],
        })
      );

      if (mod.description.trim()) {
        bodyChildren.push(...bodyParagraphs(mod.description));
      }

      if (mod.codeSnippet?.trim()) {
        const lang = mod.language ?? "plaintext";
        const tokenLines = tokenizeCodeToLines(mod.codeSnippet.trim(), lang);
        const codeParagraphs = tokenLines.map((tokens) => {
          const runs =
            tokens.length > 0
              ? tokens.map(
                  (tok) =>
                    new TextRun({
                      text: preserveWordSpaces(tok.text),
                      font: MONO_FONT,
                      size: 18,
                      color: tok.color,
                      bold: tok.bold,
                      italics: tok.italic,
                    })
                )
              : [new TextRun({ text: " ", font: MONO_FONT, size: 18 })];
          return new Paragraph({
            spacing: { before: 0, after: 20, line: 260 },
            children: runs,
          });
        });

        bodyChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    shading: { type: ShadingType.CLEAR, fill: "FAF9F7", color: "auto" },
                    margins: { top: 120, bottom: 120, left: 140, right: 140 },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                    },
                    children: [
                      new Paragraph({
                        spacing: { after: 60 },
                        children: [
                          new TextRun({
                            text: LANGUAGE_LABELS[lang].toUpperCase(),
                            font: SANS_FONT,
                            size: 16,
                            bold: true,
                            color: "525252",
                          }),
                        ],
                      }),
                      ...codeParagraphs,
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      }
    });
  }

  if (sections.resultsAndDiscussion.trim() || sections.screenshots.length > 0) {
    bodyChildren.push(sectionHeadingParagraph("8. Results & Discussion"));
    if (sections.resultsAndDiscussion.trim()) {
      bodyChildren.push(...bodyParagraphs(sections.resultsAndDiscussion));
    }

    sections.screenshots.forEach((img, idx) => {
      const asset = dataUrlToImageAsset(img.dataUrl, img.width, img.height);
      if (!asset) return;
      const dims = fitDimensions(img.width, img.height, 470, 300);

      bodyChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 140, after: 60 },
          children: [
            new ImageRun({
              type: asset.type,
              data: asset.bytes,
              transformation: dims,
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 140 },
          children: [
            new TextRun({
              text: `Figure ${(figureCounter += 1)}: ${
                img.caption?.trim() || `Application Output ${idx + 1}`
              }`,
              font: SANS_FONT,
              size: 18,
              italics: true,
              color: "525252",
            }),
          ],
        })
      );
    });
  }

  if (sections.conclusionAndFutureScope.trim()) {
    bodyChildren.push(
      sectionHeadingParagraph("9. Conclusion & Future Scope"),
      ...bodyParagraphs(sections.conclusionAndFutureScope)
    );
  }

  const references = sections.references.filter((r) => r.trim());
  if (references.length > 0) {
    bodyChildren.push(sectionHeadingParagraph("10. References"));
    references.forEach((ref, idx) => {
      bodyChildren.push(
        new Paragraph({
          spacing: { after: 70 },
          children: [
            new TextRun({
              text: `[${idx + 1}] ${ref.trim()}`,
              font: SERIF_FONT,
              size: 21,
            }),
          ],
        })
      );
    });
  }

  if (bodyChildren.length > 0) {
    docSections.push({
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" } },
              children: [
                new TextRun({
                  text: `${headerLeft}${primaryRoll ? `   |   ${primaryRoll}` : ""}`,
                  font: SANS_FONT,
                  size: 17,
                  color: "525252",
                }),
              ],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" } },
              children: [
                new TextRun({
                  text: `${cover.instituteName} · ${cover.universityName}   |   Page `,
                  font: SANS_FONT,
                  size: 17,
                  color: "525252",
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  font: SANS_FONT,
                  size: 17,
                  color: "525252",
                }),
                new TextRun({
                  text: " of ",
                  font: SANS_FONT,
                  size: 17,
                  color: "525252",
                }),
                new TextRun({
                  children: [PageNumber.TOTAL_PAGES],
                  font: SANS_FONT,
                  size: 17,
                  color: "525252",
                }),
              ],
            }),
          ],
        }),
      },
      properties: {
        page: {
          size: pageSize,
          margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
        },
      },
      children: bodyChildren,
    });
  }

  const doc = new Document({
    creator: "LabCraft Nirma Studio",
    title: `${cover.reportTitle || cover.subjectName || "Nirma Project Report"}`,
    sections: docSections,
  });

  return Packer.toBlob(doc);
}
