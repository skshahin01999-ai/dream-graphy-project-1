import { CardProfile } from '../types/card';

// 5x of 320x508 design units -> 1600x2540 px (~750 DPI at CR80 2.125" x 3.375")
const DESIGN_W = 320;
const DESIGN_H = 508;
const HD_SCALE = 5;

export interface RenderAssets {
  croppedPhotoUrl: string | null;
  qrUrl: string | null;
  cameraAssetUrl: string | null;
}

function loadImg(src: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function ensureCardFontsLoaded(): Promise<void> {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('700 30px "Cormorant Garamond"'),
      document.fonts.load('400 22px "Great Vibes"'),
      document.fonts.load('500 12px "Hind Siliguri"'),
      document.fonts.load('700 15px "Plus Jakarta Sans"'),
      document.fonts.load('500 10px "JetBrains Mono"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed even if a remote font fails in offline mode
  }
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function createGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#fff7cc');
  g.addColorStop(0.28, '#f5c953');
  g.addColorStop(0.62, '#b07a12');
  g.addColorStop(1, '#fce38a');
  return g;
}

function createVerticalGoldTextGrad(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  yBottom: number
): CanvasGradient {
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  g.addColorStop(0, '#fff6c2');
  g.addColorStop(0.52, '#f5c953');
  g.addColorStop(1, '#b57e10');
  return g;
}

function drawCardBaseAndWaves(ctx: CanvasRenderingContext2D): void {
  // Obsidian studio background
  const bg = ctx.createRadialGradient(160, 178, 8, 160, 178, 310);
  bg.addColorStop(0, '#16130b');
  bg.addColorStop(0.68, '#09090a');
  bg.addColorStop(1, '#040405');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  const foilTop = createGoldGradient(ctx, 0, 0, 220, 150);

  // Top-left sweeping gold foil folds
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = foilTop;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(168, 0);
  ctx.bezierCurveTo(108, 24, 52, 58, 0, 138);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(125, 0);
  ctx.bezierCurveTo(74, 24, 34, 54, 0, 104);
  ctx.closePath();
  ctx.fill();

  // Top-left sweeping ribbon arcs
  ctx.strokeStyle = foilTop;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 122);
  ctx.bezierCurveTo(44, 58, 106, 24, 198, 0);
  ctx.stroke();

  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 152);
  ctx.bezierCurveTo(52, 78, 118, 34, 228, 0);
  ctx.stroke();

  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 86);
  ctx.bezierCurveTo(34, 42, 78, 18, 140, 0);
  ctx.stroke();

  // Bottom-right sweeping gold foil folds (mapped from 320x100 SVG anchored at y=408)
  const foilBottom = createGoldGradient(ctx, 150, 410, 320, 508);
  ctx.fillStyle = foilBottom;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.moveTo(168, 508);
  ctx.bezierCurveTo(226, 498, 278, 474, 320, 432);
  ctx.lineTo(320, 508);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(210, 508);
  ctx.bezierCurveTo(256, 496, 292, 476, 320, 448);
  ctx.lineTo(320, 508);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = foilBottom;
  ctx.globalAlpha = 0.88;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(152, 508);
  ctx.bezierCurveTo(222, 500, 276, 474, 320, 430);
  ctx.stroke();

  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(192, 508);
  ctx.bezierCurveTo(246, 496, 288, 476, 320, 446);
  ctx.stroke();
  ctx.restore();
}

