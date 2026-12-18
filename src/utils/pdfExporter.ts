import { jsPDF } from 'jspdf';
import { getCardTrimDimensionsIn } from '../data/presets';
import {
  preloadProjectImages,
  renderCardBack,
  renderCardFront,
  type ImageCache,
} from '../engine/cardRenderer';
import {
  canFitNUp,
  computeSheetImposition,
  renderSheetPage,
} from '../engine/sheetComposer';
import type { CardProject, PrintConfig } from '../types';

export const NORMAL_PRINT_DPI = 300;
export const HIGH_HOME_FRONT_DPI = 720;
export const HIGH_BACK_DPI = 600;
export const HIGH_KINKOS_DPI = 600;

export function getExportDpis(
  printConfig: Pick<PrintConfig, 'workflow' | 'printQuality'>
): { frontDpi: number; backDpi: number } {
  if (printConfig.printQuality !== 'high') {
    return { frontDpi: NORMAL_PRINT_DPI, backDpi: NORMAL_PRINT_DPI };
  }
  if (printConfig.workflow === 'kinkos-duplex') {
    return { frontDpi: HIGH_KINKOS_DPI, backDpi: HIGH_KINKOS_DPI };
  }
  return { frontDpi: HIGH_HOME_FRONT_DPI, backDpi: HIGH_BACK_DPI };
}

export function formatExportDpiLabel(
  printConfig: Pick<PrintConfig, 'workflow' | 'printQuality'>
): string {
  const { frontDpi, backDpi } = getExportDpis(printConfig);
  return frontDpi === backDpi ? `${frontDpi} DPI` : `${frontDpi}/${backDpi} DPI`;
}

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'christmas-card-insert'
  );
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function renderSheetToCanvas(
  project: CardProject,
  imageCache: ImageCache,
  side: 'front' | 'back',
  dpi: number
): { canvas: HTMLCanvasElement; widthIn: number; heightIn: number } {
  const plan = computeSheetImposition(project);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(plan.sheetWidthIn * dpi);
  canvas.height = Math.round(plan.sheetHeightIn * dpi);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create print canvas context');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  renderSheetPage(ctx, project, imageCache, side, dpi, plan);
  return { canvas, widthIn: plan.sheetWidthIn, heightIn: plan.sheetHeightIn };
}

export function getHomeSplitBackProject(project: CardProject): CardProject {
  if (project.printConfig.sheetPresetId === 'letter') {
    return project;
  }
  const { widthIn, heightIn } = getCardTrimDimensionsIn(project);
  const fits4 = canFitNUp(
    widthIn,
    heightIn,
    8.5,
    11,
    '4-up',
    project.printConfig.cutSpacingMode
  );
  const fits2 = canFitNUp(
    widthIn,
    heightIn,
    8.5,
    11,
    '2-up',
    project.printConfig.cutSpacingMode
  );

  return {
    ...project,
    printConfig: {
      ...project.printConfig,
      sheetPresetId: 'letter',
      nUpMode: fits4 ? '4-up' : fits2 ? '2-up' : '1-up',
      duplexFlip: 'long-edge',
    },
  };
}

export async function exportDuplexPdf(
  project: CardProject,
  imageCache: ImageCache
): Promise<void> {
  await preloadProjectImages(project, imageCache);
  const { frontDpi, backDpi } = getExportDpis(project.printConfig);
  const isHigh = project.printConfig.printQuality === 'high';
  const frontSheet = renderSheetToCanvas(project, imageCache, 'front', frontDpi);
  const backSheet = renderSheetToCanvas(project, imageCache, 'back', backDpi);

  const doc = new jsPDF({
    orientation:
      frontSheet.widthIn > frontSheet.heightIn ? 'landscape' : 'portrait',
    unit: 'in',
    format: [frontSheet.widthIn, frontSheet.heightIn],
    compress: true,
  });

  const frontDataUrl = frontSheet.canvas.toDataURL(
    'image/jpeg',
    isHigh ? 0.97 : 0.94
  );
  doc.addImage(
    frontDataUrl,
    'JPEG',
    0,
    0,
    frontSheet.widthIn,
    frontSheet.heightIn,
    undefined,
    'FAST'
  );

  doc.addPage(
    [backSheet.widthIn, backSheet.heightIn],
    backSheet.widthIn > backSheet.heightIn ? 'landscape' : 'portrait'
  );
  const backDataUrl = backSheet.canvas.toDataURL('image/png');
  doc.addImage(
    backDataUrl,
    'PNG',
    0,
    0,
    backSheet.widthIn,
    backSheet.heightIn,
    undefined,
    'FAST'
  );

  const suffix =
    project.printConfig.workflow === 'kinkos-duplex'
      ? 'kinkos-duplex'
      : 'manual-duplex';
  const dpiTag = frontDpi === backDpi ? `${frontDpi}dpi` : `${frontDpi}-${backDpi}dpi`;
  doc.save(`${slugifyTitle(project.title)}-${suffix}-${dpiTag}.pdf`);
}

