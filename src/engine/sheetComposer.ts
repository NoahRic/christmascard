import { getCardTrimDimensionsIn, getSheetDimensionsIn } from '../data/presets';
import type {
  CardProject,
  CutSpacingMode,
  DuplexFlip,
  NUpMode,
} from '../types';
import {
  renderCardBack,
  renderCardFront,
  type ImageCache,
} from './cardRenderer';
import { computeCardLayout } from './gridLayout';

export interface SheetCardPlacement {
  index: number;
  centerXIn: number;
  centerYIn: number;
  widthIn: number;
  heightIn: number;
  rotationDeg: 0 | -90 | 90 | 180;
}

export interface SheetImpositionPlan {
  sheetWidthIn: number;
  sheetHeightIn: number;
  cardWidthIn: number;
  cardHeightIn: number;
  cols: number;
  rows: number;
  perSheet: number;
  requestedNUp: NUpMode;
  actualNUp: NUpMode;
  frontRotationDeg: 0 | -90;
  backRotationDeg: 0 | 90 | -90 | 180;
  gapIn: number;
  bleedIn: number;
  gapAdjustedToZero: boolean;
  marginXIn: number;
  marginYIn: number;
  frontPlacements: SheetCardPlacement[];
  backPlacements: SheetCardPlacement[];
  frontTrimLinesXIn: number[];
  frontTrimLinesYIn: number[];
  backTrimLinesXIn: number[];
  backTrimLinesYIn: number[];
}

export function getBackRotationDeg(
  frontRotDeg: 0 | -90,
  duplexFlip: DuplexFlip
): 0 | 90 | -90 | 180 {
  if (duplexFlip === 'long-edge') {
    return frontRotDeg === 0 ? 0 : 90;
  }
  return frontRotDeg === 0 ? 180 : -90;
}

interface CandidateGrid {
  cols: number;
  rows: number;
  rotDeg: 0 | -90;
  drawnW: number;
  drawnH: number;
  marginX: number;
  marginY: number;
  minMargin: number;
}

function findBestGridFit(
  cardW: number,
  cardH: number,
  sheetW: number,
  sheetH: number,
  targetCount: 1 | 2 | 4,
  gapIn: number
): CandidateGrid | null {
  const layouts: Array<{ cols: number; rows: number }> =
    targetCount === 1
      ? [{ cols: 1, rows: 1 }]
      : targetCount === 2
        ? [
            { cols: 2, rows: 1 },
            { cols: 1, rows: 2 },
          ]
        : [
            { cols: 2, rows: 2 },
            { cols: 1, rows: 4 },
            { cols: 4, rows: 1 },
          ];

  const rotations: Array<0 | -90> = [0, -90];
  let best: CandidateGrid | null = null;
  const EPS = 0.002;

  for (const { cols, rows } of layouts) {
    for (const rotDeg of rotations) {
      const drawnW = rotDeg === 0 ? cardW : cardH;
      const drawnH = rotDeg === 0 ? cardH : cardW;
      const totalW = cols * drawnW + Math.max(0, cols - 1) * gapIn;
      const totalH = rows * drawnH + Math.max(0, rows - 1) * gapIn;

      if (totalW <= sheetW + EPS && totalH <= sheetH + EPS) {
        const marginX = Math.max(0, (sheetW - totalW) / 2);
        const marginY = Math.max(0, (sheetH - totalH) / 2);
        const minMargin = Math.min(marginX, marginY);
        if (!best || minMargin > best.minMargin + 0.0001) {
          best = {
            cols,
            rows,
            rotDeg,
            drawnW,
            drawnH,
            marginX,
            marginY,
            minMargin,
          };
        }
      }
    }
  }
  return best;
}

