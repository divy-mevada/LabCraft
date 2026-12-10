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
import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import { tokenizeCodeToLines } from "@/lib/syntax/tokenize";
import type { LabProject } from "@/types/lab";

const SERIF_FONT = "Times New Roman";
const MONO_FONT = "Consolas";
const SANS_FONT = "Calibri";

function preserveWordSpaces(text: string): string {
  return text.replace(/ {2,}/g, (match) => "\u00A0".repeat(match.length));
}

function fitDimensions(
  width: number,
  height: number,
  maxWidth = 470,
  maxHeight = 320
): { width: number; height: number } {
  const ratio = Math.min(maxWidth / Math.max(1, width), maxHeight / Math.max(1, height), 1);
  return {
    width: Math.max(40, Math.round(width * ratio)),
    height: Math.max(30, Math.round(height * ratio)),
  };
}

/**
 * Generates an editable MS Word (.docx) Blob matching the Nirma University format.
 */
export async function generateLabDocxBlob(project: LabProject): Promise<Blob> {
  const { cover, practicals, templateOptions } = project;
  const logoAsset = await resolveCoverLogoAsset(cover.logoDataUrl);

  const pageSize =
    templateOptions.pageSize === "LETTER"
      ? { width: 12240, height: 15840 }
      : { width: 11906, height: 16838 };

  const filledStudents = cover.students.filter(
    (s) => s.name.trim() || s.rollNumber.trim()
  );
  const primaryRoll = filledStudents[0]?.rollNumber?.trim().toUpperCase() || "";
  const headerLeft = [
    cover.courseCode.trim().toUpperCase(),
    cover.subjectName.trim() || "Lab Practical File",
  ]
    .filter(Boolean)
    .join(" · ");

  const sections = [];

  // SECTION 1: NIRMA DOUBLE-BORDERED COVER PAGE
  if (templateOptions.showCoverPage) {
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
            text: cover.submissionType || "LAB PRACTICAL FILE",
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
          children: [
            new TextRun({
              text: "ON",
              font: SERIF_FONT,
              size: 24,
              bold: true,
            }),
          ],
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
        children: [
          new TextRun({
            text: "Submitted By",
            font: SERIF_FONT,
            size: 28,
            bold: true,
          }),
        ],
      })
    );

    if (filledStudents.length > 0) {
      filledStudents.forEach((student, idx) => {
        const isLast = idx === filledStudents.length - 1;
        coverChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: isLast ? 560 : 80 },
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
        children: [
          new TextRun({
            text: "Faculty Guide:",
            font: SERIF_FONT,
            size: 28,
            bold: true,
          }),
        ],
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
        children: [
          new TextRun({
            text: cover.instituteName,
            font: SERIF_FONT,
            size: 24,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: cover.universityName,
            font: SERIF_FONT,
            size: 24,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 640 },
        children: [
          new TextRun({
            text: cover.locationLine,
            font: SERIF_FONT,
            size: 24,
          }),
        ],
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

    sections.push({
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

  // SECTION 2: INDEX TABLE & PRACTICALS
  const bodyChildren: (Paragraph | Table)[] = [];

  if (templateOptions.showIndexTable && practicals.length > 0) {
    bodyChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 280 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 10, color: "111111" },
        },
        children: [
          new TextRun({
            text: "INDEX",
            font: SERIF_FONT,
            size: 32,
            bold: true,
          }),
        ],
      })
    );

    const indexRows = [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell("Sr.", 10),
          headerCell("Practical Title & Aim", 58),
          headerCell("Language", 16),
          headerCell("Date", 16),
        ],
      }),
      ...practicals.map(
        (prac) =>
          new TableRow({
            children: [
              bodyCell(String(prac.order), 10, AlignmentType.CENTER),
              new TableCell({
                width: { size: 58, type: WidthType.PERCENTAGE },
                margins: { top: 100, bottom: 100, left: 120, right: 120 },
                children: [
                  new Paragraph({
                    spacing: { after: prac.aim.trim() ? 40 : 0 },
                    children: [
                      new TextRun({
                        text: prac.title.trim() || `Practical ${prac.order}`,
                        font: SERIF_FONT,
                        size: 21,
                        bold: true,
                      }),
                    ],
                  }),
                  ...(prac.aim.trim()
                    ? [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: prac.aim.trim(),
                              font: SERIF_FONT,
                              size: 19,
                              color: "333333",
                            }),
                          ],
                        }),
                      ]
                    : []),
                ],
              }),
              bodyCell(LANGUAGE_LABELS[prac.language], 16, AlignmentType.CENTER),
              bodyCell(prac.date?.trim() || "—", 16, AlignmentType.CENTER),
            ],
          })
      ),
    ];

    bodyChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: indexRows,
      })
    );
  }

  // PRACTICAL SECTIONS
  practicals.forEach((prac, idx) => {
    const needsPageBreak = templateOptions.showIndexTable || idx > 0;
    if (needsPageBreak) {
      bodyChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }

    bodyChildren.push(
      new Paragraph({
        spacing: { after: 180 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 10, color: "111111" },
        },
        children: [
          new TextRun({
            text: `Practical ${prac.order}: ${prac.title.trim() || "Untitled"}`,
            font: SERIF_FONT,
            size: 28,
            bold: true,
          }),
          ...(prac.date?.trim()
            ? [
                new TextRun({
                  text: `    (${prac.date.trim()})`,
                  font: SANS_FONT,
                  size: 18,
                  color: "525252",
                }),
              ]
            : []),
        ],
      }),
      new Paragraph({
        spacing: { after: 140 },
        children: [
          new TextRun({ text: "Aim: ", font: SERIF_FONT, size: 23, bold: true }),
          new TextRun({
            text: prac.aim.trim() || "—",
            font: SERIF_FONT,
            size: 23,
          }),
        ],
      })
    );

    if (templateOptions.showInputSection && prac.inputNotes?.trim()) {
      bodyChildren.push(
        new Paragraph({
          spacing: { after: 140 },
          children: [
            new TextRun({ text: "Input: ", font: SERIF_FONT, size: 23, bold: true }),
            new TextRun({
              text: prac.inputNotes.trim(),
              font: SERIF_FONT,
              size: 23,
            }),
          ],
        })
      );
    }

    bodyChildren.push(
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [
          new TextRun({
            text: `Program Code (${LANGUAGE_LABELS[prac.language]}):`,
            font: SERIF_FONT,
            size: 23,
            bold: true,
          }),
        ],
      })
    );

    const tokenLines = tokenizeCodeToLines(prac.code, prac.language);
    const codeParagraphs =
      tokenLines.length > 0
        ? tokenLines.map((tokens, lineIdx) => {
            const runs: TextRun[] = [];
            if (templateOptions.showLineNumbers) {
              runs.push(
                new TextRun({
                  text: `${String(lineIdx + 1).padStart(2, "\u00A0")}\u00A0\u00A0`,
                  font: MONO_FONT,
                  size: 18,
                  color: "9CA3AF",
                })
              );
            }
            if (tokens.length > 0) {
              tokens.forEach((tok) => {
                runs.push(
                  new TextRun({
                    text: preserveWordSpaces(tok.text),
                    font: MONO_FONT,
                    size: 18,
                    color: tok.color,
                    bold: tok.bold,
                    italics: tok.italic,
                  })
                );
              });
            } else {
              runs.push(new TextRun({ text: " ", font: MONO_FONT, size: 18 }));
            }

            return new Paragraph({
              spacing: { before: 0, after: 20, line: 260 },
              children: runs,
            });
          })
        : [
            new Paragraph({
              children: [
                new TextRun({
                  text: "// No code provided",
                  font: MONO_FONT,
                  size: 18,
                  color: "777777",
                }),
              ],
            }),
          ];

    bodyChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 100, type: WidthType.PERCENTAGE },
                shading: { type: ShadingType.CLEAR, fill: "FAF9F7", color: "auto" },
                margins: { top: 140, bottom: 140, left: 160, right: 160 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                  left: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                  right: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                },
                children: codeParagraphs,
              }),
            ],
          }),
        ],
      })
    );

    if (prac.outputText?.trim() || prac.outputImages.length > 0) {
      bodyChildren.push(
        new Paragraph({
          spacing: { before: 180, after: 80 },
          children: [
            new TextRun({
              text: "Output:",
              font: SERIF_FONT,
              size: 23,
              bold: true,
            }),
          ],
        })
      );

      if (prac.outputText?.trim()) {
        const outLines = prac.outputText.trim().split(/\r?\n/);
        bodyChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    shading: { type: ShadingType.CLEAR, fill: "F4F4F2", color: "auto" },
                    margins: { top: 120, bottom: 120, left: 160, right: 160 },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "D6D3CB" },
                    },
                    children: outLines.map(
                      (line) =>
                        new Paragraph({
                          spacing: { before: 0, after: 20, line: 260 },
                          children: [
                            new TextRun({
                              text: preserveWordSpaces(line || " "),
                              font: MONO_FONT,
                              size: 18,
                              color: "161815",
                            }),
                          ],
                        })
                    ),
                  }),
                ],
              }),
            ],
          })
        );
      }

      prac.outputImages.forEach((img) => {
        const asset = dataUrlToImageAsset(img.dataUrl, img.width, img.height);
        if (!asset) return;
        const dims = fitDimensions(img.width, img.height);

        bodyChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 160, after: img.caption?.trim() ? 60 : 140 },
            children: [
              new ImageRun({
                type: asset.type,
                data: asset.bytes,
                transformation: dims,
              }),
            ],
          })
        );

        if (img.caption?.trim()) {
          bodyChildren.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 140 },
              children: [
                new TextRun({
                  text: img.caption.trim(),
                  font: SANS_FONT,
                  size: 18,
                  italics: true,
                  color: "525252",
                }),
              ],
            })
          );
        }
      });
    }
  });

  if (bodyChildren.length > 0) {
    sections.push({
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              border: {
                bottom: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
              },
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
              border: {
                top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" },
              },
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
    title: `${cover.courseCode || "LabCraft"} - ${cover.subjectName || "Lab Manual"}`,
    sections,
  });

  return Packer.toBlob(doc);
}

function headerCell(text: string, widthPct: number): TableCell {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    shading: { type: ShadingType.CLEAR, fill: "F3F2EC", color: "auto" },
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text,
            font: SERIF_FONT,
            size: 20,
            bold: true,
          }),
        ],
      }),
    ],
  });
}

function bodyCell(
  text: string,
  widthPct: number,
  alignment: (typeof AlignmentType)[keyof typeof AlignmentType]
): TableCell {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    children: [
      new Paragraph({
        alignment,
        children: [
          new TextRun({
            text,
            font: SERIF_FONT,
            size: 20,
          }),
        ],
      }),
    ],
  });
}
