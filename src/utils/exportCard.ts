import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// CR80 vertical card print dimensions in inches (2.125" x 3.375")
export const CR80_WIDTH_IN = 2.125;
export const CR80_HEIGHT_IN = 3.375;

// High-resolution export scale (4x on 320x508 -> 1280x2032 px)
const EXPORT_SCALE = 4;

/**
 * Captures a card DOM element as a high-resolution HTMLCanvasElement,
 * temporarily hiding editor-only guides and editable dashed hints.
 */
export async function captureCardCanvas(
  cardEl: HTMLElement,
  options: { flatCorners?: boolean } = {}
): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const guides = Array.from(cardEl.querySelectorAll<HTMLElement>('.editor-only-guide'));
  const previousDisplays = guides.map((el) => el.style.display);
  guides.forEach((el) => {
    el.style.display = 'none';
  });

  const hintEls = Array.from(cardEl.querySelectorAll<HTMLElement>('.editable-hint'));
  hintEls.forEach((el) => el.classList.remove('editable-hint'));

  const hadFlat = cardEl.classList.contains('export-flat');
  if (options.flatCorners && !hadFlat) {
    cardEl.classList.add('export-flat');
  }

  try {
    return await html2canvas(cardEl, {
      scale: EXPORT_SCALE,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#050506',
      logging: false,
      onclone: (clonedDoc) => {
        clonedDoc.documentElement.style.backgroundColor = '#050506';
        clonedDoc.body.style.backgroundColor = '#050506';
        clonedDoc.body.style.color = '#f8fafc';
      },
    });
  } finally {
    guides.forEach((el, idx) => {
      el.style.display = previousDisplays[idx] || '';
    });
    hintEls.forEach((el) => el.classList.add('editable-hint'));
    if (options.flatCorners && !hadFlat) {
      cardEl.classList.remove('export-flat');
    }
  }
}

function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports a single card side (Front or Back) as a CR80 print-ready PDF.
 */
export async function exportSingleCR80PDF(
  cardEl: HTMLElement,
  filename: string,
  flatCorners = false
): Promise<void> {
  const canvas = await captureCardCanvas(cardEl, { flatCorners });
  const imgData = canvas.toDataURL('image/png', 1.0);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: [CR80_WIDTH_IN, CR80_HEIGHT_IN],
    compress: false,
  });

  pdf.addImage(imgData, 'PNG', 0, 0, CR80_WIDTH_IN, CR80_HEIGHT_IN, undefined, 'FAST');
  pdf.save(filename);
}

/**
 * Exports Front (Page 1) and Back (Page 2) as a 2-page CR80 PDF.
 */
export async function exportCombinedCR80PDF(
  frontEl: HTMLElement,
  backEl: HTMLElement,
  filename: string,
  flatCorners = false
): Promise<void> {
  const [frontCanvas, backCanvas] = await Promise.all([
    captureCardCanvas(frontEl, { flatCorners }),
    captureCardCanvas(backEl, { flatCorners }),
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
    'FAST'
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
    'FAST'
  );

  pdf.save(filename);
}

/**
 * Exports an A4 print-shop sheet (8.27" x 11.69") placing Front & Back side-by-side
 * at exact CR80 physical dimensions (2.125" x 3.375") with precision crop marks.
 */
export async function exportA4PrintSheetPDF(
  frontEl: HTMLElement,
  backEl: HTMLElement,
  filename: string,
  employeeLabel: string
): Promise<void> {
  const [frontCanvas, backCanvas] = await Promise.all([
    captureCardCanvas(frontEl, { flatCorners: true }),
    captureCardCanvas(backEl, { flatCorners: true }),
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

  // Sheet header for print shop clarity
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

    // Top-left
    pdf.line(x - offset - markLen, y, x - offset, y);
    pdf.line(x, y - offset - markLen, x, y - offset);
    // Top-right
    pdf.line(x + w + offset, y, x + w + offset + markLen, y);
    pdf.line(x + w, y - offset - markLen, x + w, y - offset);
    // Bottom-left
    pdf.line(x - offset - markLen, y + h, x - offset, y + h);
    pdf.line(x, y + h + offset, x, y + h + offset + markLen);
    // Bottom-right
    pdf.line(x + w + offset, y + h, x + w + offset + markLen, y + h);
    pdf.line(x + w, y + h + offset, x + w, y + h + offset + markLen);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(113, 113, 122);
    pdf.text(label, x + w / 2, y + h + 0.34, { align: 'center' });
  };

  // Front Card
  pdf.addImage(
    frontCanvas.toDataURL('image/png', 1.0),
    'PNG',
    startX,
    startY,
    CR80_WIDTH_IN,
    CR80_HEIGHT_IN,
    undefined,
    'FAST'
  );
  drawCropMarks(startX, startY, CR80_WIDTH_IN, CR80_HEIGHT_IN, 'FRONT SIDE');

  // Back Card
  const backX = startX + CR80_WIDTH_IN + gapX;
  pdf.addImage(
    backCanvas.toDataURL('image/png', 1.0),
    'PNG',
    backX,
    startY,
    CR80_WIDTH_IN,
    CR80_HEIGHT_IN,
    undefined,
    'FAST'
  );
  drawCropMarks(backX, startY, CR80_WIDTH_IN, CR80_HEIGHT_IN, 'BACK SIDE');

  // Folding / Alignment Center Line
  pdf.setDrawColor(161, 161, 170);
  pdf.setLineWidth(0.006);
  const centerX = startX + CR80_WIDTH_IN + gapX / 2;
  pdf.line(centerX, startY - 0.15, centerX, startY + CR80_HEIGHT_IN + 0.15);

  pdf.save(filename);
}

/**
 * Exports a single card side as a high-resolution PNG (4x scale).
 */
export async function exportSinglePNG(cardEl: HTMLElement, filename: string): Promise<void> {
  const canvas = await captureCardCanvas(cardEl);
  triggerDownload(canvas.toDataURL('image/png', 1.0), filename);
}

/**
 * Exports Front & Back combined side-by-side into one high-resolution PNG.
 */
export async function exportCombinedPNG(
  frontEl: HTMLElement,
  backEl: HTMLElement,
  filename: string
): Promise<void> {
  const [frontCanvas, backCanvas] = await Promise.all([
    captureCardCanvas(frontEl),
    captureCardCanvas(backEl),
  ]);

  const padding = 96;
  const gap = 80;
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

  triggerDownload(composite.toDataURL('image/png', 1.0), filename);
}
