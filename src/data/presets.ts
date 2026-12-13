import type {
  CardProject,
  GridMode,
  SheetPresetId,
  ThemeId,
  TrimPresetId,
} from '../types';

export interface TrimPreset {
  id: TrimPresetId;
  label: string;
  shortLabel: string;
  widthIn: number;
  heightIn: number;
  hint: string;
}

export const TRIM_PRESETS: TrimPreset[] = [
  {
    id: '4x6',
    label: '4" × 6" Standard Photo Insert',
    shortLabel: '4" × 6"',
    widthIn: 4.0,
    heightIn: 6.0,
    hint: '2-up on Letter or 1-up on 4×6 photo paper',
  },
  {
    id: '3x5',
    label: '3" × 5" Compact Card Insert',
    shortLabel: '3" × 5"',
    widthIn: 3.0,
    heightIn: 5.0,
    hint: 'Fits 4-up on Letter! Great for smaller envelopes',
  },
  {
    id: '4.75x6.75',
    label: '4.75" × 6.75" (Fits Inside 5×7 Card)',
    shortLabel: '4.75" × 6.75"',
    widthIn: 4.75,
    heightIn: 6.75,
    hint: 'Slips neatly inside a folded 5" × 7" (A7) card',
  },
  {
    id: '5x7',
    label: '5" × 7" Full A7 Insert',
    shortLabel: '5" × 7"',
    widthIn: 5.0,
    heightIn: 7.0,
    hint: '2-up on Letter or 1-up on 5×7 photo paper',
  },
  {
    id: '5.5x8.5',
    label: '5.5" × 8.5" Half-Letter',
    shortLabel: '5.5" × 8.5"',
    widthIn: 5.5,
    heightIn: 8.5,
    hint: '2-up on Letter with one crisp center cut',
  },
  {
    id: 'custom',
    label: 'Custom Dimensions',
    shortLabel: 'Custom',
    widthIn: 4.0,
    heightIn: 6.0,
    hint: 'Set any width and height (2.0" to 8.5")',
  },
];

export interface SheetPreset {
  id: SheetPresetId;
  label: string;
  widthIn: number;
  heightIn: number;
  description: string;
}

export const SHEET_PRESETS: SheetPreset[] = [
  {
    id: 'letter',
    label: '8.5" × 11" US Letter',
    widthIn: 8.5,
    heightIn: 11.0,
    description: 'Standard Kinko’s cardstock or home printer paper',
  },
  {
    id: 'photo-4x6',
    label: '4" × 6" Photo Paper (1-up)',
    widthIn: 4.0,
    heightIn: 6.0,
    description: 'Pre-cut borderless inkjet photo sheets',
  },
  {
    id: 'photo-5x7',
    label: '5" × 7" Photo Paper (1-up)',
    widthIn: 5.0,
    heightIn: 7.0,
    description: 'Pre-cut 5×7 photo cardstock tray',
  },
];

export interface HeroLayoutCellSpec {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

export interface HeroLayoutDefinition {
  id: Exclude<GridMode, 'uniform'>;
  label: string;
  description: string;
  totalCols: number;
  totalRows: number;
  cells: HeroLayoutCellSpec[];
}

export const HERO_LAYOUTS: Record<
  Exclude<GridMode, 'uniform'>,
  HeroLayoutDefinition
> = {
  'hero-9': {
    id: 'hero-9',
    label: '9-Photo Hero Spotlight',
    description: '1 large 2×2 feature photo + 8 surrounding snapshots',
    totalCols: 3,
    totalRows: 4,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 2 },
      { col: 2, row: 0, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 3, colSpan: 1, rowSpan: 1 },
    ],
  },
  'hero-6': {
    id: 'hero-6',
    label: '6-Photo Hero Grid',
    description: '1 large 2×2 centerpiece + 5 supporting frames',
    totalCols: 3,
    totalRows: 3,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 2 },
      { col: 2, row: 0, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 2, colSpan: 1, rowSpan: 1 },
    ],
  },
  'hero-5': {
    id: 'hero-5',
    label: '5-Photo Top Banner',
    description: '1 wide panoramic photo + 4 square/portrait snapshots',
    totalCols: 2,
    totalRows: 3,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 1 },
      { col: 0, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 2, colSpan: 1, rowSpan: 1 },
    ],
  },
};

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  swatchColors: [string, string, string];
  textColor: string;
  accentColor: string;
  bgColor: string;
  backBgColor: string;
  headlineFont: string;
}

