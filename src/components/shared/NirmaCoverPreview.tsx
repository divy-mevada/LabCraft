"use client";

import { useEffect, useRef, useState } from "react";
import type { NirmaCoverMetadata } from "@/types/cover";

interface NirmaCoverPreviewProps {
  cover: NirmaCoverMetadata;
  compact?: boolean;
}

/**
 * Live A4 preview replicating the Nirma University double-bordered serif cover page.
 */
export function NirmaCoverPreview({ cover, compact = false }: NirmaCoverPreviewProps) {
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const logoSrc = cover.logoDataUrl || "/assets/nirma-logo.jpg";
  const logoLoadFailed = failedLogoSrc === logoSrc;

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setFailedLogoSrc(logoSrc);
    }
  }, [logoSrc]);
  const filledStudents = cover.students.filter(
    (s) => s.name.trim() || s.rollNumber.trim()
  );

  return (
    <div
      className={`bg-white text-[#111111] shadow-[0_24px_60px_-20px_rgba(11,12,11,0.32)] select-none ${
        compact ? "p-2.5 text-[10px]" : "p-4 sm:p-5"
      }`}
      style={{
        aspectRatio: "210 / 297",
        fontFamily: 'var(--font-serif-academic), "Times New Roman", Times, serif',
      }}
    >
      {/* Outer + Inner Double Border matching Nirma Cover Spec */}
      <div className="h-full w-full border-[2px] border-[#111111] p-[3px]">
        <div
          className={`flex h-full w-full flex-col items-center justify-between border border-[#111111] text-center ${
            compact ? "px-4 py-5" : "px-8 py-9 sm:px-11 sm:py-12"
          }`}
        >
          {/* Top: Subject & Course Code */}
          <div className="space-y-0.5">
            <p
              className={`font-bold tracking-tight ${
                compact ? "text-[11px]" : "text-[17px] sm:text-[19px]"
              }`}
            >
              {cover.subjectName.trim() || "Subject Name"}
            </p>
            <p
              className={`font-bold uppercase tracking-wide ${
                compact ? "text-[10px]" : "text-[15px] sm:text-[17px]"
              }`}
            >
              {cover.courseCode.trim() || "COURSE CODE"}
            </p>
          </div>

          {/* Document Type & Optional Topic Title */}
          <div className={compact ? "space-y-1.5" : "space-y-3"}>
            <p
              className={`font-bold uppercase tracking-[0.04em] ${
                compact ? "text-[12px]" : "text-[19px] sm:text-[22px]"
              }`}
            >
              {cover.submissionType || "LAB PRACTICAL FILE"}
            </p>

            {cover.reportTitle.trim() ? (
              <>
                <p
                  className={`font-bold uppercase ${
                    compact ? "text-[8px]" : "text-[12px]"
                  }`}
                >
                  ON
                </p>
                <p
                  className={`font-normal leading-snug ${
                    compact ? "text-[11px]" : "text-[18px] sm:text-[20px]"
                  }`}
                >
                  “{cover.reportTitle.trim()}”
                </p>
              </>
            ) : null}
          </div>

          {/* Submitted By */}
          <div className={compact ? "space-y-1" : "space-y-2"}>
            <p
              className={`font-bold ${
                compact ? "text-[10px]" : "text-[15px] sm:text-[16px]"
              }`}
            >
              Submitted By
            </p>
            <div className="space-y-0.5">
              {filledStudents.length > 0 ? (
                filledStudents.map((student) => (
                  <p
                    key={student.id}
                    className={`font-bold ${
                      compact ? "text-[9.5px]" : "text-[14px] sm:text-[15px]"
                    }`}
                  >
                    {student.name.trim() || "Student Name"}
                    {student.rollNumber.trim()
                      ? ` (${student.rollNumber.trim()})`
                      : ""}
                  </p>
                ))
              ) : (
                <p
                  className={`font-bold text-[#737373] ${
                    compact ? "text-[9.5px]" : "text-[14px]"
                  }`}
                >
                  Student Name (Roll Number)
                </p>
              )}
            </div>
          </div>

          {/* Faculty Guide */}
          <div className={compact ? "space-y-0.5" : "space-y-1"}>
            <p
              className={`font-bold ${
                compact ? "text-[10px]" : "text-[15px] sm:text-[16px]"
              }`}
            >
              Faculty Guide:
            </p>
            <p
              className={`${
                compact ? "text-[9.5px]" : "text-[14px] sm:text-[15px]"
              } ${cover.facultyGuide.trim() ? "font-medium" : "text-[#737373]"}`}
            >
              {cover.facultyGuide.trim() || "Prof. Faculty Name"}
            </p>
          </div>

          {/* Nirma Logo + Institute Address */}
          <div className={`flex flex-col items-center ${compact ? "gap-1.5" : "gap-2.5"}`}>
            {!logoLoadFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                src={logoSrc}
                alt="Nirma University Institute of Technology"
                onError={() => setFailedLogoSrc(logoSrc)}
                className={`object-contain ${
                  compact ? "h-10 w-auto" : "h-16 sm:h-20 w-auto"
                }`}
              />
            ) : (
              <div className="flex flex-col items-center">
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  className={compact ? "h-8 w-8 text-[#273621]" : "h-12 w-12 text-[#273621]"}
                  aria-hidden="true"
                >
                  <path
                    d="M32 6L54 14V31C54 44.5 44.5 54 32 58C19.5 54 10 44.5 10 31V14L32 6Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    fill="#F3F2EC"
                  />
                  <path
                    d="M22 25H42M22 33H42M26 41H38"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
                <span
                  className={`mt-1 border border-[#111111] px-2 py-0.5 font-sans font-semibold uppercase tracking-widest text-[#111111] ${
                    compact ? "text-[5.5px]" : "text-[8px]"
                  }`}
                >
                  Academic Seal
                </span>
              </div>
            )}

            <div
              className={`leading-tight tracking-wide uppercase ${
                compact ? "text-[7.5px]" : "text-[12px] sm:text-[13px]"
              }`}
            >
              <p>{cover.instituteName}</p>
              <p>{cover.universityName}</p>
              <p>{cover.locationLine}</p>
            </div>
          </div>

          {/* Month & Year */}
          <p className={compact ? "text-[9px]" : "text-[13px] sm:text-[14px]"}>
            {cover.monthYear.trim() || "December 2026"}
          </p>
        </div>
      </div>
    </div>
  );
}
