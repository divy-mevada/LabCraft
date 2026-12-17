"use client";

import { useState, type ChangeEvent } from "react";
import { ChevronDown, ChevronUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { compressImageFile } from "@/lib/image/compressImage";
import type { NirmaCoverMetadata, StudentMember, SubmissionType } from "@/types/cover";

interface NirmaCoverFormProps {
  cover: NirmaCoverMetadata;
  onUpdateCover: (patch: Partial<NirmaCoverMetadata>) => void;
  onAddStudent: () => void;
  onUpdateStudent: (id: string, patch: Partial<StudentMember>) => void;
  onRemoveStudent: (id: string) => void;
}

const SUBMISSION_TYPES: SubmissionType[] = [
  "LAB PRACTICAL FILE",
  "CASE STUDY REPORT",
  "PROJECT REPORT",
  "ASSIGNMENT REPORT",
];

export function NirmaCoverForm({
  cover,
  onUpdateCover,
  onAddStudent,
  onUpdateStudent,
  onRemoveStudent,
}: NirmaCoverFormProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [logoStatus, setLogoStatus] = useState<string | null>(null);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, file.name);
      onUpdateCover({ logoDataUrl: compressed.dataUrl });
      setLogoStatus(`Custom logo loaded (${Math.round(compressed.sizeBytes / 1024)} KB)`);
    } catch {
      setLogoStatus("Could not read image file.");
    }
  };

  return (
    <section className="border border-[#DFDDD4] bg-white dark:border-[#2B332B] dark:bg-[#151915]">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-[#FAF9F5] dark:hover:bg-[#1C211C] cursor-pointer"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A6156] dark:text-[#A2ACA0]">
            Cover Page Details
          </p>
          <h2 className="mt-0.5 text-base font-medium tracking-[-0.01em] text-[#161815] dark:text-[#F1EFE8]">
            {cover.subjectName.trim() || "Subject & Student Details"}
            {cover.courseCode.trim() ? ` · ${cover.courseCode.trim().toUpperCase()}` : ""}
          </h2>
        </div>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-[#5A6156] dark:text-[#A2ACA0]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#5A6156] dark:text-[#A2ACA0]" />
        )}
      </button>

      {isOpen ? (
        <div className="space-y-4 border-t border-[#DFDDD4] px-5 py-5 dark:border-[#2B332B]">
          {/* Subject & Course Code */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Subject Name</span>
              <input
                type="text"
                value={cover.subjectName}
                onChange={(e) => onUpdateCover({ subjectName: e.target.value })}
                placeholder="e.g. Data Structures & Algorithms"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Course Code</span>
              <input
                type="text"
                value={cover.courseCode}
                onChange={(e) => onUpdateCover({ courseCode: e.target.value })}
                placeholder="e.g. 2CS301CC24"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 font-mono text-sm uppercase text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
          </div>

          {/* Submission Type & Month/Year */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Document Type</span>
              <select
                value={cover.submissionType}
                onChange={(e) =>
                  onUpdateCover({ submissionType: e.target.value as SubmissionType })
                }
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              >
                {SUBMISSION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Month &amp; Year</span>
              <input
                type="text"
                value={cover.monthYear}
                onChange={(e) => onUpdateCover({ monthYear: e.target.value })}
                placeholder="e.g. February 2025"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
          </div>

          {/* Topic / Report Title */}
          <label className="block">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
              Topic / Report Title{" "}
              <span className="font-normal text-[#848A80] dark:text-[#6E786A]">(optional for Lab File)</span>
            </span>
            <input
              type="text"
              value={cover.reportTitle}
              onChange={(e) => onUpdateCover({ reportTitle: e.target.value })}
              placeholder='e.g. Chernobyl Disaster or Searching & Sorting Lab'
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
          </label>

          {/* Students List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
                Submitted By (Student &amp; Roll No)
              </span>
              <button
                type="button"
                onClick={onAddStudent}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#495E40] hover:text-[#273621] dark:text-[#A9C496] dark:hover:text-[#C7D9B7] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Member
              </button>
            </div>

            {cover.students.map((student, index) => (
              <div key={student.id} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  value={student.name}
                  onChange={(e) => onUpdateStudent(student.id, { name: e.target.value })}
                  placeholder={`Student ${index + 1} Name`}
                  className="col-span-7 border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                />
                <input
                  type="text"
                  value={student.rollNumber}
                  onChange={(e) =>
                    onUpdateStudent(student.id, { rollNumber: e.target.value })
                  }
                  placeholder="24BCE282"
                  className="col-span-4 border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 font-mono text-sm uppercase text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
                />
                <button
                  type="button"
                  onClick={() => onRemoveStudent(student.id)}
                  disabled={cover.students.length === 1}
                  aria-label="Remove student"
                  className="col-span-1 flex items-center justify-center border border-[#DFDDD4] text-[#5A6156] transition hover:bg-[#F3F2EC] disabled:opacity-35 dark:border-[#2B332B] dark:text-[#A2ACA0] dark:hover:bg-[#1C211C] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Faculty Guide + Optional Logo */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Faculty Guide</span>
              <input
                type="text"
                value={cover.facultyGuide}
                onChange={(e) => onUpdateCover({ facultyGuide: e.target.value })}
                placeholder="e.g. Prof. Ananya Patel"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none transition focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>

            <div>
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">
                University Logo{" "}
                <span className="font-normal text-[#848A80] dark:text-[#6E786A]">(optional override)</span>
              </span>
              <label className="mt-1 flex cursor-pointer items-center justify-between border border-dashed border-[#C7C4B8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#5A6156] transition hover:border-[#495E40] hover:text-[#161815] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#A2ACA0] dark:hover:border-[#8FB37C] dark:hover:text-[#F1EFE8]">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <ImagePlus className="h-3.5 w-3.5 shrink-0" />
                  {logoStatus || (cover.logoDataUrl ? "Custom logo active" : "Upload institute logo")}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Institution & University Lines */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#EAE8E0] pt-3 dark:border-[#2B332B] sm:grid-cols-3">
            <label className="block">
              <span className="text-[11px] font-medium text-[#5A6156] dark:text-[#A2ACA0]">
                Department / Institute
              </span>
              <input
                type="text"
                value={cover.instituteName}
                onChange={(e) => onUpdateCover({ instituteName: e.target.value })}
                placeholder="INSTITUTE OF TECHNOLOGY"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2.5 py-1.5 text-xs uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-[#5A6156] dark:text-[#A2ACA0]">
                University Name
              </span>
              <input
                type="text"
                value={cover.universityName}
                onChange={(e) => onUpdateCover({ universityName: e.target.value })}
                placeholder="YOUR UNIVERSITY"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2.5 py-1.5 text-xs uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-[#5A6156] dark:text-[#A2ACA0]">
                City / Campus Line
              </span>
              <input
                type="text"
                value={cover.locationLine}
                onChange={(e) => onUpdateCover({ locationLine: e.target.value })}
                placeholder="CITY – POSTAL CODE"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-2.5 py-1.5 text-xs uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
          </div>
        </div>
      ) : null}
    </section>
  );
}