function drawInnerGoldFrame(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  drawRoundedRectPath(ctx, 9, 9, 302, 490, 8);
  ctx.strokeStyle = 'rgba(245, 201, 83, 0.62)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawApertureAndHeader(ctx: CanvasRenderingContext2D, profile: CardProfile): void {
  const cx = 160;
  // Viewfinder brackets + 6-blade aperture logo centered at (160, 37)
  ctx.save();
  ctx.translate(cx - 21, 20);
  const scale = 42 / 64;
  ctx.scale(scale, scale);

  const gold = createGoldGradient(ctx, 0, 0, 64, 52);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'square';

  // 4 L-brackets
  const brackets: Array<[number, number, number, number, number, number]> = [
    [10, 12, 10, 4, 18, 4],
    [54, 12, 54, 4, 46, 4],
    [10, 40, 10, 48, 18, 48],
    [54, 40, 54, 48, 46, 48],
  ];
  for (const [x1, y1, x2, y2, x3, y3] of brackets) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  }

  // Outer aperture circle
  ctx.beginPath();
  ctx.arc(32, 26, 14.5, 0, Math.PI * 2);
  ctx.fillStyle = '#09090b';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(32, 26, 12.2, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();

  // 6 shutter cuts
  ctx.fillStyle = '#09090b';
  const cuts: Array<[number, number, number, number, number, number]> = [
    [32, 14, 38, 24, 29, 22],
    [42.4, 20, 36.5, 29.5, 34.5, 21],
    [42.4, 32, 30.5, 32, 36.5, 25.5],
    [32, 38, 26, 28, 35, 30],
    [21.6, 32, 27.5, 22.5, 29.5, 31],
    [21.6, 20, 33.5, 20, 27.5, 26.5],
  ];
  for (const [a, b, c, d, e, f] of cuts) {
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(c, d);
    ctx.lineTo(e, f);
    ctx.closePath();
    ctx.fill();
  }

  // Center iris
  ctx.beginPath();
  ctx.arc(32, 26, 4.8, 0, Math.PI * 2);
  ctx.fillStyle = '#09090b';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.restore();

  // Brand Title: DreamGraphy
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 30px "Cormorant Garamond", "Cinzel", Georgia, serif';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = createVerticalGoldTextGrad(ctx, 56, 84);
  ctx.fillText(profile.brandName || 'DreamGraphy', cx, 80);
  ctx.restore();

  // Tagline flanked with horizontal gradient lines
  const tagline = profile.brandTagline || 'Capture your stories.';
  ctx.save();
  ctx.font = '400 16px "Great Vibes", cursive';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tagWidth = ctx.measureText(tagline).width;
  const lineStartL = 34;
  const lineEndL = Math.max(lineStartL + 10, cx - tagWidth / 2 - 10);
  const lineStartR = Math.min(286 - 10, cx + tagWidth / 2 + 10);
  const lineEndR = 286;
  const lineY = 96;

  const gradL = ctx.createLinearGradient(lineStartL, lineY, lineEndL, lineY);
  gradL.addColorStop(0, 'rgba(245, 201, 83, 0)');
  gradL.addColorStop(1, 'rgba(245, 201, 83, 0.72)');
  ctx.strokeStyle = gradL;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(lineStartL, lineY);
  ctx.lineTo(lineEndL, lineY);
  ctx.stroke();

  const gradR = ctx.createLinearGradient(lineStartR, lineY, lineEndR, lineY);
  gradR.addColorStop(0, 'rgba(245, 201, 83, 0.72)');
  gradR.addColorStop(1, 'rgba(245, 201, 83, 0)');
  ctx.strokeStyle = gradR;
  ctx.beginPath();
  ctx.moveTo(lineStartR, lineY);
  ctx.lineTo(lineEndR, lineY);
  ctx.stroke();

  ctx.fillStyle = '#f5c953';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fillText(tagline, cx, lineY + 1);
  ctx.restore();
}

function drawGoldDiamondDivider(ctx: CanvasRenderingContext2D, y: number): void {
  ctx.save();
  const grad = ctx.createLinearGradient(34, y, 286, y);
  grad.addColorStop(0, 'rgba(245, 201, 83, 0)');
  grad.addColorStop(0.5, '#f5c953');
  grad.addColorStop(1, 'rgba(245, 201, 83, 0)');

  ctx.strokeStyle = grad;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(34, y);
  ctx.lineTo(152, y);
  ctx.moveTo(168, y);
  ctx.lineTo(286, y);
  ctx.stroke();

  ctx.translate(160, y);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = '#f5c953';
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fff2ad';
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();
}

