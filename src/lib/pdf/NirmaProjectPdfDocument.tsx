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
import { DEFAULT_PROJECT_TEMPLATE_OPTIONS, type ProjectReport } from "@/types/project";

interface NirmaProjectPdfDocumentProps {
  report: ProjectReport;
  logoDataUrl?: string;
  diagramDataUrl?: string;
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
  coverSubject: { fontFamily: "Times-Bold", fontSize: 17, marginBottom: 4 },
  coverCourseCode: { fontFamily: "Times-Bold", fontSize: 15, textTransform: "uppercase" },
  coverType: {
    fontFamily: "Times-Bold",
    fontSize: 20,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  coverOn: { fontFamily: "Times-Bold", fontSize: 11, textTransform: "uppercase", marginBottom: 10 },
  coverTitle: { fontFamily: "Times-Roman", fontSize: 18, lineHeight: 1.35 },
  coverLabelBold: { fontFamily: "Times-Bold", fontSize: 14, marginBottom: 6 },
  coverStudentLine: { fontFamily: "Times-Bold", fontSize: 13.5, marginBottom: 3 },
  coverGuideName: { fontFamily: "Times-Roman", fontSize: 13.5 },
  coverLogo: { height: 68, objectFit: "contain", marginBottom: 10 },
  coverLogoFallback: {
    borderWidth: 1,
    borderColor: "#D8C492",
    backgroundColor: "#F1DFB1",
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  coverLogoFallbackUni: { fontFamily: "Times-Bold", fontSize: 13, color: "#1F2937" },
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
  coverMonthYear: { fontFamily: "Times-Roman", fontSize: 13 },

  // Content pages
  contentPage: {
    paddingTop: 56,
    paddingBottom: 52,
    paddingHorizontal: 48,
    fontFamily: "Times-Roman",
    fontSize: 11.5,
    color: "#111111",
    backgroundColor: "#FFFFFF",
  },
  runningHeader: {
    position: "absolute",
    top: 22,
    left: 48,
    right: 48,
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
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.75,
    borderTopColor: "#CCCCCC",
    paddingTop: 5,
    fontFamily: "Helvetica",
    fontSize: 8.5,
    color: "#525252",
  },

  // Certificate
  certHeading: {
    fontFamily: "Times-Bold",
    fontSize: 18,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.4,
    marginBottom: 24,
    borderBottomWidth: 1.2,
    borderBottomColor: "#111111",
    paddingBottom: 8,
  },
  certBody: {
    fontSize: 12.5,
    lineHeight: 1.75,
    textAlign: "justify",
    marginBottom: 42,
  },
  certSigRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 64,
  },
  certSigBox: {
    width: "42%",
    borderTopWidth: 0.8,
    borderTopColor: "#111111",
    paddingTop: 6,
    textAlign: "center",
    fontSize: 10.5,
  },

  // Section headings & paragraphs
  sectionHeading: {
    fontFamily: "Times-Bold",
    fontSize: 13.5,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: "#222222",
    paddingBottom: 4,
    marginTop: 14,
    marginBottom: 8,
  },
  subHeading: {
    fontFamily: "Times-Bold",
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 11.3,
    lineHeight: 1.55,
    textAlign: "justify",
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 4,
    paddingLeft: 8,
  },
  bulletMark: {
    width: 14,
    fontFamily: "Times-Bold",
    fontSize: 11,
  },
  bulletText: {
    flex: 1,
    fontSize: 11.2,
    lineHeight: 1.45,
  },

  // Tables
  tableTitle: {
    fontFamily: "Times-Bold",
    fontSize: 10.5,
    marginTop: 8,
    marginBottom: 5,
  },
  tableWrap: {
    marginBottom: 12,
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#F3F2EC",
    borderWidth: 0.8,
    borderColor: "#222222",
  },
  tableDataRow: {
    flexDirection: "row",
    borderLeftWidth: 0.8,
    borderRightWidth: 0.8,
    borderBottomWidth: 0.8,
    borderColor: "#999999",
  },
  tableHeaderCell: {
    flex: 1,
    padding: 5.5,
    fontFamily: "Times-Bold",
    fontSize: 9.5,
    borderRightWidth: 0.5,
    borderRightColor: "#CCCCCC",
  },
  tableDataCell: {
    flex: 1,
    padding: 5.5,
    fontSize: 9.5,
    lineHeight: 1.35,
    borderRightWidth: 0.5,
    borderRightColor: "#CCCCCC",
  },

  // Code blocks
  codeBox: {
    borderWidth: 0.8,
    borderColor: "#D6D3CB",
    backgroundColor: "#FAF9F7",
    paddingHorizontal: 8,
    paddingVertical: 7,
    marginTop: 4,
    marginBottom: 10,
  },
  codeLangTag: {
    fontFamily: "Helvetica",
    fontSize: 8,
    color: "#525252",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  codeLineText: {
    fontFamily: "Courier",
    fontSize: 8.5,
    lineHeight: 1.35,
  },

  // Figures
  figureWrap: {
    borderWidth: 0.75,
    borderColor: "#E0DDD5",
    padding: 8,
    marginTop: 6,
    marginBottom: 12,
    alignItems: "center",
  },
  figureImage: {
    maxWidth: "100%",
    maxHeight: 260,
    objectFit: "contain",
  },
  figureCaption: {
    fontFamily: "Helvetica",
    fontSize: 8.5,
    color: "#525252",
    marginTop: 5,
    textAlign: "center",
  },

  // TOC
  tocRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.6,
    borderBottomColor: "#E5E5E5",
    paddingVertical: 6,
    fontSize: 11.5,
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

export function NirmaProjectPdfDocument({
  report,
  logoDataUrl,
  diagramDataUrl,
}: NirmaProjectPdfDocumentProps) {
  const { cover, sections } = report;
  const options = report.templateOptions ?? DEFAULT_PROJECT_TEMPLATE_OPTIONS;
  const pageSize = options.pageSize;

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

  const tables = sections.tables ?? [];
  const objectives = sections.objectives.filter((o) => o.trim());
  const references = sections.references.filter((r) => r.trim());

  const tocEntries = [
    sections.abstract.trim() ? "1. Abstract" : null,
    sections.introduction?.trim() ? "2. Introduction & Background" : null,
    sections.problemStatement.trim() ? "3. Problem Statement" : null,
    objectives.length > 0 ? "4. Objectives" : null,
    sections.systemArchitecture.trim() || diagramDataUrl
      ? "5. System Architecture & Tech Stack"
      : null,
    tables.length > 0 ? "6. Technical Specifications & Evaluation Tables" : null,
    sections.modules.length > 0 ? "7. Key Modules & Implementation" : null,
    sections.resultsAndDiscussion.trim() || sections.screenshots.length > 0
      ? "8. Results & Discussion"
      : null,
    sections.conclusionAndFutureScope.trim() ? "9. Conclusion & Future Scope" : null,
    references.length > 0 ? "10. References" : null,
  ].filter((x): x is string => Boolean(x));

  let figureCounter = 0;

  return (
    <Document
      title={`${cover.reportTitle || cover.subjectName || "Nirma Report"}`}
      author={studentDisplay}
    >
      {/* COVER PAGE */}
      {options.showCoverPage ? (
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
                  {cover.submissionType || "PROJECT REPORT"}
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
                      {s.rollNumber.trim()
                        ? ` (${s.rollNumber.trim().toUpperCase()})`
                        : ""}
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

      {/* OPTIONAL CERTIFICATE PAGE */}
      {options.showCertificate ? (
        <Page size={pageSize} style={styles.contentPage}>
          <View style={styles.runningHeader} fixed>
            <Text>{headerLeft}</Text>
            <Text>{primaryRoll}</Text>
          </View>

          <View style={{ marginTop: 32 }}>
            <Text style={styles.certHeading}>Certificate</Text>
            <Text style={styles.certBody}>
              This is to certify that the{" "}
              {(cover.submissionType || "PROJECT REPORT").toLowerCase()} titled{" "}
              <Text style={{ fontFamily: "Times-Bold" }}>
                “{cover.reportTitle.trim() || cover.subjectName.trim() || "Project Title"}”
              </Text>{" "}
              has been satisfactorily carried out and submitted by{" "}
              <Text style={{ fontFamily: "Times-Bold" }}>{studentDisplay}</Text>{" "}
              in partial fulfillment of the requirements for the course{" "}
              <Text style={{ fontFamily: "Times-Bold" }}>
                {cover.subjectName.trim() || "Subject"} (
                {cover.courseCode.trim().toUpperCase() || "COURSE"})
              </Text>{" "}
              at {cover.instituteName}, {cover.universityName}, during{" "}
              {cover.monthYear.trim() || "December 2026"}.
            </Text>

            <View style={styles.certSigRow}>
              <View style={styles.certSigBox}>
                <Text style={{ fontFamily: "Times-Bold" }}>
                  {cover.facultyGuide.trim() || "Faculty Guide"}
                </Text>
                <Text>Faculty Guide</Text>
              </View>
              <View style={styles.certSigBox}>
                <Text style={{ fontFamily: "Times-Bold" }}>Head of Department</Text>
                <Text>{cover.instituteName}</Text>
              </View>
            </View>
          </View>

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

      {/* OPTIONAL TABLE OF CONTENTS */}
      {options.showTableOfContents && tocEntries.length > 0 ? (
        <Page size={pageSize} style={styles.contentPage}>
          <View style={styles.runningHeader} fixed>
            <Text>{headerLeft}</Text>
            <Text>{primaryRoll}</Text>
          </View>

          <Text style={styles.certHeading}>Table of Contents</Text>
          {tocEntries.map((entry) => (
            <View key={entry} style={styles.tocRow}>
              <Text style={{ fontFamily: "Times-Bold" }}>{entry}</Text>
              <Text style={{ color: "#666666" }}>Included</Text>
            </View>
          ))}

          {tables.length > 0 ? (
            <View style={{ marginTop: 20 }}>
              <Text style={styles.subHeading}>List of Tables</Text>
              {tables.map((t, idx) => (
                <Text key={t.id} style={{ fontSize: 10.5, marginBottom: 4 }}>
                  • {t.title || `Table ${idx + 1}`}
                </Text>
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
      ) : null}

      {/* MAIN REPORT BODY */}
      <Page size={pageSize} style={styles.contentPage} wrap>
        <View style={styles.runningHeader} fixed>
          <Text>{headerLeft}</Text>
          <Text>{primaryRoll}</Text>
        </View>

        {sections.abstract.trim() ? (
          <View>
            <Text style={[styles.sectionHeading, { marginTop: 0 }]} minPresenceAhead={60}>
              1. Abstract
            </Text>
            <Text style={styles.paragraph}>{sections.abstract.trim()}</Text>
          </View>
        ) : null}

        {sections.introduction?.trim() ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              2. Introduction &amp; Background
            </Text>
            <Text style={styles.paragraph}>{sections.introduction.trim()}</Text>
          </View>
        ) : null}

        {sections.problemStatement.trim() ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              3. Problem Statement
            </Text>
            <Text style={styles.paragraph}>{sections.problemStatement.trim()}</Text>
          </View>
        ) : null}

        {objectives.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              4. Objectives
            </Text>
            {objectives.map((obj, idx) => (
              <View key={idx} style={styles.bulletRow} wrap={false}>
                <Text style={styles.bulletMark}>•</Text>
                <Text style={styles.bulletText}>{obj}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {sections.systemArchitecture.trim() ||
        sections.techStack.length > 0 ||
        diagramDataUrl ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              5. System Architecture &amp; Tech Stack
            </Text>
            {sections.systemArchitecture.trim() ? (
              <Text style={styles.paragraph}>
                {sections.systemArchitecture.trim()}
              </Text>
            ) : null}
            {diagramDataUrl ? (
              <View style={styles.figureWrap} wrap={false}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image src={diagramDataUrl} style={styles.figureImage} />
                <Text style={styles.figureCaption}>
                  Figure {(figureCounter += 1)}: System Architecture &amp; Processing Pipeline
                </Text>
              </View>
            ) : null}
            {sections.techStack.length > 0 ? (
              <Text style={styles.paragraph}>
                <Text style={{ fontFamily: "Times-Bold" }}>
                  Core Technologies:{" "}
                </Text>
                {sections.techStack.join(" · ")}
              </Text>
            ) : null}
          </View>
        ) : null}

        {tables.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={70}>
              6. Technical Specifications &amp; Evaluation Tables
            </Text>
            {tables.map((tbl, tIdx) => (
              <View key={tbl.id} style={styles.tableWrap}>
                <Text style={styles.tableTitle} minPresenceAhead={50}>
                  {tbl.title || `Table ${tIdx + 1}`}
                </Text>
                <View style={styles.tableHeaderRow} wrap={false}>
                  {tbl.headers.map((header, hIdx) => (
                    <Text key={hIdx} style={styles.tableHeaderCell}>
                      {header}
                    </Text>
                  ))}
                </View>
                {tbl.rows.map((row, rIdx) => (
                  <View key={rIdx} style={styles.tableDataRow} wrap={false}>
                    {tbl.headers.map((_, cIdx) => (
                      <Text key={cIdx} style={styles.tableDataCell}>
                        {row[cIdx] || "—"}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {sections.modules.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              7. Key Modules &amp; Implementation
            </Text>
            {sections.modules.map((mod, idx) => {
              const tokenLines = mod.codeSnippet?.trim()
                ? tokenizeCodeToLines(
                    mod.codeSnippet.trim(),
                    mod.language ?? "plaintext"
                  )
                : [];

              return (
                <View key={mod.id} style={{ marginBottom: 8 }}>
                  <Text style={styles.subHeading} minPresenceAhead={50}>
                    7.{idx + 1} {mod.title}
                  </Text>
                  {mod.description.trim() ? (
                    <Text style={styles.paragraph}>{mod.description.trim()}</Text>
                  ) : null}

                  {tokenLines.length > 0 ? (
                    <View style={styles.codeBox}>
                      <Text style={styles.codeLangTag}>
                        {LANGUAGE_LABELS[mod.language ?? "plaintext"]}
                      </Text>
                      {tokenLines.map((tokens, lineIdx) => (
                        <Text key={lineIdx} style={styles.codeLineText}>
                          {tokens.length > 0
                            ? tokens.map((tok, tokIdx) => (
                                <Text
                                  key={tokIdx}
                                  style={{
                                    color: `#${tok.color}`,
                                    fontFamily: getCourierFont(
                                      tok.bold,
                                      tok.italic
                                    ),
                                  }}
                                >
                                  {preserveIndentSpaces(tok.text)}
                                </Text>
                              ))
                            : " "}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        {sections.resultsAndDiscussion.trim() ||
        sections.screenshots.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              8. Results &amp; Discussion
            </Text>
            {sections.resultsAndDiscussion.trim() ? (
              <Text style={styles.paragraph}>
                {sections.resultsAndDiscussion.trim()}
              </Text>
            ) : null}
            {sections.screenshots.map((img, idx) => (
              <View key={img.id} style={styles.figureWrap} wrap={false}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image src={img.dataUrl} style={styles.figureImage} />
                <Text style={styles.figureCaption}>
                  Figure {(figureCounter += 1)}:{" "}
                  {img.caption?.trim() || `Application Output ${idx + 1}`}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {sections.conclusionAndFutureScope.trim() ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              9. Conclusion &amp; Future Scope
            </Text>
            <Text style={styles.paragraph}>
              {sections.conclusionAndFutureScope.trim()}
            </Text>
          </View>
        ) : null}

        {references.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>
              10. References
            </Text>
            {references.map((ref, idx) => (
              <View key={idx} style={styles.bulletRow} wrap={false}>
                <Text style={[styles.bulletMark, { width: 20 }]}>
                  [{idx + 1}]
                </Text>
                <Text style={styles.bulletText}>{ref}</Text>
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
    </Document>
  );
}
