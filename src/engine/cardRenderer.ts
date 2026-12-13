import { THEME_META } from '../data/presets';
import type { CardPhotoItem, CardProject } from '../types';
import {
  computeCardLayout,
  type ComputedCardLayout,
  type ComputedGridCell,
} from './gridLayout';
import { drawBackThemeFrame, drawFrontThemeFrame } from './themes';

export type ImageCache = Map<string, HTMLImageElement>;

export async function preloadProjectImages(
  project: CardProject,
  cache: ImageCache
): Promise<void> {
  const urls = Array.from(
    new Set(project.items.map((item) => item.dataUrl).filter(Boolean))
  );
  await Promise.all(
    urls.map((url) => {
      if (cache.has(url)) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          cache.set(url, img);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      });
    })
  );
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (radius <= 0.5) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCroppedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  item: CardPhotoItem,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  grayscale = false
) {
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.translate(cx, cy);
  if (item.rotation !== 0) {
    ctx.rotate((item.rotation * Math.PI) / 180);
  }

  const rotated = item.rotation === 90 || item.rotation === 270;
  const slotW = rotated ? h : w;
  const slotH = rotated ? w : h;

  const iw = img.naturalWidth || item.width || 1;
  const ih = img.naturalHeight || item.height || 1;
  const baseScale = Math.max(slotW / iw, slotH / ih);
  const zoom = Math.max(1, item.zoom || 1);
  const drawW = iw * baseScale * zoom;
  const drawH = ih * baseScale * zoom;

  const maxOffsetX = Math.max(0, (drawW - slotW) / 2);
  const maxOffsetY = Math.max(0, (drawH - slotH) / 2);
  const offsetX = Math.max(-1, Math.min(1, item.panX || 0)) * maxOffsetX;
  const offsetY = Math.max(-1, Math.min(1, item.panY || 0)) * maxOffsetY;

  const filters: string[] = [];
  if (grayscale) filters.push('grayscale(100%) contrast(1.06)');
  if (item.brightness && Math.abs(item.brightness - 1) > 0.01) {
    filters.push(`brightness(${item.brightness.toFixed(2)})`);
  }

  try {
    if (filters.length > 0 && 'filter' in ctx) {
      ctx.filter = filters.join(' ');
    }
  } catch {
    // Fallback if canvas filter unsupported
  }

  ctx.drawImage(
    img,
    -drawW / 2 + offsetX,
    -drawH / 2 + offsetY,
    drawW,
    drawH
  );

  try {
    if ('filter' in ctx) ctx.filter = 'none';
  } catch {
    // ignore
  }

  // Warmth overlay via soft-light so it works uniformly across browsers
  if (!grayscale && item.warmth && Math.abs(item.warmth) > 0.5) {
    const strength = Math.min(0.28, (Math.abs(item.warmth) / 20) * 0.24);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle =
      item.warmth > 0
        ? `rgba(255, 166, 72, ${strength.toFixed(3)})`
        : `rgba(92, 162, 255, ${strength.toFixed(3)})`;
    ctx.fillRect(-slotW / 2 - 2, -slotH / 2 - 2, slotW + 4, slotH + 4);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawFittedMultilineCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  maxWidth: number,
  maxHeight: number,
  maxFontPx: number,
  minFontPx: number,
  fontFamily: string,
  fontWeight: string,
  color: string
) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim());
  if (lines.length === 0 || (lines.length === 1 && !lines[0])) return;

  const lineHeightFactor = 1.16;
  let size = maxFontPx;
  while (size > minFontPx) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const totalH = lines.length * size * lineHeightFactor;
    if (widest <= maxWidth && totalH <= maxHeight) break;
    size -= 0.75;
  }

  ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lineH = size * lineHeightFactor;
  const totalH = lines.length * lineH;
  let y = centerY - totalH / 2 + lineH / 2;
  for (const line of lines) {
    if (line) {
      ctx.fillText(line, centerX, y, maxWidth);
    }
    y += lineH;
  }
}

