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

function drawPineBough(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  angleRad: number,
  scalePx: number,
  pineColor: string,
  berryColor: string
) {
  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(angleRad);

  // Two gentle curved sprigs
  const branches = [
    { angle: -0.25, len: scalePx * 1.1 },
    { angle: 0.35, len: scalePx * 0.9 },
  ];

  for (const b of branches) {
    ctx.save();
    ctx.rotate(b.angle);
    ctx.strokeStyle = pineColor;
    ctx.lineWidth = Math.max(1.2, scalePx * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(b.len, 0);
    ctx.stroke();

    // Pine needles along stem
    const steps = 8;
    ctx.lineWidth = Math.max(0.9, scalePx * 0.025);
    for (let i = 1; i <= steps; i++) {
      const t = (i / (steps + 0.5)) * b.len;
      const needleLen = scalePx * (0.28 - (i / steps) * 0.1);
      ctx.beginPath();
      ctx.moveTo(t, 0);
      ctx.lineTo(t + needleLen * 0.45, -needleLen);
      ctx.moveTo(t, 0);
      ctx.lineTo(t + needleLen * 0.45, needleLen);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Three-berry holly cluster at corner hub
  const r = Math.max(2, scalePx * 0.11);
  const berries = [
    { x: r * 0.4, y: r * 0.35 },
    { x: r * 1.9, y: -r * 0.15 },
    { x: r * 0.9, y: r * 1.65 },
  ];
  for (const pt of berries) {
    ctx.fillStyle = berryColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(pt.x - r * 0.28, pt.y - r * 0.28, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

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

    const boughScale = Math.max(0.18 * dpi, Math.min(0.42 * dpi, borderPx * 1.45));
    const cornerOffset = Math.max(0.03 * dpi, inset * 0.45);
    drawPineBough(ctx, cornerOffset, cornerOffset, Math.PI * 0.22, boughScale, '#1F4B35', '#A92A2D');
    drawPineBough(ctx, trimW - cornerOffset, cornerOffset, Math.PI * 0.78, boughScale, '#1F4B35', '#A92A2D');
    drawPineBough(ctx, cornerOffset, trimH - cornerOffset, -Math.PI * 0.22, boughScale, '#1F4B35', '#A92A2D');
    drawPineBough(ctx, trimW - cornerOffset, trimH - cornerOffset, -Math.PI * 0.78, boughScale, '#1F4B35', '#A92A2D');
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
    drawPineBough(ctx, inset * 0.75, inset * 0.75, Math.PI * 0.22, 0.2 * dpi, '#2B533D', '#A92A2D');
    drawPineBough(ctx, trimW - inset * 0.75, trimH - inset * 0.75, -Math.PI * 0.78, 0.2 * dpi, '#2B533D', '#A92A2D');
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
