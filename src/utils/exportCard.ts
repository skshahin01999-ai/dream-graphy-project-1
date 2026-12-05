import { jsPDF } from 'jspdf';
import { CardProfile } from '../types/card';
import {
  RenderAssets,
  renderBackCardToCanvas,
  renderFrontCardToCanvas,
} from './hdCardRenderer';

// CR80 vertical card print dimensions in inches (2.125" x 3.375")
export const CR80_WIDTH_IN = 2.125;
export const CR80_HEIGHT_IN = 3.375;

export interface ExportResult {
  blobUrl: string;
  filename: string;
}

function triggerBlobDownload(blob: Blob, filename: string): ExportResult {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }, 150);
  return { blobUrl, filename };
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG blob'));
      },
      'image/png',
      1.0
    );
  });
}

/**
 * Exports a single card side (Front or Back) as an uncompressed 750-DPI CR80 PDF.
 */
export async function exportSingleCR80PDF(
  side: 'front' | 'back',
  profile: CardProfile,
  assets: RenderAssets,
  filename: string
): Promise<ExportResult> {
  const canvas =
    side === 'front'
      ? await renderFrontCardToCanvas(profile, assets)
      : await renderBackCardToCanvas(profile, assets);

  const imgData = canvas.toDataURL('image/png', 1.0);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: [CR80_WIDTH_IN, CR80_HEIGHT_IN],
    compress: false,
  });

  pdf.addImage(imgData, 'PNG', 0, 0, CR80_WIDTH_IN, CR80_HEIGHT_IN, undefined, 'NONE');
  const blob = pdf.output('blob');
  return triggerBlobDownload(blob, filename);
}

/**
 * Exports Front (Page 1) and Back (Page 2) together in one ultra-HD 2-page CR80 PDF.
 */
export async function exportCombinedCR80PDF(
  profile: CardProfile,
  assets: RenderAssets,
  filename: string
): Promise<ExportResult> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderFrontCardToCanvas(profile, assets),
    renderBackCardToCanvas(profile, assets),
  ]);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: [CR80_WIDTH_IN, CR80_HEIGHT_IN],
    compress: false,
  });

  pdf.addImage(
    frontCanvas.toDataURL('image/png', 1.0),
    'PNG',
    0,
    0,
    CR80_WIDTH_IN,
    CR80_HEIGHT_IN,
    undefined,
    'NONE'
  );
  pdf.addPage([CR80_WIDTH_IN, CR80_HEIGHT_IN], 'portrait');
  pdf.addImage(
    backCanvas.toDataURL('image/png', 1.0),
    'PNG',
    0,
    0,
    CR80_WIDTH_IN,
    CR80_HEIGHT_IN,
    undefined,
    'NONE'
  );

  const blob = pdf.output('blob');
  return triggerBlobDownload(blob, filename);
}

/**
 * Exports an A4 print-shop sheet (8.27" x 11.69") placing Front & Back side-by-side
 * at exact CR80 physical dimensions (2.125" x 3.375") with precision crop marks.
 */
export async function exportA4PrintSheetPDF(
  profile: CardProfile,
  assets: RenderAssets,
  filename: string,
  employeeLabel: string
): Promise<ExportResult> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderFrontCardToCanvas(profile, assets),
    renderBackCardToCanvas(profile, assets),
  ]);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: 'a4',
    compress: false,
  });

  const pageWidth = 8.27;
  const gapX = 0.65;
  const totalRowWidth = CR80_WIDTH_IN * 2 + gapX;
  const startX = (pageWidth - totalRowWidth) / 2;
  const startY = 1.4;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(24, 24, 27);
  pdf.text('DreamGraphy — CR80 Print Sheet (A4)', startX, 0.72);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(82, 82, 91);
  pdf.text(
    `Employee: ${employeeLabel}  |  Card Size: 2.125" × 3.375" (54mm × 85.6mm)  |  Scale: 100% (Do Not Fit to Page)`,
    startX,
    0.94
  );

  const drawCropMarks = (x: number, y: number, w: number, h: number, label: string) => {
    const markLen = 0.16;
    const offset = 0.04;
    pdf.setDrawColor(63, 63, 70);
    pdf.setLineWidth(0.008);

    pdf.line(x - offset - markLen, y, x - offset, y);
    pdf.line(x, y - offset - markLen, x, y - offset);

    pdf.line(x + w + offset, y, x + w + offset + markLen, y);
    pdf.line(x + w, y - offset - markLen, x + w, y - offset);

    pdf.line(x - offset - markLen, y + h, x - offset, y + h);
    pdf.line(x, y + h + offset, x, y + h + offset + markLen);

    pdf.line(x + w + offset, y + h, x + w + offset + markLen, y + h);
    pdf.line(x + w, y + h + offset, x + w, y + h + offset + markLen);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(113, 113, 122);
    pdf.text(label, x + w / 2, y + h + 0.34, { align: 'center' });
  };

  pdf.addImage(
    frontCanvas.toDataURL('image/png', 1.0),
    'PNG',
    startX,
    startY,
    CR80_WIDTH_IN,
    CR80_HEIGHT_IN,
    undefined,
    'NONE'
  );
  drawCropMarks(startX, startY, CR80_WIDTH_IN, CR80_HEIGHT_IN, 'FRONT SIDE');

  const backX = startX + CR80_WIDTH_IN + gapX;
  pdf.addImage(
    backCanvas.toDataURL('image/png', 1.0),
    'PNG',
    backX,
    startY,
    CR80_WIDTH_IN,
    CR80_HEIGHT_IN,
    undefined,
    'NONE'
  );
  drawCropMarks(backX, startY, CR80_WIDTH_IN, CR80_HEIGHT_IN, 'BACK SIDE');

  pdf.setDrawColor(161, 161, 170);
  pdf.setLineWidth(0.006);
  const centerX = startX + CR80_WIDTH_IN + gapX / 2;
  pdf.line(centerX, startY - 0.15, centerX, startY + CR80_HEIGHT_IN + 0.15);

  const blob = pdf.output('blob');
  return triggerBlobDownload(blob, filename);
}

/**
 * Exports a single card side as an ultra-HD 1600x2540 PNG.
 */
export async function exportSinglePNG(
  side: 'front' | 'back',
  profile: CardProfile,
  assets: RenderAssets,
  filename: string
): Promise<ExportResult> {
  const canvas =
    side === 'front'
      ? await renderFrontCardToCanvas(profile, assets)
      : await renderBackCardToCanvas(profile, assets);
  const blob = await canvasToPngBlob(canvas);
  return triggerBlobDownload(blob, filename);
}

/**
 * Exports Front & Back combined side-by-side into one ultra-HD PNG.
 */
export async function exportCombinedPNG(
  profile: CardProfile,
  assets: RenderAssets,
  filename: string
): Promise<ExportResult> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderFrontCardToCanvas(profile, assets),
    renderBackCardToCanvas(profile, assets),
  ]);

  const padding = 120;
  const gap = 96;
  const composite = document.createElement('canvas');
  composite.width = frontCanvas.width + backCanvas.width + padding * 2 + gap;
  composite.height = Math.max(frontCanvas.height, backCanvas.height) + padding * 2;

  const ctx = composite.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, composite.width, composite.height);
  ctx.drawImage(frontCanvas, padding, padding);
  ctx.drawImage(backCanvas, padding + frontCanvas.width + gap, padding);

  const blob = await canvasToPngBlob(composite);
  return triggerBlobDownload(blob, filename);
}
