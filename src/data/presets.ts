import type {
  CardProject,
  GridMode,
  SheetPresetId,
  ThemeCategory,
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

export const THEME_CATEGORIES: ThemeCategory[] = [
  'Botanical',
  'Classic',
  'Cozy',
  'Winter',
  'Luxe',
];

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  category: ThemeCategory;
  swatchColors: [string, string, string];
  textColor: string;
  accentColor: string;
  bgColor: string;
  backBgColor: string;
  backBorderColor: string;
  backInkColor?: string;
  isDark?: boolean;
  greetingTileBg?: string;
  headlineFont: string;
}

export const THEME_META: Record<ThemeId, ThemeMeta> = {
  'pine-holly': {
    id: 'pine-holly',
    name: 'Pine & Holly Botanical',
    tagline: 'Classic holly leaves & crimson berries on warm cream',
    category: 'Botanical',
    swatchColors: ['#1B4A2E', '#B21E26', '#FAF6EE'],
    textColor: '#1B3B2B',
    accentColor: '#9E2A2B',
    bgColor: '#FAF6EE',
    backBgColor: '#FCF9F3',
    backBorderColor: '#2B533D',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'evergreen-forest': {
    id: 'evergreen-forest',
    name: 'Evergreen Forest',
    tagline: 'Deep pine woodland silhouettes with antique gold trim',
    category: 'Botanical',
    swatchColors: ['#143022', '#D4B06A', '#26533B'],
    textColor: '#F7F2E4',
    accentColor: '#D4B06A',
    bgColor: '#143022',
    backBgColor: '#F6F8F4',
    backBorderColor: '#1E4632',
    backInkColor: '#143022',
    isDark: true,
    greetingTileBg: '#1B3E2C',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'mistletoe-ivory': {
    id: 'mistletoe-ivory',
    name: 'Mistletoe & Pearl',
    tagline: 'Sage mistletoe sprigs, pearl berries & soft linen stock',
    category: 'Botanical',
    swatchColors: ['#FBF9F4', '#60826A', '#B23A3E'],
    textColor: '#274434',
    accentColor: '#60826A',
    bgColor: '#FBF9F4',
    backBgColor: '#FCFBF7',
    backBorderColor: '#6C8B74',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'winter-berries': {
    id: 'winter-berries',
    name: 'Frosted Cranberry',
    tagline: 'Arching winter berry twigs & frosty buds on parchment',
    category: 'Botanical',
    swatchColors: ['#FAF5F0', '#8C1D2E', '#4F6D5A'],
    textColor: '#5B1A24',
    accentColor: '#8C1D2E',
    bgColor: '#FAF5F0',
    backBgColor: '#FCF8F5',
    backBorderColor: '#8C1D2E',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'candy-cane': {
    id: 'candy-cane',
    name: 'Candy-Cane Stripe',
    tagline: 'Crisp peppermint border with classic forest trim',
    category: 'Classic',
    swatchColors: ['#B2262A', '#F7ECE6', '#1B4332'],
    textColor: '#8B1E22',
    accentColor: '#1B4332',
    bgColor: '#FFFDF9',
    backBgColor: '#FFFDF9',
    backBorderColor: '#B2262A',
    headlineFont: '"Mountains of Christmas", "Playfair Display", serif',
  },
  'poinsettia-crimson': {
    id: 'poinsettia-crimson',
    name: 'Poinsettia Velvet',
    tagline: 'Lush holiday crimson with corner poinsettia blossoms',
    category: 'Classic',
    swatchColors: ['#6E141C', '#D9383A', '#DFBE76'],
    textColor: '#FDF6EA',
    accentColor: '#DFBE76',
    bgColor: '#6E141C',
    backBgColor: '#FDF8F5',
    backBorderColor: '#8C1E28',
    backInkColor: '#6E141C',
    isDark: true,
    greetingTileBg: '#7E1A23',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'ornament-garland': {
    id: 'ornament-garland',
    name: 'Vintage Baubles',
    tagline: 'Hanging glass ornaments & gold cords on warm ivory',
    category: 'Classic',
    swatchColors: ['#FCF8F0', '#B3242A', '#C89E48'],
    textColor: '#253D30',
    accentColor: '#B3242A',
    bgColor: '#FCF8F0',
    backBgColor: '#FDFBF6',
    backBorderColor: '#C89E48',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'string-lights': {
    id: 'string-lights',
    name: 'Twinkle String Lights',
    tagline: 'Festive glowing fairy bulbs draped along twilight spruce',
    category: 'Classic',
    swatchColors: ['#172926', '#F4C95D', '#D94343'],
    textColor: '#FBF5E6',
    accentColor: '#F4C95D',
    bgColor: '#172926',
    backBgColor: '#FAF8F2',
    backBorderColor: '#23423C',
    backInkColor: '#172926',
    isDark: true,
    greetingTileBg: '#1F3632',
    headlineFont: '"Mountains of Christmas", "Playfair Display", serif',
  },
  'classic-ribbon': {
    id: 'classic-ribbon',
    name: 'Satin Ribbon & Bow',
    tagline: 'Gift-wrapped crimson satin border with gold piping & bows',
    category: 'Classic',
    swatchColors: ['#A81F27', '#D2AA54', '#FFFDF9'],
    textColor: '#7A161D',
    accentColor: '#C2963E',
    bgColor: '#FFFDF9',
    backBgColor: '#FFFDF9',
    backBorderColor: '#A81F27',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'tartan-plaid': {
    id: 'tartan-plaid',
    name: 'Tartan Plaid',
    tagline: 'Heritage holiday weave with warm ivory photo mat',
    category: 'Cozy',
    swatchColors: ['#173A28', '#8F1D22', '#C59B3B'],
    textColor: '#173A28',
    accentColor: '#8F1D22',
    bgColor: '#FCF9F2',
    backBgColor: '#FCF9F2',
    backBorderColor: '#8F1D22',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'buffalo-plaid': {
    id: 'buffalo-plaid',
    name: 'Buffalo Check',
    tagline: 'Cozy cabin red-and-black lumberjack plaid photo frame',
    category: 'Cozy',
    swatchColors: ['#A81E24', '#1B1818', '#FFFDF9'],
    textColor: '#1E1A1A',
    accentColor: '#A81E24',
    bgColor: '#FFFDF9',
    backBgColor: '#FFFDF9',
    backBorderColor: '#A81E24',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'nordic-knit': {
    id: 'nordic-knit',
    name: 'Nordic Fair Isle',
    tagline: 'Scandinavian sweater border with crisp Selbu snowflakes',
    category: 'Cozy',
    swatchColors: ['#9B1E24', '#FBF6EC', '#3B2C28'],
    textColor: '#871A20',
    accentColor: '#9B1E24',
    bgColor: '#FBF6EC',
    backBgColor: '#FBF6EC',
    backBorderColor: '#9B1E24',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'gingerbread-kraft': {
    id: 'gingerbread-kraft',
    name: 'Gingerbread Kraft',
    tagline: 'Warm kraft paper border with white royal-icing lace',
    category: 'Cozy',
    swatchColors: ['#C59867', '#FFFDF9', '#5A3420'],
    textColor: '#56311D',
    accentColor: '#A86E3E',
    bgColor: '#FDF8F1',
    backBgColor: '#FBF6EE',
    backBorderColor: '#A8794A',
    headlineFont: '"Mountains of Christmas", "Playfair Display", serif',
  },
  'birch-woodland': {
    id: 'birch-woodland',
    name: 'White Birch & Pine',
    tagline: 'Silver birch-bark border with rustic cabin greenery',
    category: 'Cozy',
    swatchColors: ['#EAE5DC', '#524940', '#2E533F'],
    textColor: '#2E3D34',
    accentColor: '#6E5F52',
    bgColor: '#FCFBF8',
    backBgColor: '#FAF9F6',
    backBorderColor: '#8A7E71',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'winter-navy': {
    id: 'winter-navy',
    name: 'Winter Navy Snowflake',
    tagline: 'Midnight blue frame with crisp ice-silver snowflakes',
    category: 'Winter',
    swatchColors: ['#13233A', '#D6E2EE', '#FAFBFD'],
    textColor: '#F5F8FC',
    accentColor: '#C5D8EA',
    bgColor: '#13233A',
    backBgColor: '#F7F9FC',
    backBorderColor: '#2C4668',
    backInkColor: '#13233A',
    isDark: true,
    greetingTileBg: '#1A304F',
    headlineFont: '"Playfair Display", Georgia, serif',
  },
  'frost-glacier': {
    id: 'frost-glacier',
    name: 'Frosted Glacier',
    tagline: 'Airy ice-blue frost border with sparkling crystal flakes',
    category: 'Winter',
    swatchColors: ['#D6E7F5', '#5B86AD', '#FFFFFF'],
    textColor: '#264666',
    accentColor: '#5B86AD',
    bgColor: '#FFFFFF',
    backBgColor: '#F8FBFE',
    backBorderColor: '#7FA3C4',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'starry-midnight': {
    id: 'starry-midnight',
    name: 'Starry Night Gold',
    tagline: 'Deep indigo sky dusted with golden starbursts & crescents',
    category: 'Winter',
    swatchColors: ['#0E182B', '#E0BE70', '#25395C'],
    textColor: '#FAF4E3',
    accentColor: '#E0BE70',
    bgColor: '#0E182B',
    backBgColor: '#FAF9F4',
    backBorderColor: '#233554',
    backInkColor: '#15223B',
    isDark: true,
    greetingTileBg: '#162440',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'cream-gold': {
    id: 'cream-gold',
    name: 'Cream & Gold Line Art',
    tagline: 'Heirloom cotton stock with double metallic rules',
    category: 'Luxe',
    swatchColors: ['#FBF8F1', '#B58E3E', '#3A3022'],
    textColor: '#3A3022',
    accentColor: '#B58E3E',
    bgColor: '#FBF8F1',
    backBgColor: '#FDFBF7',
    backBorderColor: '#B58E3E',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  'art-deco-gala': {
    id: 'art-deco-gala',
    name: 'Art Deco Holiday',
    tagline: 'Obsidian gala stationery with gilded 1920s fan corners',
    category: 'Luxe',
    swatchColors: ['#181A1E', '#D5B263', '#FBF8EE'],
    textColor: '#F8F2E2',
    accentColor: '#D5B263',
    bgColor: '#181A1E',
    backBgColor: '#FBF9F3',
    backBorderColor: '#B59245',
    backInkColor: '#1E2024',
    isDark: true,
    greetingTileBg: '#22252B',
    headlineFont: '"Cormorant Garamond", Georgia, serif',
  },
  minimalist: {
    id: 'minimalist',
    name: 'Clean Minimalist',
    tagline: 'Gallery white mat with fine editorial typography',
    category: 'Luxe',
    swatchColors: ['#FFFFFF', '#262626', '#9A7B4F'],
    textColor: '#1F1F1F',
    accentColor: '#8C6D3F',
    bgColor: '#FFFFFF',
    backBgColor: '#FFFFFF',
    backBorderColor: '#CFC8BC',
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