function drawDetailVectorIcon(
  ctx: CanvasRenderingContext2D,
  type: 'id' | 'phone' | 'blood' | 'pin',
  x: number,
  y: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const s = 13 / 24;
  ctx.scale(s, s);
  ctx.strokeStyle = '#f5c953';
  ctx.fillStyle = '#f5c953';
  ctx.lineWidth = 2;

  if (type === 'id') {
    drawRoundedRectPath(ctx, 3, 4, 18, 16, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9, 11, 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, 10);
    ctx.lineTo(18, 10);
    ctx.moveTo(14, 14);
    ctx.lineTo(18, 14);
    ctx.moveTo(6.5, 16);
    ctx.quadraticCurveTo(9, 14.3, 11.5, 16);
    ctx.stroke();
  } else if (type === 'phone') {
    const p = new Path2D(
      'M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z'
    );
    ctx.fill(p);
  } else if (type === 'blood') {
    const p = new Path2D(
      'M12 2.5C12 2.5 5.5 10.2 5.5 14.5a6.5 6.5 0 0013 0C18.5 10.2 12 2.5 12 2.5z'
    );
    ctx.fill(p);
  } else if (type === 'pin') {
    const p = new Path2D(
      'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z'
    );
    ctx.fill(p);
  }
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function renderFrontCardToCanvas(
  profile: CardProfile,
  assets: RenderAssets
): Promise<HTMLCanvasElement> {
  await ensureCardFontsLoaded();
  const [photoImg, cameraImg] = await Promise.all([
    loadImg(assets.croppedPhotoUrl || profile.photoDataUrl),
    profile.showCameraBg ? loadImg(assets.cameraAssetUrl) : Promise.resolve(null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = DESIGN_W * HD_SCALE;
  canvas.height = DESIGN_H * HD_SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D context');

  ctx.scale(HD_SCALE, HD_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  drawCardBaseAndWaves(ctx);
  drawApertureAndHeader(ctx, profile);

  // Photorealistic DSLR Camera peeking on right
  if (cameraImg) {
    ctx.drawImage(cameraImg, 154, 102, 158, 158);
  }

  // Photo Frame (centered slightly left: x=84, y=114, 126x126)
  const px = 84;
  const py = 114;
  const pw = 126;
  const ph = 126;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  drawRoundedRectPath(ctx, px, py, pw, ph, 9);
  ctx.fillStyle = createGoldGradient(ctx, px, py, px + pw, py + ph);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, px + 2, py + 2, pw - 4, ph - 4, 7);
  ctx.fillStyle = '#0d0d0f';
  ctx.fill();
  ctx.clip();

  if (photoImg) {
    // Cover-fit if raw image
    const imgAspect = photoImg.naturalWidth / photoImg.naturalHeight;
    const frameAspect = (pw - 4) / (ph - 4);
    let dw = pw - 4;
    let dh = ph - 4;
    if (imgAspect > frameAspect) {
      dw = dh * imgAspect;
    } else {
      dh = dw / imgAspect;
    }
    const dx = px + 2 + (pw - 4 - dw) / 2;
    const dy = py + 2 + (ph - 4 - dh) / 2;
    ctx.drawImage(photoImg, dx, dy, dw, dh);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f5c953';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PHOTO', px + pw / 2, py + ph / 2 - 6);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '500 8.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PLACEHOLDER', px + pw / 2, py + ph / 2 + 8);
  }
  ctx.restore();

  // Employee Name
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 14.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillText((profile.employeeName || '').toUpperCase(), 160, 260, 280);
  ctx.restore();

  // Pointed Chevron Gold Ribbon (y: 267 -> 291)
  ctx.save();
  const rx = 14;
  const ry = 267;
  const rw = 292;
  const rh = 24;

  // Flanking gold lines
  ctx.strokeStyle = 'rgba(212, 166, 58, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rx, ry + 12);
  ctx.lineTo(rx + 14, ry + 12);
  ctx.moveTo(rx + rw - 14, ry + 12);
  ctx.lineTo(rx + rw, ry + 12);
  ctx.stroke();

  const ribGrad = ctx.createLinearGradient(rx, ry, rx + rw, ry);
  ribGrad.addColorStop(0, '#b07c14');
  ribGrad.addColorStop(0.22, '#fde68a');
  ribGrad.addColorStop(0.5, '#f5c953');
  ribGrad.addColorStop(0.78, '#fde68a');
  ribGrad.addColorStop(1, '#b07c14');

  ctx.beginPath();
  ctx.moveTo(rx + 14, ry + 2);
  ctx.lineTo(rx + rw - 14, ry + 2);
  ctx.lineTo(rx + rw - 5, ry + 12);
  ctx.lineTo(rx + rw - 14, ry + rh - 2);
  ctx.lineTo(rx + 14, ry + rh - 2);
  ctx.lineTo(rx + 5, ry + 12);
  ctx.closePath();
  ctx.fillStyle = ribGrad;
  ctx.fill();
  ctx.strokeStyle = '#fff3b8';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111111';
  ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((profile.role || '').toUpperCase(), 160, ry + 12.5, 240);
  ctx.restore();

  // Details Box (y: 300..422)
  const bx = 22;
  const by = 300;
  const bw = 276;
  const bh = 116;
  ctx.save();
  drawRoundedRectPath(ctx, bx, by, bw, bh, 6);
  ctx.fillStyle = 'rgba(12, 12, 14, 0.48)';
  ctx.fill();

  ctx.strokeStyle = 'rgba(245, 201, 83, 0.25)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(bx + 4, by);
  ctx.lineTo(bx + bw - 4, by);
  ctx.moveTo(bx + 4, by + bh);
  ctx.lineTo(bx + bw - 4, by + bh);
  ctx.stroke();

  const rows: Array<{
    icon: 'id' | 'phone' | 'blood' | 'pin';
    label: string;
    value: string;
  }> = [
    { icon: 'id', label: 'ID NO', value: profile.idNumber },
    { icon: 'phone', label: 'CONTACT', value: profile.contact },
    { icon: 'blood', label: 'BLOOD', value: profile.bloodGroup },
    { icon: 'pin', label: 'LOCATION', value: profile.location },
  ];

  rows.forEach((row, idx) => {
    const rowY = by + 20 + idx * 25;
    drawDetailVectorIcon(ctx, row.icon, bx + 11, rowY - 7);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '600 10.2px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#e4e4e7';
    ctx.fillText(row.label, bx + 33, rowY);

    ctx.fillStyle = '#d4d4d8';
    ctx.fillText(':', bx + 95, rowY);

    ctx.font = '500 10.2px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(row.value || '', bx + 106, rowY, bw - 114);
  });
  ctx.restore();

  // Front Footer Script + Optional Validity
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '400 22px "Great Vibes", cursive';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = createVerticalGoldTextGrad(ctx, 446, 474);
  ctx.fillText(profile.footerScript || 'Capture Your Stories', 160, 466);
  ctx.restore();

  if (profile.showValidity && profile.validThru) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '500 8px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(212, 212, 216, 0.85)';
    ctx.fillText(profile.validThru, 160, 480);
    ctx.restore();
  }

  drawInnerGoldFrame(ctx);
  return canvas;
}

export async function renderBackCardToCanvas(
  profile: CardProfile,
  assets: RenderAssets
): Promise<HTMLCanvasElement> {
  await ensureCardFontsLoaded();
  const activeQr = profile.qrMode === 'upload' ? profile.qrCustomDataUrl : assets.qrUrl;
  const [qrImg, cameraImg] = await Promise.all([
    loadImg(activeQr),
    profile.showCameraBg ? loadImg(assets.cameraAssetUrl) : Promise.resolve(null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = DESIGN_W * HD_SCALE;
  canvas.height = DESIGN_H * HD_SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D context');

  ctx.scale(HD_SCALE, HD_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  drawCardBaseAndWaves(ctx);
  drawApertureAndHeader(ctx, profile);

  // Gold Diamond Divider 1
  drawGoldDiamondDivider(ctx, 134);

  // Bengali Promo Message
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 12px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#f4f4f5';
  const msgLines = wrapTextLines(ctx, profile.backMessage || '', 264);
  const startMsgY = 176 - ((msgLines.length - 1) * 18) / 2;
  msgLines.forEach((line, idx) => {
    ctx.fillText(line, 160, startMsgY + idx * 18);
  });
  ctx.restore();

  // Gold Diamond Divider 2
  drawGoldDiamondDivider(ctx, 218);

  // Photorealistic DSLR Camera on right behind QR
  if (cameraImg) {
    ctx.save();
    ctx.globalAlpha = 0.94;
    ctx.drawImage(cameraImg, 180, 314, 136, 136);
    ctx.restore();
  }

  // QR Code Frame
  const qrSize = profile.showOfficialStrip ? 104 : 118;
  const qx = 160 - qrSize / 2;
  const qy = profile.showOfficialStrip ? 242 : 254;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  drawRoundedRectPath(ctx, qx, qy, qrSize, qrSize, 10);
  ctx.fillStyle = createGoldGradient(ctx, qx, qy, qx + qrSize, qy + qrSize);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, qx + 3, qy + 3, qrSize - 6, qrSize - 6, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  if (qrImg) {
    ctx.drawImage(qrImg, qx + 6, qy + 6, qrSize - 12, qrSize - 12);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111111';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('QR CODE', 160, qy + qrSize / 2 - 4);
    ctx.fillStyle = '#334155';
    ctx.font = '600 8px "Hind Siliguri", sans-serif';
    ctx.fillText('যেকোনো QR কোড', 160, qy + qrSize / 2 + 10);
  }
  ctx.restore();

  // QR Caption
  if (profile.qrCaption) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '500 9px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(profile.qrCaption, 160, qy + qrSize + 13);
    ctx.restore();
  }

  // Official Return Note + Signature Strip
  if (profile.showOfficialStrip) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '400 8px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
    ctx.fillStyle = '#d4d4d8';
    const noteLines = wrapTextLines(ctx, profile.returnNote || '', 162).slice(0, 3);
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, 26, 386 + idx * 10.5);
    });

    // Right Signature
    const sigX = 252;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '400 15px "Great Vibes", cursive';
    ctx.fillStyle = '#ffe48a';
    ctx.fillText(profile.signatureName || 'DreamGraphy', sigX, 398, 86);

    ctx.strokeStyle = 'rgba(245, 201, 83, 0.72)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(sigX - 41, 402);
    ctx.lineTo(sigX + 41, 402);
    ctx.stroke();

    ctx.font = '700 7px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#f5c953';
    ctx.fillText((profile.signatureTitle || 'Authorized Sign').toUpperCase(), sigX, 412, 84);
    ctx.restore();
  }

  // Bottom Script Brand: DreamGraphy
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '400 25px "Great Vibes", cursive';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = createVerticalGoldTextGrad(ctx, 444, 476);
  ctx.fillText(profile.brandName || 'DreamGraphy', 160, 468);
  ctx.restore();

  drawInnerGoldFrame(ctx);
  return canvas;
}
