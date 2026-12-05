/**
 * Renders an uploaded portrait image into a crisp 4x CR80 photo frame DataURL
 * (472x520 px for 118x130 frame) with exact zoom and pan offsets so preview
 * and html2canvas PDF/PNG exports match pixel-for-pixel.
 */
export async function renderCroppedPhotoDataUrl(
  src: string,
  zoom: number,
  offsetX: number,
  offsetY: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetW = 472;
      const targetH = 520;
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(src);
        return;
      }

      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 0, targetW, targetH);

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const frameAspect = targetW / targetH;
      let drawW: number;
      let drawH: number;

      if (imgAspect > frameAspect) {
        drawH = targetH * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = targetW * zoom;
        drawH = drawW / imgAspect;
      }

      const dx = (targetW - drawW) / 2 + offsetX * 4;
      const dy = (targetH - drawH) / 2 + offsetY * 4;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, drawW, drawH);

      resolve(canvas.toDataURL('image/png', 1.0));
    };
    img.onerror = () => reject(new Error('Failed to load portrait image'));
    img.src = src;
  });
}

/**
 * Processes the studio DSLR camera photo into a transparent, softly feathered PNG DataURL
 * so it blends seamlessly behind the Photo and QR frames in both live preview and PDF/PNG exports.
 */
export async function renderFeatheredCameraDataUrl(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const outSize = 560;
      const canvas = document.createElement('canvas');
      canvas.width = outSize;
      canvas.height = outSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(src);
        return;
      }

      // Focus tightly on the DSLR prism + large gold-ringed lens
      const sx = img.naturalWidth * 0.16;
      const sy = img.naturalHeight * 0.12;
      const sw = img.naturalWidth * 0.82;
      const sh = img.naturalHeight * 0.78;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outSize, outSize);

      const frame = ctx.getImageData(0, 0, outSize, outSize);
      const data = frame.data;
      const cx = outSize * 0.54;
      const cy = outSize * 0.52;
      const maxR = outSize * 0.5;

      for (let y = 0; y < outSize; y++) {
        for (let x = 0; x < outSize; x++) {
          const idx = (y * outSize + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const maxChan = Math.max(r, g, b);

          // Fade out pure pitch-black background cleanly while keeping dark glass & lens detail
          let bgAlpha = 1;
          if (maxChan < 14) {
            bgAlpha = maxChan / 14;
          }

          // Smooth radial edge fade so edges never show hard rectangular boundaries
          const dist = Math.hypot(x - cx, y - cy);
          let edgeAlpha = 1;
          if (dist > maxR * 0.72) {
            edgeAlpha = Math.max(0, 1 - (dist - maxR * 0.72) / (maxR * 0.28));
          }

          data[idx + 3] = Math.round(data[idx + 3] * bgAlpha * edgeAlpha);
        }
      }

      ctx.putImageData(frame, 0, 0);
      resolve(canvas.toDataURL('image/png', 1.0));
    };
    img.onerror = () => reject(new Error('Failed to load camera image'));
    img.src = src;
  });
}
