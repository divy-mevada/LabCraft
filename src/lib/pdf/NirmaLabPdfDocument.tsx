import React from "react";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { LANGUAGE_LABELS } from "@/lib/parser/codeParser";
import { tokenizeCodeToLines } from "@/lib/syntax/tokenize";
import type { LabProject } from "@/types/lab";

interface NirmaLabPdfDocumentProps {
  project: LabProject;
  logoDataUrl?: string;
}

const styles = StyleSheet.create({
  coverPage: {
    padding: 24,
    backgroundColor: "#FFFFFF",
    fontFamily: "Times-Roman",
    color: "#111111",
  },
  coverOuterBorder: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#111111",
    padding: 3,
  },
  coverInnerBorder: {
    flex: 1,
    borderWidth: 0.9,
    borderColor: "#111111",
    paddingHorizontal: 42,
    paddingVertical: 46,
    alignItems: "center",
    justifyContent: "space-between",
    textAlign: "center",
  },
  coverSubject: {
    fontFamily: "Times-Bold",
    fontSize: 17,
    marginBottom: 4,
  },
  coverCourseCode: {
    fontFamily: "Times-Bold",
    fontSize: 15,
    textTransform: "uppercase",
  },
  coverType: {
    fontFamily: "Times-Bold",
    fontSize: 20,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  coverOn: {
    fontFamily: "Times-Bold",
    fontSize: 11,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  coverTitle: {
    fontFamily: "Times-Roman",
    fontSize: 18,
    lineHeight: 1.35,
  },
  coverLabelBold: {
    fontFamily: "Times-Bold",
    fontSize: 14,
    marginBottom: 6,
  },
  coverStudentLine: {
    fontFamily: "Times-Bold",
    fontSize: 13.5,
    marginBottom: 3,
  },
  coverGuideName: {
    fontFamily: "Times-Roman",
    fontSize: 13.5,
  },
  coverLogo: {
    height: 68,
    objectFit: "contain",
    marginBottom: 10,
  },
  coverLogoFallback: {
    borderWidth: 1,
    borderColor: "#D8C492",
    backgroundColor: "#F1DFB1",
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  coverLogoFallbackUni: {
    fontFamily: "Times-Bold",
    fontSize: 13,
    color: "#1F2937",
  },
  coverLogoFallbackInst: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: "#FFFFFF",
    backgroundColor: "#C81E1E",
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 3,
  },
  coverInstituteLine: {
    fontFamily: "Times-Roman",
    fontSize: 12,
    textTransform: "uppercase",
    lineHeight: 1.35,
  },
  coverMonthYear: {
    fontFamily: "Times-Roman",
    fontSize: 13,
  },

  // Content pages
  contentPage: {
    paddingTop: 54,
    paddingBottom: 50,
    paddingHorizontal: 46,
    fontFamily: "Times-Roman",
    fontSize: 11,
    color: "#111111",
    backgroundColor: "#FFFFFF",
  },
  runningHeader: {
    position: "absolute",
    top: 22,
    left: 46,
    right: 46,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.75,
    borderBottomColor: "#CCCCCC",
    paddingBottom: 5,
    fontFamily: "Helvetica",
    fontSize: 8.5,
    color: "#525252",
  },
  runningFooter: {
    position: "absolute",
    bottom: 20,
    left: 46,
    right: 46,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.75,
    borderTopColor: "#CCCCCC",
    paddingTop: 5,
    fontFamily: "Helvetica",
    fontSize: 8.5,
    color: "#525252",
  },

  // Index table
  indexHeading: {
    fontFamily: "Times-Bold",
    fontSize: 16,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 14,
    paddingBottom: 6,
    borderBottomWidth: 1.2,
    borderBottomColor: "#111111",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F3F2EC",
    borderWidth: 0.8,
    borderColor: "#222222",
    fontFamily: "Times-Bold",
    fontSize: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderLeftWidth: 0.8,
    borderRightWidth: 0.8,
    borderBottomWidth: 0.8,
    borderColor: "#888888",
    fontSize: 10,
  },
  colSr: { width: "9%", padding: 6, borderRightWidth: 0.6, borderRightColor: "#CCCCCC", textAlign: "center" },
  colTitle: { width: "61%", padding: 6, borderRightWidth: 0.6, borderRightColor: "#CCCCCC" },
  colLang: { width: "14%", padding: 6, borderRightWidth: 0.6, borderRightColor: "#CCCCCC", textAlign: "center" },
  colDate: { width: "16%", padding: 6, textAlign: "center" },

  // Practical pages
  practicalHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    borderBottomWidth: 1.2,
    borderBottomColor: "#111111",
    paddingBottom: 5,
    marginBottom: 10,
  },
  practicalTitle: {
    fontFamily: "Times-Bold",
    fontSize: 14.5,
    flex: 1,
    paddingRight: 8,
  },
  practicalDate: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#525252",
  },
  sectionParagraph: {
    fontSize: 11.5,
    lineHeight: 1.45,
    marginBottom: 8,
  },
  boldLabel: {
    fontFamily: "Times-Bold",
  },
  codeLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 4,
  },
  codeLangBadge: {
    fontFamily: "Helvetica",
    fontSize: 8.5,
    color: "#525252",
    textTransform: "uppercase",
  },
  codeBox: {
    borderWidth: 0.8,
    borderColor: "#D6D3CB",
    backgroundColor: "#FAF9F7",
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginBottom: 10,
  },
  codeLineRow: {
    flexDirection: "row",
    marginBottom: 1.5,
  },
  lineNumber: {
    width: 22,
    fontFamily: "Courier",
    fontSize: 8.5,
    color: "#9CA3AF",
    textAlign: "right",
    marginRight: 8,
  },
  codeTextContainer: {
    flex: 1,
    fontFamily: "Courier",
    fontSize: 8.8,
    lineHeight: 1.35,
  },
  outputBox: {
    borderWidth: 0.8,
    borderColor: "#D6D3CB",
    backgroundColor: "#F4F4F2",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: "Courier",
    fontSize: 8.8,
    lineHeight: 1.38,
    color: "#161815",
    marginBottom: 10,
  },
  figureWrap: {
    borderWidth: 0.75,
    borderColor: "#E0DDD5",
    padding: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  outputImage: {
    maxWidth: "100%",
    maxHeight: 270,
    objectFit: "contain",
  },
  figureCaption: {
    fontFamily: "Helvetica",
    fontSize: 8.5,
    color: "#525252",
    marginTop: 5,
    textAlign: "center",
  },
});