export const THEME_META: Record<ThemeId, ThemeMeta> = {
  'pine-holly': {
    id: 'pine-holly',
    name: 'Pine & Holly Botanical',
    tagline: 'Evergreen boughs & crimson berries on warm cream',
    swatchColors: ['#1B3B2B', '#9E2A2B', '#FAF6EE'],
    textColor: '#1B3B2B',
    accentColor: '#9E2A2B',
    bgColor: '#FAF6EE',
    backBgColor: '#FCF9F3',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'candy-cane': {
    id: 'candy-cane',
    name: 'Candy-Cane Stripe',
    tagline: 'Crisp peppermint border with classic forest trim',
    swatchColors: ['#B2262A', '#F7ECE6', '#1B4332'],
    textColor: '#8B1E22',
    accentColor: '#1B4332',
    bgColor: '#FFFDF9',
    backBgColor: '#FFFDF9',
    headlineFont: '"Mountains of Christmas", "Playfair Display", serif',
  },
  'cream-gold': {
    id: 'cream-gold',
    name: 'Cream & Gold Line Art',
    tagline: 'Heirloom cotton stock with double metallic rules',
    swatchColors: ['#FBF8F1', '#B58E3E', '#3A3022'],
    textColor: '#3A3022',
    accentColor: '#B58E3E',
    bgColor: '#FBF8F1',
    backBgColor: '#FDFBF7',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'winter-navy': {
    id: 'winter-navy',
    name: 'Winter Navy Snowflake',
    tagline: 'Midnight blue frame with crisp ice-silver snowflakes',
    swatchColors: ['#13233A', '#D6E2EE', '#FAFBFD'],
    textColor: '#F5F8FC',
    accentColor: '#C5D8EA',
    bgColor: '#13233A',
    backBgColor: '#F7F9FC',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'tartan-plaid': {
    id: 'tartan-plaid',
    name: 'Tartan Plaid',
    tagline: 'Heritage holiday weave with warm ivory photo mat',
    swatchColors: ['#173A28', '#8F1D22', '#C59B3B'],
    textColor: '#173A28',
    accentColor: '#8F1D22',
    bgColor: '#FCF9F2',
    backBgColor: '#FCF9F2',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  minimalist: {
    id: 'minimalist',
    name: 'Clean Minimalist',
    tagline: 'Gallery white mat with fine editorial typography',
    swatchColors: ['#FFFFFF', '#262626', '#9A7B4F'],
    textColor: '#1F1F1F',
    accentColor: '#8C6D3F',
    bgColor: '#FFFFFF',
    backBgColor: '#FFFFFF',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
};

export const THEME_LIST: ThemeMeta[] = Object.values(THEME_META);

export function getCardTrimDimensionsIn(project: Pick<
  CardProject,
  'trimPresetId' | 'customWidthIn' | 'customHeightIn' | 'orientation'
>): { widthIn: number; heightIn: number } {
  const preset =
    TRIM_PRESETS.find((p) => p.id === project.trimPresetId) ?? TRIM_PRESETS[0];
  const baseW =
    project.trimPresetId === 'custom'
      ? Math.max(2, Math.min(8.5, project.customWidthIn || 4))
      : preset.widthIn;
  const baseH =
    project.trimPresetId === 'custom'
      ? Math.max(2, Math.min(11, project.customHeightIn || 6))
      : preset.heightIn;

  const shortSide = Math.min(baseW, baseH);
  const longSide = Math.max(baseW, baseH);

  return project.orientation === 'portrait'
    ? { widthIn: shortSide, heightIn: longSide }
    : { widthIn: longSide, heightIn: shortSide };
}

export function getSheetDimensionsIn(sheetPresetId: SheetPresetId): {
  widthIn: number;
  heightIn: number;
} {
  const preset =
    SHEET_PRESETS.find((s) => s.id === sheetPresetId) ?? SHEET_PRESETS[0];
  return { widthIn: preset.widthIn, heightIn: preset.heightIn };
}
