import type { OutputImage } from "@/types/lab";

const MAX_IMAGE_WIDTH = 1400;
const JPEG_QUALITY = 0.82;

/**
 * Resizes and compresses a pasted or uploaded image File/Blob in the browser
 * so IndexedDB storage and generated PDF/DOCX documents remain fast and lightweight.
 */
export async function compressImageFile(file: File | Blob, name = "output.jpg"): Promise<OutputImage> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);
    const scale = img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize image canvas context.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    const sizeBytes = Math.round((dataUrl.length * 3) / 4);

    return {
      id: `img-${crypto.randomUUID()}`,
      name,
      dataUrl,
      width,
      height,
      sizeBytes,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image file."));
    img.src = src;
  });
}
