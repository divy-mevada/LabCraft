export type SubmissionType =
  | "LAB PRACTICAL FILE"
  | "CASE STUDY REPORT"
  | "PROJECT REPORT"
  | "ASSIGNMENT REPORT";

export interface StudentMember {
  id: string;
  name: string;
  rollNumber: string;
}

export interface NirmaCoverMetadata {
  subjectName: string;
  courseCode: string;
  submissionType: SubmissionType;
  reportTitle: string;
  students: StudentMember[];
  facultyGuide: string;
  instituteName: string;
  universityName: string;
  locationLine: string;
  monthYear: string;
  logoDataUrl?: string;
}

export const DEFAULT_COVER_METADATA: NirmaCoverMetadata = {
  subjectName: "",
  courseCode: "",
  submissionType: "LAB PRACTICAL FILE",
  reportTitle: "",
  students: [{ id: "student-1", name: "", rollNumber: "" }],
  facultyGuide: "",
  instituteName: "DEPARTMENT OF COMPUTER SCIENCE",
  universityName: "INSTITUTE OF ENGINEERING",
  locationLine: "CAMPUS · ACADEMIC YEAR 2026",
  monthYear: new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date()),
};
