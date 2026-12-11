import {
  CaptionFontOption,
  FilterOption,
  FrameOption,
  LayoutOption,
  StickerOption,
  StudioLightOption,
} from '../types/photobooth';

export const DEMO_PORTRAITS: string[] = [
  '/src/assets/images/demo_pose_one_1796971650010.jpg',
  '/src/assets/images/demo_pose_two_1796971649591.jpg',
  '/src/assets/images/demo_pose_three_1796971652545.jpg',
  '/src/assets/images/demo_pose_four_1796971650257.jpg',
];

export const POSE_PROMPTS: string[] = [
  'Pose paling cute!',
  'Peace sign bestie!',
  'Senyum candid!',
  'Main character energy!',
];

export const LAYOUT_OPTIONS: LayoutOption[] = [
  {
    id: 'postcard-split',
    label: 'Kartu Pos Split',
    shots: 3,
    cols: 2,
    rows: 2,
    aspectRatio: 1,
    description: '2 hati + 1 renda vintage',
  },
  {
    id: 'strip-hearts',
    label: 'Strip Hati 4×',
    shots: 4,
    cols: 1,
    rows: 4,
    aspectRatio: 1.12,
    description: '4 potong bentuk hati',
  },
  {
    id: 'scrapbook-3',
    label: 'Scrapbook Y2K',
    shots: 3,
    cols: 1,
    rows: 3,
    aspectRatio: 4 / 3,
    description: 'Kolase miring + washi tape',
  },
  {
    id: 'strip-4',
    label: 'Strip Klasik 4×',
    shots: 4,
    cols: 1,
    rows: 4,
    aspectRatio: 4 / 3,
    description: 'Vertikal 4 bingkai',
  },
  {
    id: 'grid-2x2',
    label: 'Grid 2×2',
    shots: 4,
    cols: 2,
    rows: 2,
    aspectRatio: 4 / 3,
    description: '4 kotak seimbang',
  },
  {
    id: 'single',
    label: 'Bingkai Renda',
    shots: 1,
    cols: 1,
    rows: 1,
    aspectRatio: 3 / 4,
    description: '1 potret renda besar',
  },
];

export const FILTER_OPTIONS: FilterOption[] = [
  {
    id: 'natural',
    label: 'Asli',
    cssFilter: 'none',
  },
  {
    id: 'warm-film',
    label: 'Film Hangat',
    cssFilter: 'contrast(1.06) saturate(1.18) sepia(0.18) brightness(1.03)',
  },
  {
    id: 'noir',
    label: 'Monokrom Noir',
    cssFilter: 'grayscale(1) contrast(1.26) brightness(0.98)',
  },
  {
    id: 'retro-90s',
    label: 'Retro 90an',
    cssFilter: 'contrast(0.92) saturate(0.86) brightness(1.06) hue-rotate(-6deg)',
  },
  {
    id: 'pastel',
    label: 'Pastel Lembut',
    cssFilter: 'brightness(1.1) contrast(0.92) saturate(1.08)',
  },
  {
    id: 'sepia',
    label: 'Sepia Arsip',
    cssFilter: 'sepia(0.68) contrast(1.08) brightness(0.97)',
  },
];

export const FRAME_OPTIONS: FrameOption[] = [
  {
    id: 'royal-split',
    label: 'Split Biru Royal',
    bgColor: '#FAF7F2',
    secondaryBg: '#1638A6',
    textColor: '#0B1226',
    scriptColor: '#F472B6',
    mutedColor: '#BFDBFE',
    borderColor: '#DBEAFE',
    laceColor: '#F8F1DF',
    pattern: 'split',
  },
  {
    id: 'midnight-split',
    label: 'Split Malam Klasik',
    bgColor: '#FAF7F2',
    secondaryBg: '#12151E',
    textColor: '#111827',
    scriptColor: '#EC4899',
    mutedColor: '#CBD5E1',
    borderColor: '#E5E7EB',
    laceColor: '#F6EED9',
    pattern: 'split',
  },
  {
    id: 'royal-blue',
    label: 'Biru Royal',
    bgColor: '#1D4ED8',
    secondaryBg: '#1E3A8A',
    textColor: '#FFFFFF',
    scriptColor: '#FDE68A',
    mutedColor: '#BFDBFE',
    borderColor: '#1E40AF',
    laceColor: '#FAF7F2',
    pattern: 'solid',
  },
  {
    id: 'gingham-blue',
    label: 'Gingham Biru',
    bgColor: '#DBEAFE',
    secondaryBg: '#1D4ED8',
    textColor: '#1E3A8A',
    scriptColor: '#EC4899',
    mutedColor: '#3B82F6',
    borderColor: '#93C5FD',
    laceColor: '#FFFFFF',
    pattern: 'gingham-blue',
  },
  {
    id: 'stripe-royal',
    label: 'Garis Butik',
    bgColor: '#1E40AF',
    secondaryBg: '#1E3A8A',
    textColor: '#FFFFFF',
    scriptColor: '#FBCFE8',
    mutedColor: '#DBEAFE',
    borderColor: '#1E3A8A',
    laceColor: '#FAF7F2',
    pattern: 'stripe-royal',
  },
  {
    id: 'soft-periwinkle',
    label: 'Biru Kabut',
    bgColor: '#E0E7FF',
    secondaryBg: '#C7D2FE',
    textColor: '#1E1B4B',
    scriptColor: '#1D4ED8',
    mutedColor: '#4338CA',
    borderColor: '#C7D2FE',
    laceColor: '#FFFFFF',
    pattern: 'solid',
  },
];

