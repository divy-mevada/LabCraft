import type { NirmaCoverMetadata } from "@/types/cover";
import type { LabProject } from "@/types/lab";

export interface ResolvedImageAsset {
  dataUrl: string;
  bytes: Uint8Array;
  type: "jpg" | "png";
  width: number;
  height: number;
}

/**
 * Converts a base64 data URI into raw bytes and image format.
 */
export function dataUrlToImageAsset(
  dataUrl: string,
  width = 300,
  height = 180
): ResolvedImageAsset | null {
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
  if (!match) return null;

  const mimeSubtype = match[1].toLowerCase();
  const base64 = match[2];
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return {
    dataUrl,
    bytes,
    type: mimeSubtype === "png" ? "png" : "jpg",
    width,
    height,
  };
}

/**
 * Resolves the Nirma University logo from user upload or /public/assets/nirma-logo.(jpg|png).
 * Returns null gracefully if no asset is present yet.
 */
export async function resolveCoverLogoAsset(
  logoDataUrl?: string
): Promise<ResolvedImageAsset | null> {
  if (logoDataUrl) {
    return dataUrlToImageAsset(logoDataUrl, 240, 140);
  }

  for (const candidate of ["/assets/nirma-logo.jpg", "/assets/nirma-logo.png"]) {
    try {
      const response = await fetch(candidate);
      if (!response.ok) continue;

      const blob = await response.blob();
      const buffer = await blob.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const isPng = candidate.endsWith(".png") || blob.type.includes("png");
      const dataUrl = await blobToDataUrl(blob);

      return {
        dataUrl,
        bytes,
        type: isPng ? "png" : "jpg",
        width: 240,
        height: 140,
      };
    } catch {
      // Ignore missing optional local asset
    }
  }

  return null;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read blob as data URL."));
    };
    reader.onerror = () => reject(new Error("FileReader error."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Builds practical lab download filename in "{rollnum}_prac{no}_{subject}.{ext}" format.
 */
export function buildLabExportFilename(
  project: LabProject,
  ext: "pdf" | "docx"
): string {
  const { cover, practicals } = project;
  const rollnum = sanitizeSlug(cover.students[0]?.rollNumber) || "student";
  const subject =
    sanitizeSlug(cover.subjectName) ||
    sanitizeSlug(cover.courseCode) ||
    "subject";

  let pracNo = "0";
  if (practicals.length === 1) {
    pracNo = String(practicals[0].order);
  } else if (practicals.length > 1) {
    const first = practicals[0].order;
    const last = practicals[practicals.length - 1].order;
    pracNo = `${first}-${last}`;
  }

  return `${rollnum}_prac${pracNo}_${subject}.${ext}`;
}

/**
 * Builds a clean academic download filename for Project / Case Study reports.
 */
export function buildProjectExportFilename(
  cover: NirmaCoverMetadata,
  ext: "pdf" | "docx"
): string {
  const title =
    sanitizeSlug(cover.reportTitle) ||
    sanitizeSlug(cover.courseCode) ||
    sanitizeSlug(cover.subjectName) ||
    "ProjectReport";
  const roll = sanitizeSlug(cover.students[0]?.rollNumber) || "student";
  return `${title.slice(0, 36)}_${roll}_Report.${ext}`;
}

function sanitizeSlug(value?: string): string {
  if (!value) return "";
  return value
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Triggers a browser download for a generated Blob.
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