export async function exportSplitFrontPdf(
  project: CardProject,
  imageCache: ImageCache
): Promise<void> {
  await preloadProjectImages(project, imageCache);
  const { frontDpi } = getExportDpis(project.printConfig);
  const isHigh = project.printConfig.printQuality === 'high';
  const frontSheet = renderSheetToCanvas(project, imageCache, 'front', frontDpi);
  const doc = new jsPDF({
    orientation:
      frontSheet.widthIn > frontSheet.heightIn ? 'landscape' : 'portrait',
    unit: 'in',
    format: [frontSheet.widthIn, frontSheet.heightIn],
    compress: true,
  });
  const frontDataUrl = frontSheet.canvas.toDataURL(
    'image/jpeg',
    isHigh ? 0.97 : 0.95
  );
  doc.addImage(
    frontDataUrl,
    'JPEG',
    0,
    0,
    frontSheet.widthIn,
    frontSheet.heightIn,
    undefined,
    'FAST'
  );
  doc.save(`${slugifyTitle(project.title)}-front-photo-sheet-${frontDpi}dpi.pdf`);
}

export async function exportSplitBackPdf(
  project: CardProject,
  imageCache: ImageCache
): Promise<void> {
  await preloadProjectImages(project, imageCache);
  const { backDpi } = getExportDpis(project.printConfig);
  const backProject = getHomeSplitBackProject(project);
  const backSheet = renderSheetToCanvas(backProject, imageCache, 'back', backDpi);
  const doc = new jsPDF({
    orientation:
      backSheet.widthIn > backSheet.heightIn ? 'landscape' : 'portrait',
    unit: 'in',
    format: [backSheet.widthIn, backSheet.heightIn],
    compress: true,
  });
  // Lossless PNG keeps fine serif caption text razor-sharp on laser printers
  const backDataUrl = backSheet.canvas.toDataURL('image/png');
  doc.addImage(
    backDataUrl,
    'PNG',
    0,
    0,
    backSheet.widthIn,
    backSheet.heightIn,
    undefined,
    'FAST'
  );
  doc.save(`${slugifyTitle(project.title)}-back-captions-sheet-${backDpi}dpi.pdf`);
}

export async function exportSingleCardPng(
  project: CardProject,
  imageCache: ImageCache,
  side: 'front' | 'back'
): Promise<void> {
  await preloadProjectImages(project, imageCache);
  const { frontDpi, backDpi } = getExportDpis(project.printConfig);
  const dpi = side === 'front' ? frontDpi : backDpi;
  const { widthIn, heightIn } = getCardTrimDimensionsIn(project);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(widthIn * dpi);
  canvas.height = Math.round(heightIn * dpi);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create PNG canvas');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (side === 'front') {
    renderCardFront(ctx, project, imageCache, dpi);
  } else {
    renderCardBack(ctx, project, imageCache, dpi);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) throw new Error('PNG generation failed');
  triggerBlobDownload(blob, `${slugifyTitle(project.title)}-${side}-${dpi}dpi.png`);
}

export async function renderPrintPagesDataUrls(
  project: CardProject,
  imageCache: ImageCache,
  includeFront: boolean,
  includeBack: boolean
): Promise<Array<{ label: string; dataUrl: string; widthIn: number; heightIn: number }>> {
  await preloadProjectImages(project, imageCache);
  const { frontDpi, backDpi } = getExportDpis(project.printConfig);
  const pages: Array<{
    label: string;
    dataUrl: string;
    widthIn: number;
    heightIn: number;
  }> = [];

  if (includeFront) {
    const front = renderSheetToCanvas(project, imageCache, 'front', frontDpi);
    pages.push({
      label: `Front Sheet (${frontDpi} DPI)`,
      dataUrl:
        frontDpi > NORMAL_PRINT_DPI
          ? front.canvas.toDataURL('image/jpeg', 0.97)
          : front.canvas.toDataURL('image/png'),
      widthIn: front.widthIn,
      heightIn: front.heightIn,
    });
  }

  if (includeBack) {
    const backProject =
      project.printConfig.workflow === 'home-split'
        ? getHomeSplitBackProject(project)
        : project;
    const back = renderSheetToCanvas(backProject, imageCache, 'back', backDpi);
    pages.push({
      label: `Back Sheet (${backDpi} DPI)`,
      dataUrl: back.canvas.toDataURL('image/png'),
      widthIn: back.widthIn,
      heightIn: back.heightIn,
    });
  }

  return pages;
}
