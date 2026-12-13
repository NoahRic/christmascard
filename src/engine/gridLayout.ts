import {
  HERO_LAYOUTS,
  getCardTrimDimensionsIn,
  type HeroLayoutCellSpec,
} from '../data/presets';
import type { CardPhotoItem, CardProject } from '../types';

export interface RectIn {
  xIn: number;
  yIn: number;
  wIn: number;
  hIn: number;
}

export interface ComputedGridCell extends RectIn {
  slotIndex: number;
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  isGreetingTile: boolean;
  photoIndex: number | null;
  photoNumber: number | null;
}

export interface ComputedCardLayout {
  cardWidthIn: number;
  cardHeightIn: number;
  borderIn: number;
  photoGapIn: number;
  cornerRadiusIn: number;
  hasTopHeader: boolean;
  hasBottomFooter: boolean;
  headerRectIn: RectIn | null;
  footerRectIn: RectIn | null;
  gridBoundsIn: RectIn;
  totalCols: number;
  totalRows: number;
  cells: ComputedGridCell[];
  activePhotoSlots: number;
}

export function getGridSpecs(project: Pick<
  CardProject,
  'gridMode' | 'gridRows' | 'gridCols'
>): { totalCols: number; totalRows: number; specs: HeroLayoutCellSpec[] } {
  if (project.gridMode !== 'uniform') {
    const hero = HERO_LAYOUTS[project.gridMode];
    return {
      totalCols: hero.totalCols,
      totalRows: hero.totalRows,
      specs: hero.cells,
    };
  }

  const rows = Math.max(1, Math.min(4, Math.round(project.gridRows || 3)));
  const cols = Math.max(1, Math.min(4, Math.round(project.gridCols || 3)));
  const specs: HeroLayoutCellSpec[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      specs.push({ col: c, row: r, colSpan: 1, rowSpan: 1 });
    }
  }
  return { totalCols: cols, totalRows: rows, specs };
}

export function getTotalSlotCount(
  project: Pick<CardProject, 'gridMode' | 'gridRows' | 'gridCols'>
): number {
  return getGridSpecs(project).specs.length;
}

