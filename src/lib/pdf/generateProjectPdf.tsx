import { pdf } from "@react-pdf/renderer";
import { resolveCoverLogoAsset } from "@/lib/export/exportHelpers";
import { renderArchitectureDiagramDataUrl } from "@/lib/image/renderArchitectureDiagram";
import { NirmaProjectPdfDocument } from "@/lib/pdf/NirmaProjectPdfDocument";
import { DEFAULT_PROJECT_TEMPLATE_OPTIONS, type ProjectReport } from "@/types/project";

/**
 * Compiles the Nirma Project / Case Study Report into a client-side PDF Blob.
 */
export async function generateProjectPdfBlob(report: ProjectReport): Promise<Blob> {
  const options = report.templateOptions ?? DEFAULT_PROJECT_TEMPLATE_OPTIONS;
  const logoAsset = await resolveCoverLogoAsset(report.cover.logoDataUrl);
  const flowSteps = report.sections.architectureFlow ?? [];
  const diagram =
    options.showArchitectureDiagram && flowSteps.length > 0
      ? renderArchitectureDiagramDataUrl(flowSteps)
      : null;

  const docElement = (
    <NirmaProjectPdfDocument
      report={report}
      logoDataUrl={logoAsset?.dataUrl}
      diagramDataUrl={diagram?.dataUrl}
    />
  );

  return pdf(docElement).toBlob();
}
