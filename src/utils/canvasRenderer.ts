import {
  CAPTION_FONT_OPTIONS,
  FILTER_OPTIONS,
  FRAME_OPTIONS,
  LAYOUT_OPTIONS,
  STUDIO_LIGHT_OPTIONS,
} from '../constants/presets';
import {
  CaptionFontId,
  CustomFrameDesign,
  FilterId,
  FrameId,
  LayoutId,
  StickerId,
  StudioLightId,
} from '../types/photobooth';

interface RenderStripOptions {
  photos: (string | null)[];
  layoutId: LayoutId;
  filterId: FilterId;
  frameId: FrameId;
  stickerId: StickerId;
  studioLightId?: StudioLightId;
  captionFontId?: CaptionFontId;
  customFrame?: CustomFrameDesign | null;
  caption: string;
  showDateStamp: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  cssFilter: string,
  tintOverlay: string
) {
  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.save();
  ctx.filter = cssFilter === 'none' ? 'none' : cssFilter;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();

  if (tintOverlay && tintOverlay !== 'transparent') {
    ctx.save();
    ctx.fillStyle = tintOverlay;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.restore();
  }
}

function clipHeartPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  const topCurveHeight = h * 0.3;
  ctx.moveTo(x + w / 2, y + topCurveHeight);
  ctx.bezierCurveTo(x + w / 2, y, x, y, x, y + topCurveHeight);
  ctx.bezierCurveTo(x, y + (h + topCurveHeight) / 2, x + w / 2, y + h * 0.85, x + w / 2, y + h);
  ctx.bezierCurveTo(
    x + w / 2,
    y + h * 0.85,
    x + w,
    y + (h + topCurveHeight) / 2,
    x + w,
    y + topCurveHeight
  );
  ctx.bezierCurveTo(x + w, y, x + w / 2, y, x + w / 2, y + topCurveHeight);
  ctx.closePath();
}

function drawScallopedLaceFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fillColor: string
) {
  ctx.save();
  ctx.fillStyle = fillColor;
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillRect(x, y, w, h);
  ctx.shadowColor = 'transparent';

  const r = 16;
  const step = 28;
  ctx.beginPath();
  for (let px = x + r; px <= x + w - r; px += step) {
    ctx.moveTo(px, y);
    ctx.arc(px, y, r, Math.PI, 0);
    ctx.moveTo(px, y + h);
    ctx.arc(px, y + h, r, 0, Math.PI);
  }
  for (let py = y + r; py <= y + h - r; py += step) {
    ctx.moveTo(x, py);
    ctx.arc(x, py, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.moveTo(x + w, py);
    ctx.arc(x + w, py, r, -Math.PI * 0.5, Math.PI * 0.5);
  }
  ctx.fill();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  for (let px = x + 22; px <= x + w - 22; px += 28) {
    ctx.beginPath();
    ctx.arc(px, y + 12, 3, 0, Math.PI * 2);
    ctx.arc(px, y + h - 12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let py = y + 22; py <= y + h - 22; py += 28) {
    ctx.beginPath();
    ctx.arc(x + 12, py, 3, 0, Math.PI * 2);
    ctx.arc(x + w - 12, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angleDeg: number,
  color = 'rgba(147, 197, 253, 0.55)'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.bezierCurveTo(-size * 0.5, -size * 0.35, -size, size * 0.15, 0, size * 0.85);
  ctx.bezierCurveTo(size, size * 0.15, size * 0.5, -size * 0.35, 0, size * 0.3);
  ctx.fill();
  ctx.restore();
}

function drawPetalFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  petalColor: string,
  centerColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalColor;
  const petals = 5;
  for (let i = 0; i < petals; i++) {
    const angle = (i * Math.PI * 2) / petals - Math.PI / 2;
    const px = Math.cos(angle) * (radius * 0.52);
    const py = Math.sin(angle) * (radius * 0.52);
    ctx.beginPath();
    ctx.ellipse(px, py, radius * 0.42, radius * 0.28, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = r * 0.3;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : inner;
    const x = Math.cos(angle) * rad;
    const y = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGinghamPattern(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const size = 28;
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(147, 197, 253, 0.48)';
  for (let x = 0; x < width; x += size * 2) {
    ctx.fillRect(x, 0, size, height);
  }
  for (let y = 0; y < height; y += size * 2) {
    ctx.fillRect(0, y, width, size);
  }

  ctx.fillStyle = 'rgba(59, 130, 246, 0.28)';
  for (let x = 0; x < width; x += size * 2) {
    for (let y = 0; y < height; y += size * 2) {
      ctx.fillRect(x, y, size, size);
    }
  }
}

export async function renderPhotoStripToDataUrl(options: RenderStripOptions): Promise<string> {
  const layout = LAYOUT_OPTIONS.find((l) => l.id === options.layoutId) || LAYOUT_OPTIONS[0];
  const filter = FILTER_OPTIONS.find((f) => f.id === options.filterId) || FILTER_OPTIONS[0];
  const frame = FRAME_OPTIONS.find((f) => f.id === options.frameId) || FRAME_OPTIONS[0];
  const studioLight =
    STUDIO_LIGHT_OPTIONS.find((l) => l.id === options.studioLightId) || STUDIO_LIGHT_OPTIONS[0];
  const captionFont =
    CAPTION_FONT_OPTIONS.find((f) => f.id === options.captionFontId) || CAPTION_FONT_OPTIONS[0];

  const loadedImages = await Promise.all(
    Array.from({ length: layout.shots }).map(async (_, idx) => {
      const src = options.photos[idx];
      if (!src) return null;
      try {
        return await loadImage(src);
      } catch {
        return null;
      }
    })
  );

  const customFrameImg = options.customFrame
    ? await loadImage(options.customFrame.imageDataUrl).catch(() => null)
    : null;

  // CUSTOM USER-UPLOADED DESIGN FRAME MODE
  if (options.customFrame && customFrameImg) {
    const outerPad = Math.max(24, options.customFrame.insetPadding * 2.5);
    const gap = 22;
    const footerHeight = options.customFrame.layerMode === 'overlay' ? 120 : 148;

    const slotWidth = layout.cols === 1 ? (layout.id === 'single' ? 740 : 540) : 440;
    const slotHeight = Math.round(slotWidth / layout.aspectRatio);

    const contentWidth = layout.cols * slotWidth + (layout.cols - 1) * gap;
    const contentHeight = layout.rows * slotHeight + (layout.rows - 1) * gap;

    const canvasWidth = contentWidth + outerPad * 2;
    const canvasHeight = contentHeight + outerPad * 2 + footerHeight;

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    if (options.customFrame.layerMode === 'background') {
      drawCoverImage(ctx, customFrameImg, 0, 0, canvasWidth, canvasHeight, 'none', 'transparent');
    }

    const isHeart = layout.id === 'strip-hearts';
    for (let i = 0; i < layout.shots; i++) {
      const col = i % layout.cols;
      const row = Math.floor(i / layout.cols);
      const x = outerPad + col * (slotWidth + gap);
      const y = outerPad + row * (slotHeight + gap);

      const img = loadedImages[i];
      ctx.save();
      if (isHeart) {
        clipHeartPath(ctx, x + 16, y, slotWidth - 32, slotHeight);
      } else {
        drawRoundedRect(ctx, x, y, slotWidth, slotHeight, 8);
      }
      ctx.clip();

      if (img) {
        drawCoverImage(
          ctx,
          img,
          x,
          y,
          slotWidth,
          slotHeight,
          filter.cssFilter,
          studioLight.tintOverlay
        );
      } else {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(x, y, slotWidth, slotHeight);
      }
      ctx.restore();
    }

    if (options.customFrame.layerMode === 'overlay') {
      ctx.drawImage(customFrameImg, 0, 0, canvasWidth, canvasHeight);
    }

    if (options.caption.trim()) {
      ctx.fillStyle = '#0B1226';
      ctx.textAlign = 'center';
      ctx.font = captionFont.canvasFont;
      ctx.fillText(options.caption.trim(), canvasWidth / 2, canvasHeight - 64);
    }

    if (options.showDateStamp) {
      const dateStr = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'center';
      ctx.font = '500 16px "JetBrains Mono", monospace';
      ctx.fillText(`PETAL PHOTO · ${dateStr.toUpperCase()}`, canvasWidth / 2, canvasHeight - 30);
    }

    return canvas.toDataURL('image/png', 0.96);
  }

  // SPECIAL LAYOUT 1: Gen-Z Split Postcard (2 Heart Cutouts on Left + 1 Scalloped Lace Frame on Right)
  if (options.layoutId === 'postcard-split') {
    const canvasWidth = 1280;
    const canvasHeight = 860;
    const halfW = canvasWidth / 2;

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    const leftBg = frame.pattern === 'split' ? frame.bgColor : '#FAF7F2';
    const rightBg =
      frame.secondaryBg || (frame.bgColor === '#FFFFFF' ? '#1638A6' : frame.bgColor);

    ctx.fillStyle = leftBg;
    ctx.fillRect(0, 0, halfW, canvasHeight);

    ctx.fillStyle = rightBg;
    ctx.fillRect(halfW, 0, halfW, canvasHeight);

    ctx.save();
    ctx.translate(halfW / 2, canvasHeight / 2);
    ctx.rotate((-7 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.fillRect(-185, -310, 370, 620);
    ctx.restore();

    const miniW = 350;
    const miniH = 620;
    const miniX = (halfW - miniW) / 2;
    const miniY = (canvasHeight - miniH) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(miniX, miniY, miniW, miniH);
    ctx.restore();

    ctx.strokeStyle = 'rgba(15,23,42,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(miniX, miniY, miniW, miniH);

    const heartSize = 246;
    const heartPositions = [
      { x: halfW / 2 - heartSize / 2, y: miniY + 34 },
      { x: halfW / 2 - heartSize / 2, y: miniY + miniH - heartSize - 34 },
    ];

    heartPositions.forEach((pos, idx) => {
      const img = loadedImages[idx];
      ctx.save();
      clipHeartPath(ctx, pos.x, pos.y, heartSize, heartSize - 18);
      ctx.clip();
      if (img) {
        drawCoverImage(
          ctx,
          img,
          pos.x,
          pos.y,
          heartSize,
          heartSize - 18,
          filter.cssFilter,
          studioLight.tintOverlay
        );
      } else {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(pos.x, pos.y, heartSize, heartSize - 18);
      }
      ctx.restore();
    });

    drawWashiTape(ctx, halfW / 2, canvasHeight / 2, 175, 26, 0, 'rgba(148, 163, 184, 0.35)');

    const laceW = 420;
    const laceH = 540;
    const laceX = halfW + (halfW - laceW) / 2;
    const laceY = (canvasHeight - laceH) / 2 + 24;
    drawScallopedLaceFrame(ctx, laceX, laceY, laceW, laceH, frame.laceColor);

    const photoPad = 48;
    const photoX = laceX + photoPad;
    const photoY = laceY + photoPad;
    const photoW = laceW - photoPad * 2;
    const photoH = laceH - photoPad * 2;

    const mainImg = loadedImages[2];
    if (mainImg) {
      drawCoverImage(
        ctx,
        mainImg,
        photoX,
        photoY,
        photoW,
        photoH,
        filter.cssFilter,
        studioLight.tintOverlay
      );
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }

    ctx.save();
    ctx.translate(halfW + halfW / 2, laceY + 12);
    ctx.rotate((-5 * Math.PI) / 180);
    ctx.fillStyle = frame.scriptColor;
    ctx.textAlign = 'center';
    ctx.font =
      options.captionFontId === 'mono'
        ? '600 32px "JetBrains Mono", monospace'
        : options.captionFontId === 'serif'
          ? 'italic 600 44px "Playfair Display", Georgia, serif'
          : options.captionFontId === 'handwritten'
            ? '700 54px "Caveat", cursive'
            : '400 72px "Sacramento", cursive';
    ctx.fillText(options.caption.trim() || 'besties club', 0, 0);
    ctx.restore();

    if (options.showDateStamp) {
      const dateStr = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      ctx.fillStyle = frame.mutedColor;
      ctx.textAlign = 'center';
      ctx.font = '500 16px "JetBrains Mono", monospace';
      ctx.fillText(
        `PETAL PHOTO · ${dateStr.toUpperCase()}`,
        halfW + halfW / 2,
        canvasHeight - 38
      );
    }

    return canvas.toDataURL('image/png', 0.96);
  }

  // SPECIAL LAYOUT 2: Scrapbook Y2K (3 tilted polaroid cards with washi tape)
  if (options.layoutId === 'scrapbook-3') {
    const canvasWidth = 760;
    const canvasHeight = 1320;

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    if (frame.pattern === 'gingham-blue') {
      drawGinghamPattern(ctx, canvasWidth, canvasHeight);
    } else if (frame.pattern === 'stripe-royal') {
      const stripeW = 24;
      for (let x = 0; x < canvasWidth; x += stripeW * 2) {
        ctx.fillStyle = '#EFF6FF';
        ctx.fillRect(x, 0, stripeW, canvasHeight);
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(x + stripeW, 0, stripeW, canvasHeight);
      }
    } else {
      ctx.fillStyle = frame.pattern === 'split' ? frame.secondaryBg || '#1638A6' : frame.bgColor;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    const cards = [
      { cx: canvasWidth / 2 - 22, cy: 250, rot: -4 },
      { cx: canvasWidth / 2 + 24, cy: 610, rot: 3.5 },
      { cx: canvasWidth / 2 - 14, cy: 970, rot: -2.5 },
    ];

    cards.forEach((card, i) => {
      const cardW = 490;
      const cardH = 340;
      const pad = 20;

      ctx.save();
      ctx.translate(card.cx, card.cy);
      ctx.rotate((card.rot * Math.PI) / 180);

      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
      ctx.shadowColor = 'transparent';

      const img = loadedImages[i];
      if (img) {
        drawCoverImage(
          ctx,
          img,
          -cardW / 2 + pad,
          -cardH / 2 + pad,
          cardW - pad * 2,
          cardH - pad * 2.4,
          filter.cssFilter,
          studioLight.tintOverlay
        );
      } else {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, cardH - pad * 2.4);
      }

      drawWashiTape(ctx, 0, -cardH / 2, 130, 26, i % 2 === 0 ? 5 : -5, 'rgba(96, 165, 250, 0.72)');
      ctx.restore();
    });

    const isDarkPaper =
      frame.bgColor === '#1D4ED8' || frame.bgColor === '#1E40AF' || frame.pattern === 'split';
    ctx.fillStyle = isDarkPaper ? '#FFFFFF' : frame.textColor;
    ctx.textAlign = 'center';
    ctx.font = captionFont.canvasFont;
    ctx.fillText(options.caption.trim() || 'petalphoto studio', canvasWidth / 2, canvasHeight - 92);

    if (options.showDateStamp) {
      const dateStr = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      ctx.fillStyle = isDarkPaper ? '#BFDBFE' : frame.mutedColor;
      ctx.font = '500 17px "JetBrains Mono", monospace';
      ctx.fillText(`PETAL PHOTO · ${dateStr.toUpperCase()}`, canvasWidth / 2, canvasHeight - 48);
    }

    return canvas.toDataURL('image/png', 0.96);
  }

  // STANDARD & HEART STRIPS + SINGLE SCALLOPED LACE FRAME
  const outerPad = 48;
  const gap = 24;
  const footerHeight = 152;

  const slotWidth = layout.cols === 1 ? (layout.id === 'single' ? 740 : 540) : 440;
  const slotHeight = Math.round(slotWidth / layout.aspectRatio);

  const contentWidth = layout.cols * slotWidth + (layout.cols - 1) * gap;
  const contentHeight = layout.rows * slotHeight + (layout.rows - 1) * gap;

  const extraSideSpace = options.stickerId === 'film-sprocket' ? 32 : 0;
  const canvasWidth = contentWidth + (outerPad + extraSideSpace) * 2;
  const canvasHeight = contentHeight + outerPad * 2 + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  if (frame.pattern === 'gingham-blue') {
    drawGinghamPattern(ctx, canvasWidth, canvasHeight);
  } else if (frame.pattern === 'stripe-royal') {
    const stripeW = 24;
    for (let x = 0; x < canvasWidth; x += stripeW * 2) {
      ctx.fillStyle = '#EFF6FF';
      ctx.fillRect(x, 0, stripeW, canvasHeight);
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(x + stripeW, 0, stripeW, canvasHeight);
    }
    ctx.fillStyle = '#1E3A8A';
    drawRoundedRect(
      ctx,
      outerPad - 14,
      outerPad - 14,
      canvasWidth - (outerPad - 14) * 2,
      canvasHeight - (outerPad - 14) * 2,
      8
    );
    ctx.fill();
  } else {
    ctx.fillStyle = frame.pattern === 'split' ? frame.secondaryBg || '#1638A6' : frame.bgColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  if (options.stickerId === 'film-sprocket') {
    const holeW = 14;
    const holeH = 22;
    const step = 46;
    ctx.fillStyle = '#050814';
    for (let y = 32; y < canvasHeight - 32; y += step) {
      drawRoundedRect(ctx, 18, y, holeW, holeH, 4);
      ctx.fill();
      drawRoundedRect(ctx, canvasWidth - 18 - holeW, y, holeW, holeH, 4);
      ctx.fill();
    }
  }

  if (options.layoutId === 'single') {
    const x = outerPad + extraSideSpace;
    const y = outerPad;
    drawScallopedLaceFrame(ctx, x - 14, y - 14, slotWidth + 28, slotHeight + 28, frame.laceColor);
    const img = loadedImages[0];
    if (img) {
      drawCoverImage(
        ctx,
        img,
        x + 18,
        y + 18,
        slotWidth - 36,
        slotHeight - 36,
        filter.cssFilter,
        studioLight.tintOverlay
      );
    }
  } else {
    for (let i = 0; i < layout.shots; i++) {
      const col = i % layout.cols;
      const row = Math.floor(i / layout.cols);
      const x = outerPad + extraSideSpace + col * (slotWidth + gap);
      const y = outerPad + row * (slotHeight + gap);

      const img = loadedImages[i];
      ctx.save();
      if (options.layoutId === 'strip-hearts') {
        clipHeartPath(ctx, x + 16, y, slotWidth - 32, slotHeight);
      } else {
        drawRoundedRect(ctx, x, y, slotWidth, slotHeight, 8);
      }
      ctx.clip();

      if (img) {
        drawCoverImage(
          ctx,
          img,
          x,
          y,
          slotWidth,
          slotHeight,
          filter.cssFilter,
          studioLight.tintOverlay
        );
      } else {
        ctx.fillStyle = frame.borderColor;
        ctx.fillRect(x, y, slotWidth, slotHeight);
      }
      ctx.restore();

      const isDarkPaper =
        options.frameId === 'royal-blue' ||
        options.frameId === 'stripe-royal' ||
        options.frameId === 'royal-split' ||
        options.frameId === 'midnight-split';

      const stickerAccent = isDarkPaper ? '#FFFFFF' : '#1D4ED8';
      const stickerCenter = isDarkPaper ? '#FBBF24' : '#93C5FD';

      if (options.stickerId === 'petals') {
        drawPetalFlower(ctx, x + slotWidth - 32, y + 32, 18, stickerAccent, stickerCenter);
        if (i % 2 === 1) {
          drawPetalFlower(ctx, x + 28, y + slotHeight - 28, 13, stickerAccent, stickerCenter);
        }
      } else if (options.stickerId === 'hearts') {
        drawHeart(ctx, x + slotWidth - 28, y + 18, 16, isDarkPaper ? '#93C5FD' : '#2563EB');
      } else if (options.stickerId === 'stars') {
        drawFourPointStar(ctx, x + 26, y + 26, 14, stickerAccent);
        drawFourPointStar(ctx, x + slotWidth - 24, y + slotHeight - 24, 11, frame.mutedColor);
      }
    }
  }

  const footerStartY = outerPad + contentHeight + 58;
  const centerX = canvasWidth / 2;
  const isDarkFooter =
    frame.pattern === 'split' || options.frameId === 'royal-blue' || options.frameId === 'stripe-royal';

  ctx.fillStyle = isDarkFooter ? '#FFFFFF' : frame.textColor;
  ctx.textAlign = 'center';
  ctx.font = captionFont.canvasFont;
  const captionText =
    options.captionFontId === 'mono'
      ? (options.caption.trim() || 'petalphoto studio').toUpperCase()
      : options.caption.trim() || 'petalphoto studio';
  ctx.fillText(captionText, centerX, footerStartY + 18);

  if (options.showDateStamp) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    ctx.fillStyle = isDarkFooter ? '#BFDBFE' : frame.mutedColor;
    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillText(`PETAL PHOTO · ${dateStr.toUpperCase()}`, centerX, footerStartY + 58);
  }

  return canvas.toDataURL('image/png', 0.96);
}