export function canFitNUp(
  cardW: number,
  cardH: number,
  sheetW: number,
  sheetH: number,
  nUp: NUpMode,
  cutSpacingMode: CutSpacingMode
): boolean {
  const target = nUp === '4-up' ? 4 : nUp === '2-up' ? 2 : 1;
  const gap = cutSpacingMode === 'spaced-bleed' ? 0.25 : 0;
  return (
    findBestGridFit(cardW, cardH, sheetW, sheetH, target, gap) !== null ||
    findBestGridFit(cardW, cardH, sheetW, sheetH, target, 0) !== null
  );
}

export function computeSheetImposition(project: CardProject): SheetImpositionPlan {
  const { widthIn: cardW, heightIn: cardH } = getCardTrimDimensionsIn(project);
  const { widthIn: sheetW, heightIn: sheetH } = getSheetDimensionsIn(
    project.printConfig.sheetPresetId
  );

  const requestedNUp: NUpMode =
    project.printConfig.sheetPresetId !== 'letter'
      ? '1-up'
      : project.printConfig.nUpMode;

  const desiredGap =
    project.printConfig.cutSpacingMode === 'spaced-bleed' && requestedNUp !== '1-up'
      ? 0.25
      : 0;
  const desiredBleed =
    project.printConfig.cutSpacingMode === 'spaced-bleed' ? 0.0625 : 0;

  let actualNUp: NUpMode = requestedNUp;
  let gapIn = desiredGap;
  let bleedIn = desiredBleed;
  let gapAdjustedToZero = false;

  const tryFit = (nUp: NUpMode) => {
    const count = nUp === '4-up' ? 4 : nUp === '2-up' ? 2 : 1;
    let fit = findBestGridFit(cardW, cardH, sheetW, sheetH, count, desiredGap);
    if (fit) return { fit, usedGap: desiredGap, usedBleed: desiredBleed, zeroed: false };
    if (desiredGap > 0) {
      fit = findBestGridFit(cardW, cardH, sheetW, sheetH, count, 0);
      if (fit) return { fit, usedGap: 0, usedBleed: 0, zeroed: true };
    }
    return null;
  };

  let resolved = tryFit(requestedNUp);
  if (!resolved && requestedNUp === '4-up') {
    actualNUp = '2-up';
    resolved = tryFit('2-up');
  }
  if (!resolved) {
    actualNUp = '1-up';
    resolved = tryFit('1-up');
  }

  // Fallback for oversized custom cards on small sheets
  const fit: CandidateGrid =
    resolved?.fit ??
    ({
      cols: 1,
      rows: 1,
      rotDeg: 0,
      drawnW: Math.min(cardW, sheetW),
      drawnH: Math.min(cardH, sheetH),
      marginX: Math.max(0, (sheetW - cardW) / 2),
      marginY: Math.max(0, (sheetH - cardH) / 2),
      minMargin: 0,
    } as CandidateGrid);

  if (resolved) {
    gapIn = resolved.usedGap;
    bleedIn = resolved.usedBleed;
    gapAdjustedToZero = resolved.zeroed;
  }

  // Prevent bleed from extending beyond sheet boundary on tight fits
  if (bleedIn > 0 && (fit.marginX < bleedIn || fit.marginY < bleedIn)) {
    bleedIn = Math.min(bleedIn, Math.max(0, Math.min(fit.marginX, fit.marginY)));
  }

  const frontPlacements: SheetCardPlacement[] = [];
  const xSet = new Set<number>();
  const ySet = new Set<number>();

  let idx = 0;
  for (let r = 0; r < fit.rows; r++) {
    for (let c = 0; c < fit.cols; c++) {
      const left = fit.marginX + c * (fit.drawnW + gapIn);
      const top = fit.marginY + r * (fit.drawnH + gapIn);
      const cx = left + fit.drawnW / 2;
      const cy = top + fit.drawnH / 2;

      frontPlacements.push({
        index: idx++,
        centerXIn: cx,
        centerYIn: cy,
        widthIn: fit.drawnW,
        heightIn: fit.drawnH,
        rotationDeg: fit.rotDeg,
      });

      xSet.add(Number(left.toFixed(4)));
      xSet.add(Number((left + fit.drawnW).toFixed(4)));
      ySet.add(Number(top.toFixed(4)));
      ySet.add(Number((top + fit.drawnH).toFixed(4)));
    }
  }

  const nudgeXIn = (project.printConfig.nudgeXMm || 0) / 25.4;
  const nudgeYIn = (project.printConfig.nudgeYMm || 0) / 25.4;
  const backRotationDeg = getBackRotationDeg(
    fit.rotDeg,
    project.printConfig.duplexFlip
  );

  const bxSet = new Set<number>();
  const bySet = new Set<number>();

  const backPlacements: SheetCardPlacement[] = frontPlacements.map((fp) => {
    const cx =
      (project.printConfig.duplexFlip === 'long-edge'
        ? sheetW - fp.centerXIn
        : fp.centerXIn) + nudgeXIn;
    const cy =
      (project.printConfig.duplexFlip === 'short-edge'
        ? sheetH - fp.centerYIn
        : fp.centerYIn) + nudgeYIn;

    const left = cx - fp.widthIn / 2;
    const top = cy - fp.heightIn / 2;
    bxSet.add(Number(left.toFixed(4)));
    bxSet.add(Number((left + fp.widthIn).toFixed(4)));
    bySet.add(Number(top.toFixed(4)));
    bySet.add(Number((top + fp.heightIn).toFixed(4)));

    return {
      index: fp.index,
      centerXIn: cx,
      centerYIn: cy,
      widthIn: fp.widthIn,
      heightIn: fp.heightIn,
      rotationDeg: backRotationDeg,
    };
  });

  return {
    sheetWidthIn: sheetW,
    sheetHeightIn: sheetH,
    cardWidthIn: cardW,
    cardHeightIn: cardH,
    cols: fit.cols,
    rows: fit.rows,
    perSheet: fit.cols * fit.rows,
    requestedNUp,
    actualNUp,
    frontRotationDeg: fit.rotDeg,
    backRotationDeg,
    gapIn,
    bleedIn,
    gapAdjustedToZero,
    marginXIn: fit.marginX,
    marginYIn: fit.marginY,
    frontPlacements,
    backPlacements,
    frontTrimLinesXIn: Array.from(xSet).sort((a, b) => a - b),
    frontTrimLinesYIn: Array.from(ySet).sort((a, b) => a - b),
    backTrimLinesXIn: Array.from(bxSet).sort((a, b) => a - b),
    backTrimLinesYIn: Array.from(bySet).sort((a, b) => a - b),
  };
}