export function computeCardLayout(project: CardProject): ComputedCardLayout {
  const { widthIn: cardWidthIn, heightIn: cardHeightIn } =
    getCardTrimDimensionsIn(project);

  const minDim = Math.min(cardWidthIn, cardHeightIn);
  const borderIn = Math.max(
    0.06,
    Math.min(project.borderWidthIn, minDim * 0.16)
  );
  const photoGapIn = Math.max(0, Math.min(project.photoGapIn, 0.25));
  const cornerRadiusIn = Math.max(0, Math.min(project.cornerRadiusIn, 0.2));

  const hasTopHeader =
    (project.headerPosition === 'top' || project.headerPosition === 'both') &&
    project.headerText.trim().length > 0;
  const hasBottomFooter =
    (project.headerPosition === 'bottom' ||
      project.headerPosition === 'both') &&
    project.footerText.trim().length > 0;

  const headerLineCount = hasTopHeader
    ? project.headerText.trim().split(/\r?\n/).length
    : 0;
  const footerLineCount = hasBottomFooter
    ? project.footerText.trim().split(/\r?\n/).length
    : 0;

  const baseHeaderH = Math.min(0.46, Math.max(0.26, cardHeightIn * 0.066));
  const headerH = hasTopHeader
    ? Math.min(
        cardHeightIn * 0.24,
        baseHeaderH * (1 + Math.max(0, headerLineCount - 1) * 0.56)
      )
    : 0;
  const headerGap = hasTopHeader ? Math.max(0.05, photoGapIn * 0.85) : 0;

  const baseFooterH = Math.min(0.34, Math.max(0.22, cardHeightIn * 0.048));
  const footerH = hasBottomFooter
    ? Math.min(
        cardHeightIn * 0.16,
        baseFooterH * (1 + Math.max(0, footerLineCount - 1) * 0.56)
      )
    : 0;
  const footerGap = hasBottomFooter ? Math.max(0.05, photoGapIn * 0.85) : 0;

  const contentX = borderIn;
  const contentW = Math.max(0.5, cardWidthIn - borderIn * 2);

  const headerRectIn: RectIn | null = hasTopHeader
    ? {
        xIn: contentX,
        yIn: borderIn,
        wIn: contentW,
        hIn: headerH,
      }
    : null;

  const footerRectIn: RectIn | null = hasBottomFooter
    ? {
        xIn: contentX,
        yIn: cardHeightIn - borderIn - footerH,
        wIn: contentW,
        hIn: footerH,
      }
    : null;

  const gridTop = borderIn + headerH + headerGap;
  const gridBottom = cardHeightIn - borderIn - footerH - footerGap;
  const gridBoundsIn: RectIn = {
    xIn: contentX,
    yIn: gridTop,
    wIn: contentW,
    hIn: Math.max(0.5, gridBottom - gridTop),
  };

  const { totalCols, totalRows, specs } = getGridSpecs(project);

  const totalGapX = photoGapIn * Math.max(0, totalCols - 1);
  const totalGapY = photoGapIn * Math.max(0, totalRows - 1);
  const unitW = Math.max(0.1, (gridBoundsIn.wIn - totalGapX) / totalCols);
  const unitH = Math.max(0.1, (gridBoundsIn.hIn - totalGapY) / totalRows);

  const greetingIdx =
    project.greetingSlotIndex !== null &&
    project.greetingSlotIndex >= 0 &&
    project.greetingSlotIndex < specs.length
      ? project.greetingSlotIndex
      : null;

  let nextPhotoIndex = 0;
  const cells: ComputedGridCell[] = specs.map((spec, idx) => {
    const xIn = gridBoundsIn.xIn + spec.col * (unitW + photoGapIn);
    const yIn = gridBoundsIn.yIn + spec.row * (unitH + photoGapIn);
    const wIn = spec.colSpan * unitW + (spec.colSpan - 1) * photoGapIn;
    const hIn = spec.rowSpan * unitH + (spec.rowSpan - 1) * photoGapIn;

    const isGreetingTile = greetingIdx === idx;
    const photoIndex = isGreetingTile ? null : nextPhotoIndex++;
    const photoNumber = photoIndex !== null ? photoIndex + 1 : null;

    return {
      slotIndex: idx,
      col: spec.col,
      row: spec.row,
      colSpan: spec.colSpan,
      rowSpan: spec.rowSpan,
      xIn,
      yIn,
      wIn,
      hIn,
      isGreetingTile,
      photoIndex,
      photoNumber,
    };
  });

  return {
    cardWidthIn,
    cardHeightIn,
    borderIn,
    photoGapIn,
    cornerRadiusIn,
    hasTopHeader,
    hasBottomFooter,
    headerRectIn,
    footerRectIn,
    gridBoundsIn,
    totalCols,
    totalRows,
    cells,
    activePhotoSlots: nextPhotoIndex,
  };
}

export function calculateEffectiveDpi(
  item: Pick<CardPhotoItem, 'width' | 'height' | 'rotation' | 'zoom'>,
  slotWIn: number,
  slotHIn: number
): number {
  if (!item.width || !item.height || slotWIn <= 0 || slotHIn <= 0) return 0;
  const rotated = item.rotation === 90 || item.rotation === 270;
  const imgW = rotated ? item.height : item.width;
  const imgH = rotated ? item.width : item.height;
  const imgAspect = imgW / imgH;
  const slotAspect = slotWIn / slotHIn;
  const zoom = Math.max(1, item.zoom || 1);

  const visibleSrcW =
    (imgAspect > slotAspect ? imgH * slotAspect : imgW) / zoom;
  return Math.round(visibleSrcW / slotWIn);
}

export function hitTestCell(
  layout: ComputedCardLayout,
  xIn: number,
  yIn: number
): ComputedGridCell | null {
  for (const cell of layout.cells) {
    if (
      xIn >= cell.xIn &&
      xIn <= cell.xIn + cell.wIn &&
      yIn >= cell.yIn &&
      yIn <= cell.yIn + cell.hIn
    ) {
      return cell;
    }
  }
  return null;
}