function drawEmptySlot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  dpi: number,
  slotLabel: string,
  isDarkBg: boolean
) {
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = isDarkBg ? 'rgba(255,255,255,0.08)' : 'rgba(27,59,43,0.045)';
  ctx.fill();

  ctx.strokeStyle = isDarkBg ? 'rgba(255,255,255,0.28)' : 'rgba(27,59,43,0.25)';
  ctx.lineWidth = Math.max(1, (0.8 * dpi) / 72);
  ctx.setLineDash([0.05 * dpi, 0.04 * dpi]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = isDarkBg ? 'rgba(255,255,255,0.65)' : 'rgba(27,59,43,0.55)';
  ctx.font = `600 ${Math.max(8, 0.085 * dpi)}px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(slotLabel, x + w / 2, y + h / 2);
  ctx.restore();
}

function drawGreetingTile(
  ctx: CanvasRenderingContext2D,
  project: CardProject,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  dpi: number
) {
  const meta = THEME_META[project.themeId];
  const isDarkTheme = project.themeId === 'winter-navy';

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = isDarkTheme ? '#1A304F' : '#FFFDF8';
  ctx.fill();

  ctx.strokeStyle = isDarkTheme ? '#C5D8EA' : meta.accentColor;
  ctx.lineWidth = Math.max(1, (0.9 * dpi) / 72);
  ctx.stroke();

  const innerInset = Math.min(w, h) * 0.06;
  roundedRectPath(
    ctx,
    x + innerInset,
    y + innerInset,
    w - innerInset * 2,
    h - innerInset * 2,
    Math.max(0, radius - innerInset * 0.5)
  );
  ctx.strokeStyle = isDarkTheme
    ? 'rgba(197,216,234,0.35)'
    : 'rgba(181,142,62,0.45)';
  ctx.lineWidth = Math.max(0.6, (0.5 * dpi) / 72);
  ctx.stroke();

  const cx = x + w / 2;
  const contentW = w * 0.82;
  const headline = project.greetingTileHeadline.trim() || 'Season’s Greetings';
  const subtext = project.greetingTileSubtext.trim();

  // Small festive diamond ornament
  const ornY = y + h * 0.2;
  const ornR = Math.max(2, Math.min(w, h) * 0.032);
  ctx.fillStyle = isDarkTheme ? '#D6E2EE' : meta.accentColor;
  ctx.beginPath();
  ctx.moveTo(cx, ornY - ornR);
  ctx.lineTo(cx + ornR, ornY);
  ctx.lineTo(cx, ornY + ornR);
  ctx.lineTo(cx - ornR, ornY);
  ctx.closePath();
  ctx.fill();

  // Headline
  const maxHeadPx = Math.min(w * 0.16, h * 0.16);
  const headSize = Math.max(7, maxHeadPx);
  ctx.font = `700 ${headSize}px ${meta.headlineFont}`;
  const headLines = wrapTextLines(ctx, headline, contentW);
  const headLineH = headSize * 1.15;

  // Subtext
  const subSize = Math.max(5.5, Math.min(w * 0.078, h * 0.078));
  ctx.font = `400 ${subSize}px "DM Sans", sans-serif`;
  const subLines = subtext ? wrapTextLines(ctx, subtext, contentW) : [];
  const subLineH = subSize * 1.28;

  const totalTextH =
    headLines.length * headLineH +
    (subLines.length ? subLines.length * subLineH + h * 0.08 : 0);
  let curY = y + h * 0.56 - totalTextH / 2 + headLineH * 0.5;

  ctx.fillStyle = isDarkTheme ? '#F5F8FC' : meta.textColor;
  ctx.font = `700 ${headSize}px ${meta.headlineFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of headLines) {
    ctx.fillText(line, cx, curY, contentW);
    curY += headLineH;
  }

  if (subLines.length > 0) {
    // Divider line
    const divY = curY + h * 0.015;
    ctx.strokeStyle = isDarkTheme
      ? 'rgba(214,226,238,0.45)'
      : 'rgba(181,142,62,0.55)';
    ctx.lineWidth = Math.max(0.6, (0.55 * dpi) / 72);
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.18, divY);
    ctx.lineTo(cx + w * 0.18, divY);
    ctx.stroke();

    curY += h * 0.075;
    ctx.fillStyle = isDarkTheme ? '#DCE6F2' : '#4B443B';
    ctx.font = `500 ${subSize}px "DM Sans", sans-serif`;
    for (const line of subLines) {
      ctx.fillText(line, cx, curY, contentW);
      curY += subLineH;
    }
  }

  ctx.restore();
}