function drawOuterCropMarks(
  ctx: CanvasRenderingContext2D,
  trimLinesXIn: number[],
  trimLinesYIn: number[],
  sheetWidthIn: number,
  sheetHeightIn: number,
  bleedIn: number,
  dpi: number
) {
  if (trimLinesXIn.length === 0 || trimLinesYIn.length === 0) return;
  const minX = trimLinesXIn[0];
  const maxX = trimLinesXIn[trimLinesXIn.length - 1];
  const minY = trimLinesYIn[0];
  const maxY = trimLinesYIn[trimLinesYIn.length - 1];

  const offsetIn = Math.max(0.05, bleedIn + 0.03);
  const tickLenIn = 0.16;

  ctx.save();
  ctx.strokeStyle = '#4A4A4A';
  ctx.lineWidth = Math.max(0.8, (0.5 * dpi) / 72);

  for (const xIn of trimLinesXIn) {
    const xPx = xIn * dpi;
    const topStart = Math.max(0.02, minY - offsetIn - tickLenIn) * dpi;
    const topEnd = Math.max(0.04, minY - offsetIn) * dpi;
    if (topEnd > topStart + 1) {
      ctx.beginPath();
      ctx.moveTo(xPx, topStart);
      ctx.lineTo(xPx, topEnd);
      ctx.stroke();
    }

    const botStart = Math.min(sheetHeightIn - 0.04, maxY + offsetIn) * dpi;
    const botEnd =
      Math.min(sheetHeightIn - 0.02, maxY + offsetIn + tickLenIn) * dpi;
    if (botEnd > botStart + 1) {
      ctx.beginPath();
      ctx.moveTo(xPx, botStart);
      ctx.lineTo(xPx, botEnd);
      ctx.stroke();
    }
  }

  for (const yIn of trimLinesYIn) {
    const yPx = yIn * dpi;
    const leftStart = Math.max(0.02, minX - offsetIn - tickLenIn) * dpi;
    const leftEnd = Math.max(0.04, minX - offsetIn) * dpi;
    if (leftEnd > leftStart + 1) {
      ctx.beginPath();
      ctx.moveTo(leftStart, yPx);
      ctx.lineTo(leftEnd, yPx);
      ctx.stroke();
    }

    const rightStart = Math.min(sheetWidthIn - 0.04, maxX + offsetIn) * dpi;
    const rightEnd =
      Math.min(sheetWidthIn - 0.02, maxX + offsetIn + tickLenIn) * dpi;
    if (rightEnd > rightStart + 1) {
      ctx.beginPath();
      ctx.moveTo(rightStart, yPx);
      ctx.lineTo(rightEnd, yPx);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function renderSheetPage(
  ctx: CanvasRenderingContext2D,
  project: CardProject,
  imageCache: ImageCache,
  side: 'front' | 'back',
  dpi: number,
  planInput?: SheetImpositionPlan
): SheetImpositionPlan {
  const plan = planInput ?? computeSheetImposition(project);
  const layout = computeCardLayout(project);
  const sheetW = plan.sheetWidthIn * dpi;
  const sheetH = plan.sheetHeightIn * dpi;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sheetW, sheetH);

  const placements =
    side === 'front' ? plan.frontPlacements : plan.backPlacements;

  for (const p of placements) {
    ctx.save();
    ctx.translate(p.centerXIn * dpi, p.centerYIn * dpi);
    if (p.rotationDeg !== 0) {
      ctx.rotate((p.rotationDeg * Math.PI) / 180);
    }
    ctx.translate((-plan.cardWidthIn / 2) * dpi, (-plan.cardHeightIn / 2) * dpi);

    // Clip card bleed rectangle so adjacent cards don't overlap when gap is small
    const maxBleed =
      plan.gapIn > 0
        ? Math.min(plan.bleedIn, plan.gapIn / 2)
        : 0;
    ctx.beginPath();
    ctx.rect(
      -maxBleed * dpi,
      -maxBleed * dpi,
      (plan.cardWidthIn + maxBleed * 2) * dpi,
      (plan.cardHeightIn + maxBleed * 2) * dpi
    );
    ctx.clip();

    if (side === 'front') {
      renderCardFront(ctx, project, imageCache, dpi, {
        bleedIn: maxBleed,
        layout,
      });
    } else {
      renderCardBack(ctx, project, imageCache, dpi, {
        bleedIn: maxBleed,
        layout,
      });

      if (project.printConfig.showBackDashedCutLines) {
        ctx.save();
        ctx.strokeStyle = 'rgba(90, 90, 90, 0.42)';
        ctx.lineWidth = Math.max(0.7, (0.45 * dpi) / 72);
        ctx.setLineDash([0.07 * dpi, 0.05 * dpi]);
        ctx.strokeRect(
          0,
          0,
          plan.cardWidthIn * dpi,
          plan.cardHeightIn * dpi
        );
        ctx.restore();
      }
    }
    ctx.restore();
  }

  if (project.printConfig.showCropMarks) {
    const trimX =
      side === 'front' ? plan.frontTrimLinesXIn : plan.backTrimLinesXIn;
    const trimY =
      side === 'front' ? plan.frontTrimLinesYIn : plan.backTrimLinesYIn;
    drawOuterCropMarks(
      ctx,
      trimX,
      trimY,
      plan.sheetWidthIn,
      plan.sheetHeightIn,
      plan.bleedIn,
      dpi
    );
  }

  ctx.restore();
  return plan;
}
