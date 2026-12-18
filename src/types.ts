export type TrimPresetId =
  | '4x6'
  | '3x5'
  | '4.75x6.75'
  | '5x7'
  | '5.5x8.5'
  | 'custom';

export type Orientation = 'portrait' | 'landscape';

export type GridMode = 'uniform' | 'hero-9' | 'hero-6' | 'hero-5';

export type ThemeCategory = 'Classic' | 'Botanical' | 'Cozy' | 'Winter' | 'Luxe';

export type ThemeId =
  | 'pine-holly'
  | 'candy-cane'
  | 'cream-gold'
  | 'winter-navy'
  | 'tartan-plaid'
  | 'minimalist'
  | 'evergreen-forest'
  | 'mistletoe-ivory'
  | 'winter-berries'
  | 'poinsettia-crimson'
  | 'ornament-garland'
  | 'string-lights'
  | 'classic-ribbon'
  | 'gingerbread-kraft'
  | 'buffalo-plaid'
  | 'nordic-knit'
  | 'birch-woodland'
  | 'frost-glacier'
  | 'starry-midnight'
  | 'art-deco-gala';

export type HeaderPosition = 'top' | 'bottom' | 'both' | 'none';

export type BackStyle = 'thumbnail-list' | 'spatial-grid' | 'numbered-list';

export type BackInkMode = 'festive' | 'bw-ink-saver';

export type PrintWorkflow =
  | 'kinkos-duplex'
  | 'home-split'
  | 'home-manual-duplex';

export type SheetPresetId = 'letter' | 'photo-4x6' | 'photo-5x7';

export type NUpMode = '1-up' | '2-up' | '4-up';

export type CutSpacingMode = 'edge-to-edge' | 'spaced-bleed';

export type DuplexFlip = 'long-edge' | 'short-edge';

export type PrintQuality = 'normal' | 'high';

export interface CardPhotoItem {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  label: string;
  caption: string;
  panX: number; // -1 to 1
  panY: number; // -1 to 1
  zoom: number; // 1.0 to 3.0
  rotation: 0 | 90 | 180 | 270;
  brightness: number; // 0.8 to 1.3
  warmth: number; // -20 to 20
}

export interface PrintConfig {
  workflow: PrintWorkflow;
  sheetPresetId: SheetPresetId;
  nUpMode: NUpMode;
  cutSpacingMode: CutSpacingMode;
  showCropMarks: boolean;
  showBackDashedCutLines: boolean;
  duplexFlip: DuplexFlip;
  nudgeXMm: number;
  nudgeYMm: number;
  printQuality: PrintQuality;
}

export interface CardProject {
  id: string;
  title: string;
  updatedAt: number;
  isDemo: boolean;
  trimPresetId: TrimPresetId;
  customWidthIn: number;
  customHeightIn: number;
  orientation: Orientation;
  gridMode: GridMode;
  gridRows: number;
  gridCols: number;
  greetingSlotIndex: number | null;
  greetingTileHeadline: string;
  greetingTileSubtext: string;
  themeId: ThemeId;
  borderWidthIn: number;
  photoGapIn: number;
  cornerRadiusIn: number;
  headerPosition: HeaderPosition;
  headerText: string;
  footerText: string;
  showFrontNumbers: boolean;
  backStyle: BackStyle;
  backInkMode: BackInkMode;
  backHeaderTitle: string;
  familyNote: string;
  backColumns: 'auto' | 1 | 2;
  backFontScale: number;
  mirrorSpatialGrid: boolean;
  showSpatialThumbBadge: boolean;
  items: CardPhotoItem[];
  printConfig: PrintConfig;
}