export function renderCardFront(
  ctx: CanvasRenderingContext2D,
  project: CardProject,
  imageCache: ImageCache,
  dpi: number,
  options?: {
    bleedIn?: number;
    selectedSlotIndex?: number | null;
    layout?: ComputedCardLayout;
  }
): ComputedCardLayout {
  const layout = options?.layout ?? computeCardLayout(project);
  const trimW = layout.cardWidthIn * dpi;
  const trimH = layout.cardHeightIn * dpi;
  const bleedPx = (options?.bleedIn ?? 0) * dpi;
  const borderPx = layout.borderIn * dpi;
  const meta = THEME_META[project.themeId];
  const isDarkBg = project.themeId === 'winter-navy';

  drawFrontThemeFrame({
    ctx,
    trimW,
    trimH,
    bleedPx,
    borderPx,
    dpi,
    themeId: project.themeId,
  });

  // Top Header
  if (layout.headerRectIn) {
    const hr = layout.headerRectIn;
    const hPx = hr.hIn * dpi;
    drawFittedMultilineCentered(
      ctx,
      project.headerText,
      (hr.xIn + hr.wIn / 2) * dpi,
      (hr.yIn + hr.hIn * 0.5) * dpi,
      hr.wIn * dpi * 0.92,
      hPx * 0.9,
      Math.min(hPx * 0.56, 0.24 * dpi),
      6.5,
      meta.headlineFont,
      '700',
      meta.textColor
    );
  }

  // Bottom Footer
  if (layout.footerRectIn) {
    const fr = layout.footerRectIn;
    const fPx = fr.hIn * dpi;
    drawFittedMultilineCentered(
      ctx,
      project.footerText,
      (fr.xIn + fr.wIn / 2) * dpi,
      (fr.yIn + fr.hIn * 0.52) * dpi,
      fr.wIn * dpi * 0.9,
      fPx * 0.88,
      Math.min(fPx * 0.44, 0.15 * dpi),
      6,
      '"Cormorant Garamond", Georgia, serif',
      '600',
      isDarkBg ? '#D6E2EE' : meta.textColor
    );
  }

  // Grid Cells
  const radiusPx = layout.cornerRadiusIn * dpi;
  for (const cell of layout.cells) {
    const x = cell.xIn * dpi;
    const y = cell.yIn * dpi;
    const w = cell.wIn * dpi;
    const h = cell.hIn * dpi;

    if (cell.isGreetingTile) {
      drawGreetingTile(ctx, project, x, y, w, h, radiusPx, dpi);
    } else {
      const item =
        cell.photoIndex !== null ? project.items[cell.photoIndex] : undefined;
      const img = item ? imageCache.get(item.dataUrl) : undefined;

      if (item && img) {
        drawCroppedPhoto(ctx, img, item, x, y, w, h, radiusPx, false);

        // Subtle frame keyline around photo
        ctx.save();
        roundedRectPath(ctx, x, y, w, h, radiusPx);
        ctx.strokeStyle = isDarkBg
          ? 'rgba(232, 240, 248, 0.55)'
          : 'rgba(30, 26, 20, 0.14)';
        ctx.lineWidth = Math.max(0.75, (0.55 * dpi) / 72);
        ctx.stroke();
        ctx.restore();
      } else {
        drawEmptySlot(
          ctx,
          x,
          y,
          w,
          h,
          radiusPx,
          dpi,
          `Photo ${cell.photoNumber ?? cell.slotIndex + 1}`,
          isDarkBg
        );
      }

      // Discreet optional front number badge
      if (project.showFrontNumbers && cell.photoNumber !== null) {
        const badgeR = Math.max(7, Math.min(w, h) * 0.085);
        const bx = x + badgeR + 0.045 * dpi;
        const by = y + h - badgeR - 0.045 * dpi;
        ctx.save();
        ctx.fillStyle = 'rgba(20, 24, 22, 0.72)';
        ctx.beginPath();
        ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = Math.max(0.6, (0.45 * dpi) / 72);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${badgeR * 1.1}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(cell.photoNumber), bx, by + 0.5);
        ctx.restore();
      }
    }

    // Selected slot highlight in interactive editor preview (never present when selectedSlotIndex is null/undefined)
    if (
      options?.selectedSlotIndex !== null &&
      options?.selectedSlotIndex === cell.slotIndex
    ) {
      ctx.save();
      roundedRectPath(ctx, x, y, w, h, radiusPx);
      ctx.strokeStyle = '#D4A84B';
      ctx.lineWidth = Math.max(2.5, 0.025 * dpi);
      ctx.stroke();
      ctx.restore();
    }
  }

  return layout;
}