function preserveIndentSpaces(text: string): string {
  return text.replace(/ {2,}/g, (match) => "\u00A0".repeat(match.length));
}

function getCourierFont(bold?: boolean, italic?: boolean): string {
  if (bold && italic) return "Courier-BoldOblique";
  if (bold) return "Courier-Bold";
  if (italic) return "Courier-Oblique";
  return "Courier";
}

export function NirmaLabPdfDocument({
  project,
  logoDataUrl,
}: NirmaLabPdfDocumentProps) {
  const { cover, practicals, templateOptions } = project;
  const pageSize = templateOptions.pageSize;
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

  return (
    <Document
      title={`${cover.courseCode || "LabCraft"} - ${cover.subjectName || "Lab Manual"}`}
      author={filledStudents.map((s) => s.name).filter(Boolean).join(", ") || "LabCraft"}
    >
      {/* PAGE 1: NIRMA COVER PAGE */}
      {templateOptions.showCoverPage ? (
        <Page size={pageSize} style={styles.coverPage}>
          <View style={styles.coverOuterBorder}>
            <View style={styles.coverInnerBorder}>
              <View>
                <Text style={styles.coverSubject}>
                  {cover.subjectName.trim() || "Subject Name"}
                </Text>
                <Text style={styles.coverCourseCode}>
                  {cover.courseCode.trim() || "COURSE CODE"}
                </Text>
              </View>

              <View>
                <Text style={styles.coverType}>
                  {cover.submissionType || "LAB PRACTICAL FILE"}
                </Text>
                {cover.reportTitle.trim() ? (
                  <>
                    <Text style={styles.coverOn}>ON</Text>
                    <Text style={styles.coverTitle}>
                      “{cover.reportTitle.trim()}”
                    </Text>
                  </>
                ) : null}
              </View>

              <View>
                <Text style={styles.coverLabelBold}>Submitted By</Text>
                {filledStudents.length > 0 ? (
                  filledStudents.map((s) => (
                    <Text key={s.id} style={styles.coverStudentLine}>
                      {s.name.trim() || "Student Name"}
                      {s.rollNumber.trim() ? ` (${s.rollNumber.trim().toUpperCase()})` : ""}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.coverStudentLine}>
                    Student Name (Roll Number)
                  </Text>
                )}
              </View>

              <View>
                <Text style={styles.coverLabelBold}>Faculty Guide:</Text>
                <Text style={styles.coverGuideName}>
                  {cover.facultyGuide.trim() || "Faculty Name"}
                </Text>
              </View>

              <View style={{ alignItems: "center" }}>
                {logoDataUrl ? (
                  // eslint-disable-next-line jsx-a11y/alt-text
                  <Image src={logoDataUrl} style={styles.coverLogo} />
                ) : (
                  <View style={styles.coverLogoFallback}>
                    <Text style={styles.coverLogoFallbackUni}>
                      NIRMA UNIVERSITY
                    </Text>
                    <Text style={styles.coverLogoFallbackInst}>
                      INSTITUTE OF TECHNOLOGY
                    </Text>
                  </View>
                )}
                <Text style={styles.coverInstituteLine}>{cover.instituteName}</Text>
                <Text style={styles.coverInstituteLine}>{cover.universityName}</Text>
                <Text style={styles.coverInstituteLine}>{cover.locationLine}</Text>
              </View>

              <Text style={styles.coverMonthYear}>
                {cover.monthYear.trim() || "December 2026"}
              </Text>
            </View>
          </View>
        </Page>
      ) : null}

      {/* INDEX TABLE */}
      {templateOptions.showIndexTable && practicals.length > 0 ? (
        <Page size={pageSize} style={styles.contentPage} wrap>
          <View style={styles.runningHeader} fixed>
            <Text>{headerLeft}</Text>
            <Text>{primaryRoll}</Text>
          </View>

          <Text style={styles.indexHeading}>Index</Text>

          <View style={styles.tableHeader} fixed>
            <Text style={styles.colSr}>Sr.</Text>
            <Text style={styles.colTitle}>Practical Title &amp; Aim</Text>
            <Text style={styles.colLang}>Language</Text>
            <Text style={styles.colDate}>Date</Text>
          </View>

          {practicals.map((prac) => (
            <View key={prac.id} style={styles.tableRow} wrap={false}>
              <Text style={styles.colSr}>{prac.order}</Text>
              <View style={styles.colTitle}>
                <Text style={{ fontFamily: "Times-Bold", marginBottom: 2 }}>
                  {prac.title.trim() || `Practical ${prac.order}`}
                </Text>
                {prac.aim.trim() ? (
                  <Text style={{ color: "#333333", fontSize: 9.5, lineHeight: 1.3 }}>
                    {prac.aim.trim()}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.colLang}>{LANGUAGE_LABELS[prac.language]}</Text>
              <Text style={styles.colDate}>{prac.date?.trim() || "—"}</Text>
            </View>
          ))}

          <View style={styles.runningFooter} fixed>
            <Text>
              {cover.instituteName} · {cover.universityName}
            </Text>
            <Text
              render={({ pageNumber, totalPages }) =>
                `Page ${pageNumber} of ${totalPages}`
              }
            />
          </View>
        </Page>
      ) : null}

      {/* PRACTICAL PAGES */}
      {practicals.map((prac) => {
        const tokenLines = tokenizeCodeToLines(prac.code, prac.language);

        return (
          <Page key={prac.id} size={pageSize} style={styles.contentPage} wrap>
            <View style={styles.runningHeader} fixed>
              <Text>{headerLeft}</Text>
              <Text>{primaryRoll}</Text>
            </View>

            <View style={styles.practicalHeaderRow} minPresenceAhead={80}>
              <Text style={styles.practicalTitle}>
                Practical {prac.order}: {prac.title.trim() || "Untitled"}
              </Text>
              {prac.date?.trim() ? (
                <Text style={styles.practicalDate}>Date: {prac.date.trim()}</Text>
              ) : null}
            </View>

            <Text style={styles.sectionParagraph}>
              <Text style={styles.boldLabel}>Aim: </Text>
              {prac.aim.trim() || "—"}
            </Text>

            {templateOptions.showInputSection && prac.inputNotes?.trim() ? (
              <Text style={styles.sectionParagraph}>
                <Text style={styles.boldLabel}>Input: </Text>
                {prac.inputNotes.trim()}
              </Text>
            ) : null}

            {/* Program Code */}
            <View style={styles.codeLabelRow} minPresenceAhead={50}>
              <Text style={[styles.boldLabel, { fontSize: 11.5 }]}>
                Program Code:
              </Text>
              <Text style={styles.codeLangBadge}>
                {LANGUAGE_LABELS[prac.language]}
              </Text>
            </View>

            <View style={styles.codeBox}>
              {tokenLines.length > 0 ? (
                tokenLines.map((tokens, lineIdx) => (
                  <View key={lineIdx} style={styles.codeLineRow} wrap={false}>
                    {templateOptions.showLineNumbers ? (
                      <Text style={styles.lineNumber}>{lineIdx + 1}</Text>
                    ) : null}
                    <Text style={styles.codeTextContainer}>
                      {tokens.length > 0
                        ? tokens.map((tok, tokIdx) => (
                            <Text
                              key={tokIdx}
                              style={{
                                color: `#${tok.color}`,
                                fontFamily: getCourierFont(tok.bold, tok.italic),
                              }}
                            >
                              {preserveIndentSpaces(tok.text)}
                            </Text>
                          ))
                        : " "}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={{ fontFamily: "Courier", fontSize: 9, color: "#777777" }}>
                  // No code provided
                </Text>
              )}
            </View>

            {/* Output Section */}
            {prac.outputText?.trim() || prac.outputImages.length > 0 ? (
              <View>
                <Text
                  style={[styles.boldLabel, { fontSize: 11.5, marginBottom: 5 }]}
                  minPresenceAhead={40}
                >
                  Output:
                </Text>

                {prac.outputText?.trim() ? (
                  <Text style={styles.outputBox}>
                    {preserveIndentSpaces(prac.outputText.trim())}
                  </Text>
                ) : null}

                {prac.outputImages.map((img, idx) => (
                  <View key={img.id} style={styles.figureWrap} wrap={false}>
                    {/* eslint-disable-next-line jsx-a11y/alt-text */}
                    <Image src={img.dataUrl} style={styles.outputImage} />
                    {img.caption?.trim() ? (
                      <Text style={styles.figureCaption}>
                        {img.caption.trim() || `Figure ${idx + 1}`}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}

            <View style={styles.runningFooter} fixed>
              <Text>
                {cover.instituteName} · {cover.universityName}
              </Text>
              <Text
                render={({ pageNumber, totalPages }) =>
                  `Page ${pageNumber} of ${totalPages}`
                }
              />
            </View>
          </Page>
        );
      })}
    </Document>
  );
}
