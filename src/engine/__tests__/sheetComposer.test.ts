import { describe, expect, it } from 'vitest';
import { createDemoProject } from '../../data/demoProject';
import { calculateEffectiveDpi, computeCardLayout } from '../gridLayout';
import {
  canFitNUp,
  computeSheetImposition,
  getBackRotationDeg,
} from '../sheetComposer';
import { formatExportDpiLabel, getExportDpis } from '../../utils/pdfExporter';

describe('sheetComposer imposition & duplex geometry', () => {
  it('places 4x6 inserts 2-up rotated -90 deg on US Letter with symmetric margins', () => {
    const proj = createDemoProject();
    proj.trimPresetId = '4x6';
    proj.printConfig.sheetPresetId = 'letter';
    proj.printConfig.nUpMode = '2-up';
    proj.printConfig.cutSpacingMode = 'spaced-bleed';

    const plan = computeSheetImposition(proj);
    expect(plan.perSheet).toBe(2);
    expect(plan.cols).toBe(1);
    expect(plan.rows).toBe(2);
    expect(plan.frontRotationDeg).toBe(-90);
    expect(plan.backRotationDeg).toBe(90);
    expect(plan.marginXIn).toBeCloseTo(1.25, 3);
    expect(plan.marginYIn).toBeCloseTo(1.375, 3);
  });

  it('places 3x5 inserts 4-up upright on US Letter to double print yield', () => {
    const proj = createDemoProject();
    proj.trimPresetId = '3x5';
    proj.printConfig.sheetPresetId = 'letter';
    proj.printConfig.nUpMode = '4-up';
    proj.printConfig.cutSpacingMode = 'spaced-bleed';

    expect(canFitNUp(3, 5, 8.5, 11, '4-up', 'spaced-bleed')).toBe(true);
    const plan = computeSheetImposition(proj);
    expect(plan.perSheet).toBe(4);
    expect(plan.cols).toBe(2);
    expect(plan.rows).toBe(2);
    expect(plan.frontRotationDeg).toBe(0);
    expect(plan.backRotationDeg).toBe(0);
    expect(plan.marginXIn).toBeCloseTo(1.125, 3);
    expect(plan.marginYIn).toBeCloseTo(0.375, 3);
  });

  it('supports 4.75x6.75 and 5x7 2-up on US Letter', () => {
    const proj = createDemoProject();
    proj.trimPresetId = '4.75x6.75';
    proj.printConfig.nUpMode = '2-up';
    const plan475 = computeSheetImposition(proj);
    expect(plan475.perSheet).toBe(2);
    expect(plan475.frontRotationDeg).toBe(-90);
    expect(plan475.backRotationDeg).toBe(90);

    proj.trimPresetId = '5x7';
    const plan57 = computeSheetImposition(proj);
    expect(plan57.perSheet).toBe(2);
    expect(plan57.frontRotationDeg).toBe(-90);
    expect(plan57.marginXIn).toBeCloseTo(0.75, 3);
    expect(plan57.marginYIn).toBeCloseTo(0.375, 3);
  });

  it('auto-adjusts gap to zero for 5.5x8.5 Half-Letter 2-up', () => {
    const proj = createDemoProject();
    proj.trimPresetId = '5.5x8.5';
    proj.printConfig.nUpMode = '2-up';
    proj.printConfig.cutSpacingMode = 'spaced-bleed';

    const plan = computeSheetImposition(proj);
    expect(plan.perSheet).toBe(2);
    expect(plan.gapAdjustedToZero).toBe(true);
    expect(plan.gapIn).toBe(0);
    expect(plan.marginXIn).toBeCloseTo(0, 3);
    expect(plan.marginYIn).toBeCloseTo(0, 3);
  });

  it('computes correct duplex rotations and applies mm calibration nudges only to back', () => {
    expect(getBackRotationDeg(0, 'long-edge')).toBe(0);
    expect(getBackRotationDeg(-90, 'long-edge')).toBe(90);
    expect(getBackRotationDeg(0, 'short-edge')).toBe(180);
    expect(getBackRotationDeg(-90, 'short-edge')).toBe(-90);

    const proj = createDemoProject();
    proj.printConfig.duplexFlip = 'short-edge';
    proj.printConfig.nudgeXMm = 2.54; // 0.1 inch
    proj.printConfig.nudgeYMm = -2.54; // -0.1 inch

    const plan = computeSheetImposition(proj);
    expect(plan.backRotationDeg).toBe(-90);
    const f0 = plan.frontPlacements[0];
    const b0 = plan.backPlacements[0];
    expect(b0.centerXIn).toBeCloseTo(f0.centerXIn + 0.1, 4);
    expect(b0.centerYIn).toBeCloseTo(11 - f0.centerYIn - 0.1, 4);
  });
});

