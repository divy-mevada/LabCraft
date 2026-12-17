"use client";

import { useState, type FormEvent } from "react";
import { Loader2, LogOut, Save, User, X } from "lucide-react";
import type { UserProfile } from "@/types/template";

interface ProfileSettingsModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onProfileSaved: (updated: UserProfile) => void;
  onApplyToCover: (profile: UserProfile) => void;
  onSignOut: () => Promise<void>;
  onNotice: (message: string) => void;
}

export function ProfileSettingsModal({
  open,
  profile,
  onClose,
  onProfileSaved,
  onApplyToCover,
  onSignOut,
  onNotice,
}: ProfileSettingsModalProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [rollNumber, setRollNumber] = useState(profile.rollNumber);
  const [department, setDepartment] = useState(profile.department);
  const [universityName, setUniversityName] = useState(profile.universityName);
  const [cityLine, setCityLine] = useState(profile.cityLine);
  const [isSaving, setIsSaving] = useState(false);

  if (!open) return null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          rollNumber,
          department,
          universityName,
          cityLine,
        }),
      });
      const data = (await res.json()) as { profile?: UserProfile; error?: string };
      if (!res.ok || !data.profile) {
        onNotice(data.error || "Could not update profile.");
        return;
      }
      onProfileSaved(data.profile);
      onNotice("Saved student profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0C0B]/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-[460px] border border-[#DFDDD4] bg-white p-6 shadow-2xl dark:border-[#2B332B] dark:bg-[#151915]">
        <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3.5 dark:border-[#2B332B]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#273621] text-white dark:bg-[#495E40]">
              <User className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-medium text-[#161815] dark:text-[#F1EFE8]">Student Profile</h2>
              <p className="font-mono text-[11px] text-[#5A6156] dark:text-[#A2ACA0]">{profile.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="p-1 text-[#5A6156] hover:text-[#161815] dark:text-[#A2ACA0] dark:hover:text-[#F1EFE8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-sm text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Roll Number</span>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="24CS042"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 font-mono text-sm uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">Department / Institute</span>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="DEPARTMENT OF COMPUTER SCIENCE"
              className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-xs uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">University</span>
              <input
                type="text"
                value={universityName}
                onChange={(e) => setUniversityName(e.target.value)}
                placeholder="YOUR UNIVERSITY"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-xs uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#5A6156] dark:text-[#A2ACA0]">City / Campus</span>
              <input
                type="text"
                value={cityLine}
                onChange={(e) => setCityLine(e.target.value)}
                placeholder="CITY – POSTAL CODE"
                className="mt-1 w-full border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-2 text-xs uppercase text-[#161815] outline-none focus:border-[#495E40] focus:bg-white dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:placeholder:text-[#6E786A] dark:focus:border-[#8FB37C] dark:focus:bg-[#151915]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DFDDD4] pt-4 dark:border-[#2B332B]">
            <button
              type="button"
              onClick={() => {
                onApplyToCover({
                  ...profile,
                  fullName,
                  rollNumber,
                  department,
                  universityName,
                  cityLine,
                });
                onNotice("Applied profile info to current cover.");
                onClose();
              }}
              className="border border-[#DFDDD4] bg-[#F3F2EC] px-3 py-2 text-xs font-medium text-[#161815] hover:bg-[#EAE8E0] dark:border-[#2B332B] dark:bg-[#1C211C] dark:text-[#F1EFE8] dark:hover:bg-[#232922] cursor-pointer"
            >
              Fill Current Cover
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 bg-[#0B0C0B] px-4 py-2 text-xs font-medium text-white hover:bg-[#232722] disabled:opacity-50 dark:bg-[#E7ECE1] dark:text-[#0B0C0B] dark:hover:bg-white cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Profile
            </button>
          </div>
        </form>

        <div className="mt-4 flex justify-end border-t border-[#EAE8E0] pt-3 dark:border-[#2B332B]">
          <button
            type="button"
            onClick={() => {
              void onSignOut().then(() => {
                onNotice("Signed out.");
                onClose();
              });
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#991B1B] hover:opacity-75 dark:text-[#FCA5A5] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
