import { pdf } from "@react-pdf/renderer";
import { resolveCoverLogoAsset } from "@/lib/export/exportHelpers";
import { NirmaLabPdfDocument } from "@/lib/pdf/NirmaLabPdfDocument";
import type { LabProject } from "@/types/lab";

/**
 * Compiles the Nirma Lab Practical File into a client-side PDF Blob.
 */
export async function generateLabPdfBlob(project: LabProject): Promise<Blob> {
  const logoAsset = await resolveCoverLogoAsset(project.cover.logoDataUrl);
  const docElement = (
    <NirmaLabPdfDocument
      project={project}
      logoDataUrl={logoAsset?.dataUrl}
    />
  );

  return pdf(docElement).toBlob();
}
