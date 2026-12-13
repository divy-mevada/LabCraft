import type { ArchitectureStep } from "@/types/project";

export interface DiagramAsset {
  dataUrl: string;
  width: number;
  height: number;
}

/**
 * Renders a crisp publication-grade System Architecture block diagram to a PNG dataUrl
 * so it embeds identically in the live preview, PDF, and Word (.docx) exports.
 */
export function renderArchitectureDiagramDataUrl(
  steps: ArchitectureStep[]
): DiagramAsset | null {
  if (typeof document === "undefined" || steps.length === 0) return null;

  const cols = steps.length <= 3 ? steps.length : Math.min(3, Math.ceil(steps.length / 2));
  const rows = Math.ceil(steps.length / cols);

  const width = 1280;
  const paddingX = 64;
  const paddingY = 58;
  const gapX = 54;
  const gapY = 56;
  const boxWidth = Math.floor((width - paddingX * 2 - gapX * (cols - 1)) / cols);
  const boxHeight = 132;
  const height = paddingY * 2 + rows * boxHeight + Math.max(0, rows - 1) * gapY;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Clean white sheet backdrop
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Subtle outer frame
  ctx.strokeStyle = "#DFDDD4";
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  const boxes = steps.map((step, idx) => {
    const row = Math.floor(idx / cols);
    const colInRow = idx % cols;
    // Snake layout for 2-row flow so arrows connect naturally
    const col = row % 2 === 1 ? cols - 1 - colInRow : colInRow;
    const x = paddingX + col * (boxWidth + gapX);
    const y = paddingY + row * (boxHeight + gapY);
    return { step, idx, x, y, row, col };
  });

  // Draw connecting arrows first
  ctx.strokeStyle = "#495E40";
  ctx.fillStyle = "#495E40";
  ctx.lineWidth = 2.5;

  for (let i = 0; i < boxes.length - 1; i += 1) {
    const a = boxes[i];
    const b = boxes[i + 1];

    if (a.row === b.row) {
      const goingRight = b.x > a.x;
      const startX = goingRight ? a.x + boxWidth : a.x;
      const endX = goingRight ? b.x : b.x + boxWidth;
      const midY = a.y + boxHeight / 2;

      ctx.beginPath();
      ctx.moveTo(startX, midY);
      ctx.lineTo(endX, midY);
      ctx.stroke();

      drawArrowHead(ctx, endX, midY, goingRight ? 0 : Math.PI);
    } else {
      const midX = a.x + boxWidth / 2;
      const startY = a.y + boxHeight;
      const endY = b.y;

      ctx.beginPath();
      ctx.moveTo(midX, startY);
      ctx.lineTo(b.x + boxWidth / 2, endY);
      ctx.stroke();

      drawArrowHead(ctx, b.x + boxWidth / 2, endY, Math.PI / 2);
    }
  }

  // Draw stage boxes
  for (const box of boxes) {
    const isStart = box.idx === 0;
    const isEnd = box.idx === boxes.length - 1;

    ctx.fillStyle = isStart ? "#273621" : isEnd ? "#0B0C0B" : "#FAF9F5";
    ctx.strokeStyle = isStart || isEnd ? "#0B0C0B" : "#495E40";
    ctx.lineWidth = 2;

    roundRect(ctx, box.x, box.y, boxWidth, boxHeight, 10);
    ctx.fill();
    ctx.stroke();

    // Stage badge
    ctx.fillStyle = isStart || isEnd ? "#C7D9B7" : "#5A6156";
    ctx.font = "600 16px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`STAGE 0${box.idx + 1}`, box.x + boxWidth / 2, box.y + 30);

    // Stage title
    ctx.fillStyle = isStart || isEnd ? "#FFFFFF" : "#161815";
    ctx.font = "bold 21px sans-serif";
    wrapCanvasText(
      ctx,
      box.step.label,
      box.x + boxWidth / 2,
      box.y + 62,
      boxWidth - 28,
      25,
      2
    );

    // Optional detail
    if (box.step.detail) {
      ctx.fillStyle = isStart || isEnd ? "#E2E8DC" : "#5A6156";
      ctx.font = "15px sans-serif";
      wrapCanvasText(
        ctx,
        box.step.detail,
        box.x + boxWidth / 2,
        box.y + 105,
        boxWidth - 24,
        18,
        1
      );
    }
  }

  return {
    dataUrl: canvas.toDataURL("image/png"),
    width,
    height,
  };
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
) {
  const size = 9;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size, -size * 0.65);
  ctx.lineTo(-size, size * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  lines.slice(0, maxLines).forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight);
  });
}
