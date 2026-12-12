export type BoothStep =
  | 'welcome'
  | 'qris'
  | 'layout'
  | 'shoot'
  | 'frame'
  | 'result'
  | 'gallery';

export type LayoutId =
  | 'postcard-split'
  | 'strip-hearts'
  | 'scrapbook-3'
  | 'strip-4'
  | 'grid-2x2'
  | 'single';

export type FilterId = 'natural' | 'warm-film' | 'noir' | 'retro-90s' | 'pastel' | 'sepia';

export type FrameId =
  | 'royal-split'
  | 'midnight-split'
  | 'royal-blue'
  | 'gingham-blue'
  | 'stripe-royal'
  | 'soft-periwinkle';

export type StickerId = 'none' | 'petals' | 'stars' | 'hearts' | 'film-sprocket';

export type StudioLightId = 'neutral' | 'royal-cool' | 'warm-gold' | 'rose-glow';

export type CaptionFontId = 'script' | 'handwritten' | 'serif' | 'mono';

export type PhotoMaskId = 'auto' | 'rect' | 'heart' | 'arch';

export type CaptureSourceMode = 'camera' | 'upload' | 'demo';

export interface CustomFrameDesign {
  id: string;
  name: string;
  imageDataUrl: string;
  layerMode: 'overlay' | 'background';
  recommendedLayout: LayoutId;
  insetPadding: number;
  createdAt: string;
}

export interface LayoutOption {
  id: LayoutId;
  label: string;
  shots: number;
  cols: number;
  rows: number;
  aspectRatio: number;
  description: string;
}

export interface FilterOption {
  id: FilterId;
  label: string;
  cssFilter: string;
}

export interface FrameOption {
  id: FrameId;
  label: string;
  bgColor: string;
  secondaryBg?: string;
  textColor: string;
  scriptColor: string;
  mutedColor: string;
  borderColor: string;
  laceColor: string;
  pattern?: 'split' | 'gingham-blue' | 'stripe-royal' | 'solid';
}

export interface StickerOption {
  id: StickerId;
  label: string;
}

export interface StudioLightOption {
  id: StudioLightId;
  label: string;
  ringColor: string;
  swatchColor: string;
  tintOverlay: string;
}

export interface CaptionFontOption {
  id: CaptionFontId;
  label: string;
  cssClass: string;
  canvasFont: string;
}

export interface SavedStrip {
  id: string;
  dataUrl: string;
  layoutId: LayoutId;
  filterId: FilterId;
  frameId: FrameId;
  caption: string;
  createdAt: string;
}
