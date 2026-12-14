import { THEME_META } from '../data/presets';
import type { BackInkMode, ThemeId } from '../types';

export interface ThemeDrawContext {
  ctx: CanvasRenderingContext2D;
  trimW: number; // px (without bleed)
  trimH: number; // px (without bleed)
  bleedPx: number;
  borderPx: number;
  dpi: number;
}

function traceHollyLeafPath(
  ctx: CanvasRenderingContext2D,
  length: number,
  halfWidth: number
) {
  ctx.beginPath();
  ctx.moveTo(0, 0);

  // Upper margin: 3 sharp spine tips with deep concave holly scallops
  ctx.quadraticCurveTo(
    length * 0.11,
    -halfWidth * 0.28,
    length * 0.24,
    -halfWidth * 0.78
  );
  ctx.quadraticCurveTo(
    length * 0.39,
    -halfWidth * 0.34,
    length * 0.53,
    -halfWidth * 1.0
  );
  ctx.quadraticCurveTo(
    length * 0.67,
    -halfWidth * 0.3,
    length * 0.79,
    -halfWidth * 0.74
  );
  ctx.quadraticCurveTo(
    length * 0.87,
    -halfWidth * 0.2,
    length,
    0
  );

  // Lower margin: symmetric 3 sharp spine tips back to base
  ctx.quadraticCurveTo(
    length * 0.87,
    halfWidth * 0.2,
    length * 0.79,
    halfWidth * 0.74
  );
  ctx.quadraticCurveTo(
    length * 0.67,
    halfWidth * 0.3,
    length * 0.53,
    halfWidth * 1.0
  );
  ctx.quadraticCurveTo(
    length * 0.39,
    halfWidth * 0.34,
    length * 0.24,
    halfWidth * 0.78
  );
  ctx.quadraticCurveTo(
    length * 0.11,
    halfWidth * 0.28,
    0,
    0
  );
  ctx.closePath();
}

function drawHollyLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  length: number,
  halfWidth: number,
  darkGreen = '#194A2E',
  lightGreen = '#2E6F46'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Short woody stem
  ctx.strokeStyle = '#143822';
  ctx.lineWidth = Math.max(0.9, halfWidth * 0.11);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-length * 0.08, 0);
  ctx.lineTo(length * 0.04, 0);
  ctx.stroke();

  // Base deep-green leaf fill
  traceHollyLeafPath(ctx, length, halfWidth);
  const baseGrad = ctx.createLinearGradient(0, 0, length, 0);
  baseGrad.addColorStop(0, darkGreen);
  baseGrad.addColorStop(1, '#143B24');
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // Glossy two-tone upper-half highlight clipped to leaf silhouette
  ctx.save();
  traceHollyLeafPath(ctx, length, halfWidth);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(0, -halfWidth, length, 0);
  topGrad.addColorStop(0, lightGreen);
  topGrad.addColorStop(1, '#225937');
  ctx.fillStyle = topGrad;
  ctx.fillRect(-2, -halfWidth * 1.2, length + 4, halfWidth * 1.2);
  ctx.restore();

  // Crisp dark botanical outline so spine tips stay razor-sharp
  traceHollyLeafPath(ctx, length, halfWidth);
  ctx.strokeStyle = '#0F301C';
  ctx.lineWidth = Math.max(0.65, halfWidth * 0.065);
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 3;
  ctx.stroke();

  // Pale sage central midrib vein
  ctx.strokeStyle = 'rgba(218, 238, 216, 0.72)';
  ctx.lineWidth = Math.max(0.6, halfWidth * 0.065);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(length * 0.02, 0);
  ctx.lineTo(length * 0.91, 0);
  ctx.stroke();

  // Delicate curved lateral veins toward each spine pair
  ctx.strokeStyle = 'rgba(218, 238, 216, 0.42)';
  ctx.lineWidth = Math.max(0.45, halfWidth * 0.042);
  const veins: Array<[number, number, number]> = [
    [0.14, 0.23, 0.64],
    [0.36, 0.51, 0.82],
    [0.62, 0.76, 0.58],
  ];
  for (const [startT, endT, yRatio] of veins) {
    const sx = length * startT;
    const ex = length * endT;
    const cx = length * ((startT + endT) * 0.52);
    const ey = halfWidth * yRatio;

    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.quadraticCurveTo(cx, -ey * 0.35, ex, -ey);
    ctx.moveTo(sx, 0);
    ctx.quadraticCurveTo(cx, ey * 0.35, ex, ey);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHollyBerry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  ctx.save();

  // Soft shadow to lift berry off the green leaves
  ctx.fillStyle = 'rgba(14, 34, 21, 0.28)';
  ctx.beginPath();
  ctx.arc(x + radius * 0.14, y + radius * 0.16, radius * 1.02, 0, Math.PI * 2);
  ctx.fill();

  // Glossy crimson gradient body
  const grad = ctx.createRadialGradient(
    x - radius * 0.32,
    y - radius * 0.32,
    radius * 0.1,
    x,
    y,
    radius
  );
  grad.addColorStop(0, '#E34244');
  grad.addColorStop(0.55, '#B21E26');
  grad.addColorStop(1, '#731017');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#681016';
  ctx.lineWidth = Math.max(0.5, radius * 0.11);
  ctx.stroke();

  // Specular highlight dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
  ctx.beginPath();
  ctx.arc(
    x - radius * 0.3,
    y - radius * 0.3,
    radius * 0.24,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Tiny dark calyx dot
  ctx.fillStyle = 'rgba(42, 9, 12, 0.65)';
  ctx.beginPath();
  ctx.arc(
    x + radius * 0.32,
    y + radius * 0.32,
    radius * 0.13,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

function drawSubtlePineTuft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  length: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  ctx.lineWidth = Math.max(0.75, length * 0.028);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.stroke();

  const steps = 6;
  ctx.lineWidth = Math.max(0.6, length * 0.018);
  for (let i = 1; i <= steps; i++) {
    const t = (i / (steps + 0.6)) * length;
    const nLen = length * (0.21 - (i / steps) * 0.08);
    ctx.beginPath();
    ctx.moveTo(t, 0);
    ctx.lineTo(t + nLen * 0.5, -nLen);
    ctx.moveTo(t, 0);
    ctx.lineTo(t + nLen * 0.5, nLen);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHollyCorner(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  scalePx: number,
  includePineAccent = true
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(flipX, flipY);

  // Delicate pine-needle sprigs tucked gently behind the holly leaves
  if (includePineAccent) {
    drawSubtlePineTuft(
      ctx,
      scalePx * 0.12,
      scalePx * 0.04,
      0.24,
      scalePx * 1.4,
      'rgba(43, 88, 60, 0.5)'
    );
    drawSubtlePineTuft(
      ctx,
      scalePx * 0.04,
      scalePx * 0.12,
      Math.PI / 2 - 0.24,
      scalePx * 1.4,
      'rgba(43, 88, 60, 0.5)'
    );
  }

  // Smaller 3rd diagonal holly leaf tucked neatly into the corner bend
  drawHollyLeaf(
    ctx,
    scalePx * 0.08,
    scalePx * 0.08,
    Math.PI * 0.25,
    scalePx * 0.84,
    scalePx * 0.25,
    '#164128',
    '#255E3B'
  );

  // Main horizontal holly leaf hugging the top/bottom border edge
  drawHollyLeaf(
    ctx,
    scalePx * 0.1,
    scalePx * 0.01,
    0.065,
    scalePx * 2.1,
    scalePx * 0.42
  );

  // Main vertical holly leaf hugging the left/right border edge
  drawHollyLeaf(
    ctx,
    scalePx * 0.01,
    scalePx * 0.1,
    Math.PI / 2 - 0.065,
    scalePx * 2.1,
    scalePx * 0.42
  );

  // Glossy 3-berry holly cluster nestled at the stem junction
  const r = Math.max(2.1, scalePx * 0.155);
  drawHollyBerry(ctx, scalePx * 0.23, scalePx * 0.05, r);
  drawHollyBerry(ctx, scalePx * 0.05, scalePx * 0.23, r);
  drawHollyBerry(ctx, scalePx * 0.03, scalePx * 0.03, r * 1.04);

  ctx.restore();
}

function drawHollyEdgeAccent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angleRad: number,
  scalePx: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);

  drawHollyLeaf(ctx, scalePx * 0.05, 0, 0, scalePx * 1.2, scalePx * 0.27);
  drawHollyLeaf(
    ctx,
    -scalePx * 0.05,
    0,
    Math.PI,
    scalePx * 1.2,
    scalePx * 0.27
  );

  const r = Math.max(1.8, scalePx * 0.115);
  drawHollyBerry(ctx, -r * 0.72, r * 0.48, r);
  drawHollyBerry(ctx, r * 0.72, r * 0.48, r);
  drawHollyBerry(ctx, 0, -r * 0.58, r * 1.03);

  ctx.restore();
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.8, radius * 0.075);

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    // Two chevrons on each arm
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(-radius * 0.2, -radius * 0.72);
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(radius * 0.2, -radius * 0.72);
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(-radius * 0.13, -radius * 0.91);
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(radius * 0.13, -radius * 0.91);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = radius * 0.24;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const a = (i * Math.PI) / 4;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFrontThemeFrame({
  ctx,
  trimW,
  trimH,
  bleedPx,
  borderPx,
  dpi,
  themeId,
}: ThemeDrawContext & { themeId: ThemeId }): void {
  const meta = THEME_META[themeId];
  const fullX = -bleedPx;
  const fullY = -bleedPx;
  const fullW = trimW + bleedPx * 2;
  const fullH = trimH + bleedPx * 2;
  const pxPt = dpi / 72;

  // Base background extending across bleed
  ctx.fillStyle = meta.bgColor;
  ctx.fillRect(fullX, fullY, fullW, fullH);

  if (themeId === 'pine-holly') {
    const inset = Math.max(borderPx * 0.34, 0.05 * dpi);
    ctx.strokeStyle = '#2B533D';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    ctx.strokeStyle = 'rgba(158, 42, 43, 0.45)';
    ctx.lineWidth = Math.max(0.8, 0.55 * pxPt);
    const inner = inset + 0.03 * dpi;
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    const hollyScale = Math.max(0.14 * dpi, Math.min(0.34 * dpi, borderPx));
    const cornerOffset = Math.max(0.055 * dpi, inset * 1.16);
    drawHollyCorner(ctx, cornerOffset, cornerOffset, 1, 1, hollyScale, true);
    drawHollyCorner(ctx, trimW - cornerOffset, cornerOffset, -1, 1, hollyScale, true);
    drawHollyCorner(ctx, cornerOffset, trimH - cornerOffset, 1, -1, hollyScale, true);
    drawHollyCorner(ctx, trimW - cornerOffset, trimH - cornerOffset, -1, -1, hollyScale, true);

    if (trimH > hollyScale * 7.5) {
      drawHollyEdgeAccent(ctx, cornerOffset, trimH / 2, Math.PI / 2, hollyScale);
      drawHollyEdgeAccent(ctx, trimW - cornerOffset, trimH / 2, Math.PI / 2, hollyScale);
    }
    return;
  }

  if (themeId === 'candy-cane') {
    const matInset = Math.max(borderPx * 0.58, 0.09 * dpi);
    // Clip outer stripe frame around full bleed perimeter
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // 45-degree candy cane stripes
    const diag = Math.hypot(fullW, fullH);
    const stripePitch = Math.max(0.11 * dpi, borderPx * 0.7);
    ctx.translate(trimW / 2, trimH / 2);
    ctx.rotate(Math.PI / 4);
    for (let x = -diag; x < diag; x += stripePitch) {
      ctx.fillStyle = '#B2262A';
      ctx.fillRect(x, -diag, stripePitch * 0.42, diag * 2);
      ctx.fillStyle = '#EED4D0';
      ctx.fillRect(x + stripePitch * 0.48, -diag, stripePitch * 0.14, diag * 2);
    }
    ctx.restore();

    // Inner crisp forest pin-line around ivory mat
    ctx.strokeStyle = '#1B4332';
    ctx.lineWidth = Math.max(1, 1.0 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    return;
  }

  if (themeId === 'cream-gold') {
    const outerInset = Math.max(borderPx * 0.35, 0.055 * dpi);
    const innerInset = outerInset + 0.035 * dpi;
    ctx.strokeStyle = '#B58E3E';
    ctx.lineWidth = Math.max(1.1, 1.0 * pxPt);
    ctx.strokeRect(outerInset, outerInset, trimW - outerInset * 2, trimH - outerInset * 2);

    ctx.lineWidth = Math.max(0.7, 0.55 * pxPt);
    ctx.strokeRect(innerInset, innerInset, trimW - innerInset * 2, trimH - innerInset * 2);

    // Corner filigree squares + 4-point gold stars
    const boxSize = Math.max(0.08 * dpi, borderPx * 0.36);
    const corners = [
      [outerInset, outerInset],
      [trimW - outerInset - boxSize, outerInset],
      [outerInset, trimH - outerInset - boxSize],
      [trimW - outerInset - boxSize, trimH - outerInset - boxSize],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#FBF8F1';
      ctx.fillRect(cx, cy, boxSize, boxSize);
      ctx.strokeStyle = '#B58E3E';
      ctx.lineWidth = Math.max(0.8, 0.65 * pxPt);
      ctx.strokeRect(cx, cy, boxSize, boxSize);
      drawFourPointStar(ctx, cx + boxSize / 2, cy + boxSize / 2, boxSize * 0.34, '#B58E3E');
    }
    return;
  }

  if (themeId === 'winter-navy') {
    const inset = Math.max(borderPx * 0.36, 0.055 * dpi);
    ctx.strokeStyle = 'rgba(214, 226, 238, 0.72)';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const flakeR = Math.max(0.11 * dpi, Math.min(0.24 * dpi, borderPx * 0.85));
    const offset = inset + flakeR * 0.32;
    drawSnowflake(ctx, offset, offset, flakeR, 'rgba(229, 239, 249, 0.85)');
    drawSnowflake(ctx, trimW - offset, offset, flakeR, 'rgba(229, 239, 249, 0.85)');
    drawSnowflake(ctx, offset, trimH - offset, flakeR, 'rgba(229, 239, 249, 0.85)');
    drawSnowflake(ctx, trimW - offset, trimH - offset, flakeR, 'rgba(229, 239, 249, 0.85)');

    // Tiny subtle silver snow dots in corners
    ctx.fillStyle = 'rgba(214, 226, 238, 0.45)';
    const dotPts = [
      [offset + flakeR * 1.4, offset * 0.72],
      [trimW - offset - flakeR * 1.4, offset * 0.72],
      [offset * 0.72, offset + flakeR * 1.4],
      [trimW - offset * 0.72, offset + flakeR * 1.4],
      [offset + flakeR * 1.4, trimH - offset * 0.72],
      [trimW - offset - flakeR * 1.4, trimH - offset * 0.72],
    ];
    for (const [dx, dy] of dotPts) {
      ctx.beginPath();
      ctx.arc(dx, dy, Math.max(1, 0.015 * dpi), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (themeId === 'tartan-plaid') {
    const matInset = Math.max(borderPx * 0.64, 0.1 * dpi);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    // Deep pine base
    ctx.fillStyle = '#173A28';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Woven tartan bands
    const pitch = Math.max(0.32 * dpi, borderPx * 1.8);
    for (let x = -pitch; x < fullW + pitch; x += pitch) {
      ctx.fillStyle = 'rgba(143, 29, 34, 0.68)';
      ctx.fillRect(x, fullY, pitch * 0.34, fullH);
      ctx.fillStyle = 'rgba(18, 36, 58, 0.42)';
      ctx.fillRect(x + pitch * 0.52, fullY, pitch * 0.22, fullH);
      ctx.fillStyle = 'rgba(212, 178, 106, 0.78)';
      ctx.fillRect(x + pitch * 0.16, fullY, Math.max(1.2, 0.014 * dpi), fullH);
    }
    for (let y = -pitch; y < fullH + pitch; y += pitch) {
      ctx.fillStyle = 'rgba(143, 29, 34, 0.52)';
      ctx.fillRect(fullX, y, fullW, pitch * 0.34);
      ctx.fillStyle = 'rgba(18, 36, 58, 0.38)';
      ctx.fillRect(fullX, y + pitch * 0.52, fullW, pitch * 0.22);
      ctx.fillStyle = 'rgba(212, 178, 106, 0.72)';
      ctx.fillRect(fullX, y + pitch * 0.16, fullW, Math.max(1.2, 0.014 * dpi));
    }
    ctx.restore();

    // Inner fine gold trim on warm ivory mat
    ctx.strokeStyle = '#B58E3E';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    return;
  }

  // minimalist
  const inset = Math.max(borderPx * 0.42, 0.06 * dpi);
  ctx.strokeStyle = '#D7D2C8';
  ctx.lineWidth = Math.max(0.9, 0.75 * pxPt);
  ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);
}

export function drawBackThemeFrame({
  ctx,
  trimW,
  trimH,
  bleedPx,
  borderPx,
  dpi,
  themeId,
  backInkMode,
}: ThemeDrawContext & { themeId: ThemeId; backInkMode: BackInkMode }): void {
  const fullX = -bleedPx;
  const fullY = -bleedPx;
  const fullW = trimW + bleedPx * 2;
  const fullH = trimH + bleedPx * 2;
  const pxPt = dpi / 72;

  if (backInkMode === 'bw-ink-saver') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    const inset = Math.max(borderPx * 0.38, 0.06 * dpi);
    ctx.strokeStyle = '#CFCFCF';
    ctx.lineWidth = Math.max(0.8, 0.65 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);
    return;
  }

  const meta = THEME_META[themeId];
  ctx.fillStyle = meta.backBgColor;
  ctx.fillRect(fullX, fullY, fullW, fullH);

  const inset = Math.max(borderPx * 0.36, 0.06 * dpi);
  const borderColor =
    themeId === 'pine-holly'
      ? '#2B533D'
      : themeId === 'candy-cane'
        ? '#B2262A'
        : themeId === 'cream-gold'
          ? '#B58E3E'
          : themeId === 'winter-navy'
            ? '#2C4668'
            : themeId === 'tartan-plaid'
              ? '#8F1D22'
              : '#CFC8BC';

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(0.9, 0.85 * pxPt);
  ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

  // Delicate subtle corner accent on back
  if (themeId === 'pine-holly') {
    const backHollyScale = Math.max(0.11 * dpi, Math.min(0.16 * dpi, borderPx * 0.65));
    const cornerOffset = Math.max(0.05 * dpi, inset * 0.96);
    drawHollyCorner(ctx, cornerOffset, cornerOffset, 1, 1, backHollyScale, false);
    drawHollyCorner(ctx, trimW - cornerOffset, trimH - cornerOffset, -1, -1, backHollyScale, false);
  } else if (themeId === 'winter-navy') {
    drawSnowflake(ctx, inset + 0.11 * dpi, inset + 0.11 * dpi, 0.08 * dpi, 'rgba(44, 70, 104, 0.45)');
    drawSnowflake(ctx, trimW - inset - 0.11 * dpi, trimH - inset - 0.11 * dpi, 0.08 * dpi, 'rgba(44, 70, 104, 0.45)');
  } else if (themeId === 'cream-gold') {
    drawFourPointStar(ctx, inset + 0.09 * dpi, inset + 0.09 * dpi, 0.055 * dpi, '#B58E3E');
    drawFourPointStar(ctx, trimW - inset - 0.09 * dpi, trimH - inset - 0.09 * dpi, 0.055 * dpi, '#B58E3E');
  } else if (themeId === 'candy-cane') {
    const inner = inset + 0.025 * dpi;
    ctx.strokeStyle = '#1B4332';
    ctx.lineWidth = Math.max(0.6, 0.45 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
  } else if (themeId === 'tartan-plaid') {
    const inner = inset + 0.025 * dpi;
    ctx.strokeStyle = '#B58E3E';
    ctx.lineWidth = Math.max(0.6, 0.55 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
  }
}