export const STICKER_OPTIONS: StickerOption[] = [
  { id: 'none', label: 'Polos' },
  { id: 'petals', label: 'Kelopak Bunga' },
  { id: 'stars', label: 'Bintang Y2K' },
  { id: 'hearts', label: 'Hati Mini' },
  { id: 'film-sprocket', label: 'Lubang Film' },
];

export const CAPTION_FONT_OPTIONS: CaptionFontOption[] = [
  {
    id: 'script',
    label: 'Tulisan Tangan',
    cssClass: 'font-[Sacramento,cursive]',
    canvasFont: '400 54px "Sacramento", cursive',
  },
  {
    id: 'handwritten',
    label: 'Spidol Gen-Z',
    cssClass: 'font-[Caveat,cursive] font-bold',
    canvasFont: '700 40px "Caveat", cursive',
  },
  {
    id: 'serif',
    label: 'Editorial',
    cssClass: 'font-serif italic',
    canvasFont: 'italic 600 34px "Playfair Display", Georgia, serif',
  },
  {
    id: 'mono',
    label: 'Arsip Film',
    cssClass: 'font-mono uppercase tracking-wider',
    canvasFont: '600 24px "JetBrains Mono", monospace',
  },
];

export const STUDIO_LIGHT_OPTIONS: StudioLightOption[] = [
  {
    id: 'neutral',
    label: 'Netral',
    ringColor: 'rgba(255,255,255,0.22)',
    swatchColor: '#F8FAFC',
    tintOverlay: 'transparent',
  },
  {
    id: 'royal-cool',
    label: 'Biru Sejuk',
    ringColor: 'rgba(59,130,246,0.75)',
    swatchColor: '#3B82F6',
    tintOverlay: 'rgba(37, 99, 235, 0.08)',
  },
  {
    id: 'warm-gold',
    label: 'Hangat Emas',
    ringColor: 'rgba(251,191,36,0.7)',
    swatchColor: '#FBBF24',
    tintOverlay: 'rgba(245, 158, 11, 0.08)',
  },
  {
    id: 'rose-glow',
    label: 'Merah Muda',
    ringColor: 'rgba(244,114,182,0.7)',
    swatchColor: '#F472B6',
    tintOverlay: 'rgba(244, 114, 182, 0.08)',
  },
];

export interface CuratedPreset {
  id: string;
  title: string;
  subtitle: string;
  layoutId: LayoutOption['id'];
  filterId: FilterOption['id'];
  frameId: FrameOption['id'];
  stickerId: StickerOption['id'];
  captionFontId: CaptionFontOption['id'];
  caption: string;
  sampleImages: string[];
}

export const CURATED_PRESETS: CuratedPreset[] = [
  {
    id: 'genz-postcard-royal',
    title: 'Kartu Pos Hati & Renda',
    subtitle: '2 frame hati berlapis washi tape di kiri berpadu bingkai renda biru royal & tulisan tangan.',
    layoutId: 'postcard-split',
    filterId: 'noir',
    frameId: 'royal-split',
    stickerId: 'hearts',
    captionFontId: 'script',
    caption: 'besties club',
    sampleImages: [DEMO_PORTRAITS[1], DEMO_PORTRAITS[3], DEMO_PORTRAITS[0]],
  },
  {
    id: 'genz-hearts-gingham',
    title: 'Strip Hati Gingham',
    subtitle: '4 potongan bentuk hati di atas pola gingham biru muda dengan stiker kelopak bunga.',
    layoutId: 'strip-hearts',
    filterId: 'pastel',
    frameId: 'gingham-blue',
    stickerId: 'petals',
    captionFontId: 'handwritten',
    caption: 'petalphoto day!',
    sampleImages: [DEMO_PORTRAITS[0], DEMO_PORTRAITS[1], DEMO_PORTRAITS[2], DEMO_PORTRAITS[3]],
  },
  {
    id: 'genz-scrapbook-y2k',
    title: 'Kolase Scrapbook Y2K',
    subtitle: 'Susunan foto miring bergaya scrapbook ditempel washi tape di atas biru royal.',
    layoutId: 'scrapbook-3',
    filterId: 'retro-90s',
    frameId: 'royal-blue',
    stickerId: 'stars',
    captionFontId: 'handwritten',
    caption: 'malam minggu seru',
    sampleImages: [DEMO_PORTRAITS[2], DEMO_PORTRAITS[1], DEMO_PORTRAITS[3]],
  },
];