describe('gridLayout & greeting tile sequential mapping', () => {
  it('maps 8 photos sequentially around center greeting tile #5 without losing indices', () => {
    const proj = createDemoProject();
    proj.gridMode = 'uniform';
    proj.gridRows = 3;
    proj.gridCols = 3;
    proj.greetingSlotIndex = 4;

    const layout = computeCardLayout(proj);
    expect(layout.cells).toHaveLength(9);
    expect(layout.activePhotoSlots).toBe(8);
    expect(layout.cells[4].isGreetingTile).toBe(true);
    expect(layout.cells[4].photoIndex).toBeNull();
    expect(layout.cells[3].photoIndex).toBe(3);
    expect(layout.cells[3].photoNumber).toBe(4);
    expect(layout.cells[5].photoIndex).toBe(4);
    expect(layout.cells[5].photoNumber).toBe(5);
    expect(layout.cells[8].photoIndex).toBe(7);
    expect(layout.cells[8].photoNumber).toBe(8);
  });

  it('calculates effective DPI factoring rotation and zoom', () => {
    const dpi1x = calculateEffectiveDpi(
      { width: 600, height: 800, rotation: 0, zoom: 1 },
      2,
      2.66
    );
    expect(dpi1x).toBeGreaterThanOrEqual(295);

    const dpi2x = calculateEffectiveDpi(
      { width: 600, height: 800, rotation: 0, zoom: 2 },
      2,
      2.66
    );
    expect(dpi2x).toBe(Math.round(dpi1x / 2));
  });

  it('expands headerRectIn height cleanly for multi-line header endlines', () => {
    const proj = createDemoProject();
    proj.headerPosition = 'top';
    proj.headerText = 'Merry Christmas 2026';
    const singleLayout = computeCardLayout(proj);

    proj.headerText = 'Merry Christmas 2026\nThe Richards Family';
    const multiLayout = computeCardLayout(proj);

    expect(multiLayout.headerRectIn).not.toBeNull();
    expect(singleLayout.headerRectIn).not.toBeNull();
    expect(multiLayout.headerRectIn!.hIn).toBeGreaterThan(
      singleLayout.headerRectIn!.hIn
    );
    expect(multiLayout.headerRectIn!.hIn).toBeLessThanOrEqual(
      multiLayout.cardHeightIn * 0.24
    );
    expect(multiLayout.gridBoundsIn.yIn).toBeGreaterThan(
      singleLayout.gridBoundsIn.yIn
    );
  });

  it('resolves Normal (300/300) and High (720/600 home, 600/600 Kinkos) export DPIs', () => {
    expect(
      getExportDpis({ workflow: 'home-split', printQuality: 'normal' })
    ).toEqual({ frontDpi: 300, backDpi: 300 });
    expect(
      getExportDpis({ workflow: 'kinkos-duplex', printQuality: 'normal' })
    ).toEqual({ frontDpi: 300, backDpi: 300 });

    expect(
      getExportDpis({ workflow: 'home-split', printQuality: 'high' })
    ).toEqual({ frontDpi: 720, backDpi: 600 });
    expect(
      getExportDpis({ workflow: 'home-manual-duplex', printQuality: 'high' })
    ).toEqual({ frontDpi: 720, backDpi: 600 });
    expect(
      getExportDpis({ workflow: 'kinkos-duplex', printQuality: 'high' })
    ).toEqual({ frontDpi: 600, backDpi: 600 });

    expect(
      formatExportDpiLabel({ workflow: 'home-split', printQuality: 'high' })
    ).toBe('720/600 DPI');
    expect(
      formatExportDpiLabel({ workflow: 'kinkos-duplex', printQuality: 'high' })
    ).toBe('600 DPI');
    expect(
      formatExportDpiLabel({ workflow: 'home-split', printQuality: 'normal' })
    ).toBe('300 DPI');
  });
});