interface BackRenderEntry {
  number: number;
  label: string;
  caption: string;
  item: CardPhotoItem | undefined;
  cell: ComputedGridCell;
}

function drawMiniGridKeyLegend(
  ctx: CanvasRenderingContext2D,
  layout: ComputedCardLayout,
  x: number,
  y: number,
  w: number,
  h: number,
  accentColor: string,
  inkColor: string,
  mutedColor: string
) {
  ctx.save();
  ctx.strokeStyle = mutedColor;
  ctx.lineWidth = Math.max(0.7, w * 0.015);
  ctx.strokeRect(x, y, w, h);

  const pad = w * 0.09;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const gap = Math.max(1.5, w * 0.035);
  const unitW = (innerW - gap * (layout.totalCols - 1)) / layout.totalCols;
  const unitH = (innerH - gap * (layout.totalRows - 1)) / layout.totalRows;

  for (const cell of layout.cells) {
    const cx = x + pad + cell.col * (unitW + gap);
    const cy = y + pad + cell.row * (unitH + gap);
    const cw = cell.colSpan * unitW + (cell.colSpan - 1) * gap;
    const ch = cell.rowSpan * unitH + (cell.rowSpan - 1) * gap;

    ctx.fillStyle = cell.isGreetingTile
      ? 'rgba(181, 142, 62, 0.16)'
      : 'rgba(27, 59, 43, 0.07)';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = cell.isGreetingTile ? accentColor : mutedColor;
    ctx.lineWidth = Math.max(0.5, w * 0.01);
    ctx.strokeRect(cx, cy, cw, ch);

    ctx.fillStyle = cell.isGreetingTile ? accentColor : inkColor;
    ctx.font = `700 ${Math.max(5.5, Math.min(cw, ch) * 0.56)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      cell.isGreetingTile ? '★' : String(cell.photoNumber ?? ''),
      cx + cw / 2,
      cy + ch / 2 + 0.5
    );
  }
  ctx.restore();
}

export function renderCardBack(
  ctx: CanvasRenderingContext2D,
  project: CardProject,
  imageCache: ImageCache,
  dpi: number,
  options?: {
    bleedIn?: number;
    layout?: ComputedCardLayout;
  }
): ComputedCardLayout {
  const layout = options?.layout ?? computeCardLayout(project);
  const trimW = layout.cardWidthIn * dpi;
  const trimH = layout.cardHeightIn * dpi;
  const bleedPx = (options?.bleedIn ?? 0) * dpi;
  const borderPx = layout.borderIn * dpi;
  const isBw = project.backInkMode === 'bw-ink-saver';
  const meta = THEME_META[project.themeId];

  drawBackThemeFrame({
    ctx,
    trimW,
    trimH,
    bleedPx,
    borderPx,
    dpi,
    themeId: project.themeId,
    backInkMode: project.backInkMode,
  });

  const inkPrimary = isBw
    ? '#141414'
    : project.themeId === 'winter-navy'
      ? '#13233A'
      : meta.textColor;
  const inkBody = isBw ? '#2C2C2C' : '#3E3831';
  const inkAccent = isBw ? '#333333' : meta.accentColor;
  const lineMuted = isBw ? '#CFCFCF' : 'rgba(130, 120, 105, 0.35)';

  const padPx = Math.max(borderPx * 0.85, 0.19 * dpi);
  const innerX = padPx;
  const innerY = padPx;
  const innerW = Math.max(0.5 * dpi, trimW - padPx * 2);
  const innerH = Math.max(0.5 * dpi, trimH - padPx * 2);

  // Header & optional Family Note (plus Mini Grid-Key Legend for Numbered List)
  const showLegend = project.backStyle === 'numbered-list';
  const legendW = showLegend ? Math.min(0.62 * dpi, innerW * 0.2) : 0;
  const legendH = showLegend
    ? legendW * (layout.cardHeightIn / layout.cardWidthIn)
    : 0;
  const headerTextW = showLegend ? innerW - legendW - 0.1 * dpi : innerW;

  let curY = innerY;
  const titleText = project.backHeaderTitle.trim();
  const noteText = project.familyNote.trim();
  const headerFontMax = Math.min(0.18 * dpi, trimH * 0.036);

  if (titleText) {
    const hasNewline = /\r?\n/.test(titleText);
    const titleFontPx = hasNewline ? headerFontMax * 0.88 : headerFontMax;
    ctx.font = `700 ${titleFontPx}px ${meta.headlineFont}`;
    const titleLines = wrapTextLines(ctx, titleText, headerTextW);
    ctx.fillStyle = inkPrimary;
    ctx.textAlign = showLegend || noteText ? 'left' : 'center';
    ctx.textBaseline = 'top';
    const tx = showLegend || noteText ? innerX : innerX + innerW / 2;
    for (const line of titleLines) {
      if (line) {
        ctx.fillText(line, tx, curY, headerTextW);
      }
      curY += titleFontPx * 1.18;
    }
    curY += headerFontMax * 0.06;
  }

  if (noteText) {
    const noteFontPx = Math.max(6, Math.min(0.105 * dpi, trimH * 0.02));
    ctx.font = `italic 500 ${noteFontPx}px "Cormorant Garamond", Georgia, serif`;
    const noteLines = wrapTextLines(ctx, noteText, headerTextW);
    ctx.fillStyle = inkBody;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (const line of noteLines) {
      ctx.fillText(line, innerX, curY);
      curY += noteFontPx * 1.22;
    }
  }

  if (showLegend) {
    drawMiniGridKeyLegend(
      ctx,
      layout,
      innerX + innerW - legendW,
      innerY,
      legendW,
      legendH,
      inkAccent,
      inkPrimary,
      lineMuted
    );
    curY = Math.max(curY, innerY + legendH);
  }

  if (titleText || noteText || showLegend) {
    curY += 0.04 * dpi;
    ctx.strokeStyle = lineMuted;
    ctx.lineWidth = Math.max(0.7, (0.55 * dpi) / 72);
    ctx.beginPath();
    ctx.moveTo(innerX, curY);
    ctx.lineTo(innerX + innerW, curY);
    ctx.stroke();
    curY += 0.075 * dpi;
  }

  const bodyX = innerX;
  const bodyY = curY;
  const bodyW = innerW;
  const bodyH = Math.max(0.4 * dpi, innerY + innerH - bodyY);

  const entries: BackRenderEntry[] = layout.cells
    .filter((c) => !c.isGreetingTile && c.photoIndex !== null)
    .map((cell) => {
      const item = project.items[cell.photoIndex!];
      return {
        number: cell.photoNumber!,
        label: item?.label?.trim() || `Photo ${cell.photoNumber}`,
        caption: item?.caption?.trim() || '',
        item,
        cell,
      };
    });

  if (project.backStyle === 'spatial-grid') {
    const gapPx = Math.max(0.05 * dpi, layout.photoGapIn * dpi);
    const unitW =
      (bodyW - gapPx * (layout.totalCols - 1)) / layout.totalCols;
    const unitH =
      (bodyH - gapPx * (layout.totalRows - 1)) / layout.totalRows;

    for (const cell of layout.cells) {
      const displayCol = project.mirrorSpatialGrid
        ? layout.totalCols - cell.col - cell.colSpan
        : cell.col;
      const cx = bodyX + displayCol * (unitW + gapPx);
      const cy = bodyY + cell.row * (unitH + gapPx);
      const cw = cell.colSpan * unitW + (cell.colSpan - 1) * gapPx;
      const ch = cell.rowSpan * unitH + (cell.rowSpan - 1) * gapPx;

      ctx.save();
      roundedRectPath(ctx, cx, cy, cw, ch, Math.max(2, 0.03 * dpi));
      ctx.fillStyle = isBw ? '#FAFAFA' : 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.strokeStyle = lineMuted;
      ctx.lineWidth = Math.max(0.7, (0.5 * dpi) / 72);
      ctx.stroke();

      if (cell.isGreetingTile) {
        ctx.fillStyle = inkAccent;
        ctx.font = `700 ${Math.max(6, Math.min(cw, ch) * 0.13)}px ${meta.headlineFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          project.greetingTileHeadline || 'Season’s Greetings',
          cx + cw / 2,
          cy + ch / 2,
          cw * 0.86
        );
        ctx.restore();
        continue;
      }

      const item =
        cell.photoIndex !== null ? project.items[cell.photoIndex] : undefined;
      const label = item?.label?.trim() || `Photo ${cell.photoNumber}`;
      const caption = item?.caption?.trim() || '';
      const boxPad = Math.max(0.035 * dpi, Math.min(cw, ch) * 0.07);
      const tx = cx + boxPad;
      const ty = cy + boxPad;
      const tw = cw - boxPad * 2;
      const th = ch - boxPad * 2;

      const thumbSize =
        project.showSpatialThumbBadge && item
          ? Math.min(cw * 0.28, ch * 0.28, 0.26 * dpi)
          : 0;
      const img = item ? imageCache.get(item.dataUrl) : undefined;
      if (thumbSize > 0 && item && img) {
        drawCroppedPhoto(
          ctx,
          img,
          item,
          cx + cw - boxPad - thumbSize,
          ty,
          thumbSize,
          thumbSize,
          Math.max(1.5, 0.02 * dpi),
          isBw
        );
      }

      // Auto-fit text inside spatial cell
      const baseScale = Math.max(0.8, Math.min(1.25, project.backFontScale || 1));
      let chosenScale = 1.0 * baseScale;
      for (let s = 1.0 * baseScale; s >= 0.52; s -= 0.06) {
        const lSize = Math.max(5.5, (8.2 * dpi) / 72 * s);
        const cSize = Math.max(5.0, (7.0 * dpi) / 72 * s);
        const labelAvailW = thumbSize > 0 ? Math.max(12, tw - thumbSize - 3) : tw;
        ctx.font = `700 ${lSize}px "DM Sans", sans-serif`;
        const lLines = wrapTextLines(ctx, label, labelAvailW);
        ctx.font = `400 ${cSize}px "DM Sans", sans-serif`;
        const cLines = caption ? wrapTextLines(ctx, caption, tw) : [];
        const totalH =
          lLines.length * lSize * 1.18 +
          (cLines.length ? cLines.length * cSize * 1.24 + 3 : 0);
        if (totalH <= th) {
          chosenScale = s;
          break;
        }
        chosenScale = s;
      }

      const lSize = Math.max(5.2, (8.2 * dpi) / 72 * chosenScale);
      const cSize = Math.max(4.8, (7.0 * dpi) / 72 * chosenScale);
      const labelAvailW = thumbSize > 0 ? Math.max(12, tw - thumbSize - 3) : tw;

      ctx.font = `700 ${lSize}px "DM Sans", sans-serif`;
      const lLines = wrapTextLines(ctx, label, labelAvailW);
      ctx.fillStyle = inkPrimary;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let ly = ty;
      for (const line of lLines) {
        ctx.fillText(line, tx, ly);
        ly += lSize * 1.18;
      }

      if (caption) {
        ly = Math.max(ly + 2, thumbSize > 0 ? ty + thumbSize + 2 : ly + 2);
        ctx.font = `400 ${cSize}px "DM Sans", sans-serif`;
        const cLines = wrapTextLines(ctx, caption, tw);
        ctx.fillStyle = inkBody;
        for (const line of cLines) {
          if (ly + cSize > cy + ch - boxPad * 0.4) break;
          ctx.fillText(line, tx, ly);
          ly += cSize * 1.24;
        }
      }
      ctx.restore();
    }
    return layout;
  }

  // Thumbnail List or Numbered List
  const isThumbList = project.backStyle === 'thumbnail-list';
  const useTwoCols =
    project.backColumns === 2 ||
    (project.backColumns === 'auto' &&
      entries.length >= 5 &&
      (bodyW >= 2.75 * dpi || bodyH <= 4.3 * dpi));
  const numCols = useTwoCols ? 2 : 1;
  const colGap = numCols === 2 ? 0.14 * dpi : 0;
  const colW = (bodyW - colGap * (numCols - 1)) / numCols;

  const baseScale = Math.max(0.8, Math.min(1.25, project.backFontScale || 1));
  const splitIndex = numCols === 2 ? Math.ceil(entries.length / 2) : entries.length;
  const columns =
    numCols === 2
      ? [entries.slice(0, splitIndex), entries.slice(splitIndex)]
      : [entries];

  interface LaidOutItem {
    entry: BackRenderEntry;
    thumbSize: number;
    lSize: number;
    cSize: number;
    lLines: string[];
    cLines: string[];
    rowH: number;
  }

  let bestFit: { cols: LaidOutItem[][]; rowGap: number } | null = null;
  for (let s = 1.0 * baseScale; s >= 0.56; s -= 0.05) {
    const lSize = Math.max(5.5, (8.6 * dpi) / 72 * s);
    const cSize = Math.max(5.0, (7.6 * dpi) / 72 * s);
    const thumbSize = isThumbList
      ? Math.max(0.24 * dpi, Math.min(0.42 * dpi, 0.36 * dpi * s))
      : 0;
    const rowGap = Math.max(0.04 * dpi, 0.075 * dpi * s);
    const textOffset = isThumbList ? thumbSize + 0.075 * dpi : 0;
    const textW = Math.max(20, colW - textOffset);

    let fitsAll = true;
    const computedCols: LaidOutItem[][] = columns.map((colEntries) =>
      colEntries.map((entry) => {
        const prefix = isThumbList ? '' : `${entry.number}. `;
        ctx.font = `700 ${lSize}px "DM Sans", sans-serif`;
        const lLines = wrapTextLines(ctx, `${prefix}${entry.label}`, textW);
        ctx.font = `400 ${cSize}px "DM Sans", sans-serif`;
        const cLines = entry.caption
          ? wrapTextLines(ctx, entry.caption, textW)
          : [];
        const textH =
          lLines.length * lSize * 1.18 +
          (cLines.length ? cLines.length * cSize * 1.24 + 1.5 : 0);
        const rowH = Math.max(thumbSize, textH);
        return { entry, thumbSize, lSize, cSize, lLines, cLines, rowH };
      })
    );

    for (const colItems of computedCols) {
      const totalColH =
        colItems.reduce((acc, it) => acc + it.rowH, 0) +
        Math.max(0, colItems.length - 1) * rowGap;
      if (totalColH > bodyH) {
        fitsAll = false;
        break;
      }
    }

    bestFit = { cols: computedCols, rowGap };
    if (fitsAll) break;
  }

  if (bestFit) {
    bestFit.cols.forEach((colItems, colIdx) => {
      const x = bodyX + colIdx * (colW + colGap);
      let y = bodyY;

      for (const itemLayout of colItems) {
        if (y + 4 > bodyY + bodyH) break;
        const { entry, thumbSize, lSize, cSize, lLines, cLines, rowH } =
          itemLayout;

        if (isThumbList && thumbSize > 0) {
          const img = entry.item
            ? imageCache.get(entry.item.dataUrl)
            : undefined;
          if (entry.item && img) {
            drawCroppedPhoto(
              ctx,
              img,
              entry.item,
              x,
              y,
              thumbSize,
              thumbSize,
              Math.max(2, 0.025 * dpi),
              isBw
            );
            ctx.save();
            roundedRectPath(
              ctx,
              x,
              y,
              thumbSize,
              thumbSize,
              Math.max(2, 0.025 * dpi)
            );
            ctx.strokeStyle = lineMuted;
            ctx.lineWidth = Math.max(0.6, (0.45 * dpi) / 72);
            ctx.stroke();
            ctx.restore();
          } else {
            drawEmptySlot(
              ctx,
              x,
              y,
              thumbSize,
              thumbSize,
              Math.max(2, 0.025 * dpi),
              dpi,
              String(entry.number),
              false
            );
          }
        }

        const textX = isThumbList ? x + thumbSize + 0.075 * dpi : x;
        let ty = y;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = inkPrimary;
        ctx.font = `700 ${lSize}px "DM Sans", sans-serif`;
        for (const line of lLines) {
          ctx.fillText(line, textX, ty);
          ty += lSize * 1.18;
        }

        if (cLines.length > 0) {
          ty += 1.5;
          ctx.fillStyle = inkBody;
          ctx.font = `400 ${cSize}px "DM Sans", sans-serif`;
          for (const line of cLines) {
            ctx.fillText(line, textX, ty);
            ty += cSize * 1.24;
          }
        }

        y += rowH + bestFit.rowGap;
      }
    });
  }

  return layout;
}
