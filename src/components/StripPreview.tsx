import React from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Upload } from 'lucide-react';
import {
  CAPTION_FONT_OPTIONS,
  FILTER_OPTIONS,
  FRAME_OPTIONS,
  LAYOUT_OPTIONS,
  STUDIO_LIGHT_OPTIONS,
} from '../constants/presets';
import {
  CaptionFontId,
  CustomFrameDesign,
  FilterId,
  FrameId,
  LayoutId,
  StickerId,
  StudioLightId,
} from '../types/photobooth';

interface StripPreviewProps {
  photos: (string | null)[];
  layoutId: LayoutId;
  filterId: FilterId;
  frameId: FrameId;
  stickerId: StickerId;
  studioLightId: StudioLightId;
  captionFontId: CaptionFontId;
  customFrame?: CustomFrameDesign | null;
  caption: string;
  showDateStamp: boolean;
  activeCaptureIndex: number | null;
  onRetakeSlot: (index: number) => void;
  onUploadSlot: (index: number, file: File) => void;
}

const HEART_CLIP_STYLE: React.CSSProperties = {
  clipPath: 'url(#petal-heart-clip)',
  WebkitClipPath: 'url(#petal-heart-clip)',
};

const StickerOverlay: React.FC<{
  stickerId: StickerId;
  frameId: FrameId;
  mutedColor: string;
  index: number;
}> = ({ stickerId, frameId, mutedColor, index }) => {
  if (stickerId === 'none' || stickerId === 'film-sprocket') return null;

  const isDarkPaper =
    frameId === 'royal-blue' ||
    frameId === 'stripe-royal' ||
    frameId === 'royal-split' ||
    frameId === 'midnight-split';
  const primaryColor = isDarkPaper ? '#FFFFFF' : '#1D4ED8';
  const centerColor = isDarkPaper ? '#FBBF24' : '#93C5FD';

  if (stickerId === 'petals') {
    return (
      <>
        <svg
          viewBox="0 0 32 32"
          className="pointer-events-none absolute top-2 right-2 h-4 w-4 drop-shadow-xs"
          aria-hidden="true"
        >
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="16"
              cy="8"
              rx="4.2"
              ry="6"
              fill={primaryColor}
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
          <circle cx="16" cy="16" r="3.6" fill={centerColor} />
        </svg>
        {index % 2 === 1 && (
          <svg
            viewBox="0 0 32 32"
            className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 drop-shadow-xs"
            aria-hidden="true"
          >
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="16"
                cy="8"
                rx="4.2"
                ry="6"
                fill={primaryColor}
                transform={`rotate(${deg} 16 16)`}
              />
            ))}
            <circle cx="16" cy="16" r="3.6" fill={centerColor} />
          </svg>
        )}
      </>
    );
  }

  if (stickerId === 'hearts') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-2 right-2 h-3.5 w-3.5"
        fill={isDarkPaper ? '#93C5FD' : '#2563EB'}
        aria-hidden="true"
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }

  if (stickerId === 'stars') {
    return (
      <>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5"
          fill={primaryColor}
          aria-hidden="true"
        >
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5"
          fill={mutedColor}
          aria-hidden="true"
        >
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
        </svg>
      </>
    );
  }

  return null;
};

const ScallopedLaceContainer: React.FC<{
  laceColor: string;
  children: React.ReactNode;
}> = ({ laceColor, children }) => (
  <div
    className="relative p-3.5 shadow-xl"
    style={{
      backgroundColor: laceColor,
      borderRadius: '10px',
      boxShadow: `0 0 0 4px ${laceColor}, 0 12px 26px rgba(0,0,0,0.28)`,
      border: '2px dotted rgba(15,23,42,0.16)',
    }}
  >
    <div
      className="pointer-events-none absolute -inset-1.5 rounded-xl border-[5px] border-dotted"
      style={{ borderColor: laceColor }}
      aria-hidden="true"
    />
    <div className="relative z-10">{children}</div>
  </div>
);

export const StripPreview: React.FC<StripPreviewProps> = ({
  photos,
  layoutId,
  filterId,
  frameId,
  stickerId,
  studioLightId,
  captionFontId,
  customFrame,
  caption,
  showDateStamp,
  activeCaptureIndex,
  onRetakeSlot,
  onUploadSlot,
}) => {
  const layout = LAYOUT_OPTIONS.find((l) => l.id === layoutId) || LAYOUT_OPTIONS[0];
  const filter = FILTER_OPTIONS.find((f) => f.id === filterId) || FILTER_OPTIONS[0];
  const frame = FRAME_OPTIONS.find((f) => f.id === frameId) || FRAME_OPTIONS[0];
  const studioLight =
    STUDIO_LIGHT_OPTIONS.find((l) => l.id === studioLightId) || STUDIO_LIGHT_OPTIONS[0];
  const captionFont =
    CAPTION_FONT_OPTIONS.find((f) => f.id === captionFontId) || CAPTION_FONT_OPTIONS[0];

  const todayFormatted = new Date()
    .toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .toUpperCase();

  const renderSlotContent = (index: number, customAspect?: string, isHeart = false) => {
    const photo = photos[index];
    const isCapturingThis = activeCaptureIndex === index;

    return (
      <div
        key={index}
        className="group relative overflow-hidden transition-all"
        style={{
          aspectRatio: customAspect ?? `${layout.aspectRatio}`,
          borderRadius: isHeart ? '0px' : '5px',
          backgroundColor: isHeart ? 'transparent' : 'rgba(15,23,42,0.08)',
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden bg-slate-200/80"
          style={isHeart ? HEART_CLIP_STYLE : undefined}
        >
          {photo ? (
            <motion.div
              initial={{ opacity: 0.4, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full"
            >
              <img
                src={photo}
                alt={`Pose ${index + 1}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                style={{ filter: filter.cssFilter }}
              />
              {studioLight.tintOverlay !== 'transparent' && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundColor: studioLight.tintOverlay }}
                  aria-hidden="true"
                />
              )}
              {!isHeart && !customFrame && (
                <StickerOverlay
                  stickerId={stickerId}
                  frameId={frameId}
                  mutedColor={frame.mutedColor}
                  index={index}
                />
              )}
            </motion.div>
          ) : (
            <label
              className={`flex h-full w-full cursor-pointer flex-col items-center justify-center gap-0.5 bg-slate-200/85 text-center text-slate-600 transition-colors hover:bg-blue-100/80 ${
                isCapturingThis ? 'ring-2 ring-[#19329E] ring-inset' : ''
              }`}
            >
              <span className="font-mono text-xs font-semibold tabular-nums">
                {isCapturingThis ? 'SIAP...' : `0${index + 1}`}
              </span>
              <span className="text-[10px] opacity-85">
                {isCapturingThis ? 'Pose!' : 'Unggah'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadSlot(index, file);
                  e.currentTarget.value = '';
                }}
              />
            </label>
          )}
        </div>

        {photo && (
          <div className="absolute inset-0 z-30 flex items-center justify-center gap-1.5 bg-[#0B1226]/65 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={() => onRetakeSlot(index)}
              title={`Ambil ulang pose ${index + 1}`}
              className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[10px] font-semibold text-[#0B1226] shadow-sm transition-transform hover:scale-105"
            >
              <RotateCcw className="h-3 w-3" />
              Ulang
            </button>
            <label
              title={`Unggah foto untuk pose ${index + 1}`}
              className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#19329E] px-2 py-1 text-[10px] font-semibold text-white shadow-sm transition-transform hover:scale-105"
            >
              <Upload className="h-3 w-3" />
              Ganti
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadSlot(index, file);
                  e.currentTarget.value = '';
                }}
              />
            </label>
          </div>
        )}
      </div>
    );
  };

  const HeartClipDef = (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <clipPath id="petal-heart-clip" clipPathUnits="objectBoundingBox">
          <path d="M0.5,0.28 C0.5,0.03 0.04,0.03 0.04,0.34 C0.04,0.6 0.34,0.82 0.5,0.96 C0.66,0.82 0.96,0.6 0.96,0.34 C0.96,0.03 0.5,0.03 0.5,0.28 Z" />
        </clipPath>
      </defs>
    </svg>
  );

  // CUSTOM USER-UPLOADED DESIGN FRAME PREVIEW
  if (customFrame) {
    const isHeartStrip = layoutId === 'strip-hearts';
    return (
      <div className="flex flex-col items-center">
        {HeartClipDef}
        <div
          className={`relative overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xl shadow-blue-950/20 ${
            layout.cols === 2
              ? 'w-full max-w-[360px]'
              : layout.id === 'single'
                ? 'w-full max-w-[300px]'
                : 'w-[244px]'
          }`}
          style={{ padding: `${customFrame.insetPadding}px` }}
        >
          {customFrame.layerMode === 'background' && (
            <img
              src={customFrame.imageDataUrl}
              alt={customFrame.name}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
          )}

          <div className="relative z-10">
            <div className={`grid gap-2.5 ${layout.cols === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {Array.from({ length: layout.shots }).map((_, index) =>
                renderSlotContent(index, undefined, isHeartStrip)
              )}
            </div>

            <div className="pt-4 pb-1 text-center">
              {caption.trim() && (
                <p
                  className={`leading-tight truncate px-1 text-[#0B1226] ${captionFont.cssClass} ${
                    captionFontId === 'script'
                      ? 'text-2xl'
                      : captionFontId === 'handwritten'
                        ? 'text-xl'
                        : captionFontId === 'mono'
                          ? 'text-xs'
                          : 'text-base'
                  }`}
                >
                  {caption.trim()}
                </p>
              )}
              {showDateStamp && (
                <p className="mt-1 font-mono text-[10px] tracking-wider text-slate-600 tabular-nums">
                  PETAL PHOTO · {todayFormatted}
                </p>
              )}
            </div>
          </div>

          {customFrame.layerMode === 'overlay' && (
            <img
              src={customFrame.imageDataUrl}
              alt={customFrame.name}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full object-fill"
            />
          )}
        </div>
      </div>
    );
  }

  // GEN-Z LAYOUT 1: Split Postcard Collage
  if (layoutId === 'postcard-split') {
    const leftBg = frame.pattern === 'split' ? frame.bgColor : '#FAF7F2';
    const rightBg =
      frame.secondaryBg || (frame.bgColor === '#FFFFFF' ? '#1638A6' : frame.bgColor);

    return (
      <div className="flex flex-col items-center">
        {HeartClipDef}
        <div className="grid w-full max-w-[430px] grid-cols-2 overflow-hidden rounded-lg border border-[#CBD5E1] shadow-2xl shadow-blue-950/20">
          <div
            className="relative flex items-center justify-center px-4 py-6"
            style={{ backgroundColor: leftBg }}
          >
            <div
              className="pointer-events-none absolute h-[74%] w-[64%] -rotate-6 rounded-[2px] bg-slate-400/20"
              aria-hidden="true"
            />
            <div className="relative z-10 w-[82%] bg-white p-2.5 shadow-md">
              <div className="space-y-3">
                {renderSlotContent(0, '1 / 0.92', true)}
                {renderSlotContent(1, '1 / 0.92', true)}
              </div>
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 h-3 w-20 -translate-x-1/2 -translate-y-1/2 bg-slate-400/30 backdrop-blur-[1px]"
                aria-hidden="true"
              />
            </div>
          </div>

          <div
            className="relative flex flex-col items-center justify-center px-4 pt-9 pb-5"
            style={{ backgroundColor: rightBg }}
          >
            <p
              className={`pointer-events-none relative z-20 -mb-3 -rotate-6 text-center leading-none drop-shadow-sm ${
                captionFontId === 'mono'
                  ? 'font-mono text-sm uppercase tracking-wider'
                  : captionFontId === 'serif'
                    ? 'font-serif text-xl italic'
                    : captionFontId === 'handwritten'
                      ? 'font-[Caveat,cursive] text-3xl font-bold'
                      : 'font-[Sacramento,cursive] text-4xl'
              }`}
              style={{ color: frame.scriptColor }}
            >
              {caption.trim() || 'besties club'}
            </p>

            <div className="w-[88%]">
              <ScallopedLaceContainer laceColor={frame.laceColor}>
                {renderSlotContent(2, '3 / 3.8', false)}
              </ScallopedLaceContainer>
            </div>

            {showDateStamp && (
              <p
                className="mt-3 font-mono text-[9px] tracking-widest tabular-nums"
                style={{ color: frame.mutedColor }}
              >
                PETAL PHOTO · {todayFormatted}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isGingham = frame.pattern === 'gingham-blue';
  const isStripe = frame.pattern === 'stripe-royal';
  const isDarkFrame =
    frame.pattern === 'split' || frame.bgColor === '#1D4ED8' || frame.bgColor === '#1E40AF';

  const frameSurfaceStyle: React.CSSProperties = isGingham
    ? {
        backgroundColor: '#EFF6FF',
        backgroundImage:
          'linear-gradient(90deg, rgba(147,197,253,0.45) 50%, transparent 50%), linear-gradient(rgba(147,197,253,0.45) 50%, transparent 50%)',
        backgroundSize: '20px 20px',
      }
    : isStripe
      ? {
          backgroundImage:
            'repeating-linear-gradient(90deg, #EFF6FF 0px, #EFF6FF 12px, #1D4ED8 12px, #1D4ED8 24px)',
        }
      : {
          backgroundColor:
            frame.pattern === 'split' ? frame.secondaryBg || '#1638A6' : frame.bgColor,
        };

  if (layoutId === 'scrapbook-3') {
    return (
      <div className="flex flex-col items-center">
        {HeartClipDef}
        <div
          className="relative w-[262px] rounded-xl border p-5 shadow-2xl shadow-blue-950/20"
          style={{ ...frameSurfaceStyle, borderColor: frame.borderColor }}
        >
          <div className="space-y-4">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className={`relative bg-white p-2 pb-4 shadow-md transition-transform ${
                  idx === 0
                    ? '-rotate-3 -translate-x-1.5'
                    : idx === 1
                      ? 'rotate-3 translate-x-1.5'
                      : '-rotate-2'
                }`}
              >
                <div
                  className={`pointer-events-none absolute -top-2 left-1/2 z-20 h-3.5 w-16 -translate-x-1/2 bg-blue-400/65 shadow-xs ${
                    idx % 2 === 0 ? 'rotate-3' : '-rotate-3'
                  }`}
                  aria-hidden="true"
                />
                {renderSlotContent(idx, '4 / 3', false)}
              </div>
            ))}
          </div>

          <div className="pt-5 text-center">
            <p
              className={`leading-tight truncate ${captionFont.cssClass} ${
                captionFontId === 'script'
                  ? 'text-2xl'
                  : captionFontId === 'handwritten'
                    ? 'text-xl'
                    : captionFontId === 'mono'
                      ? 'text-xs'
                      : 'text-base'
              }`}
              style={{ color: isDarkFrame ? '#FFFFFF' : frame.textColor }}
            >
              {caption.trim() || 'petalphoto studio'}
            </p>
            {showDateStamp && (
              <p
                className="mt-1 font-mono text-[10px] tracking-wider tabular-nums"
                style={{ color: isDarkFrame ? '#BFDBFE' : frame.mutedColor }}
              >
                PETAL PHOTO · {todayFormatted}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const hasSprockets = stickerId === 'film-sprocket';
  const isHeartStrip = layoutId === 'strip-hearts';

  return (
    <div className="flex flex-col items-center">
      {HeartClipDef}
      <div
        className="relative z-10 -mb-2.5 flex h-5 w-14 items-center justify-center rounded-t-md border border-[#1E40AF]/40 bg-[#0B1226] shadow-md"
        aria-hidden="true"
      >
        <span className="h-1 w-7 rounded-full bg-blue-300/65" />
      </div>

      <div
        className={`relative rounded-lg p-4 shadow-2xl shadow-blue-950/20 transition-all duration-200 ${
          layout.cols === 2
            ? 'w-full max-w-[360px]'
            : layout.id === 'single'
              ? 'w-full max-w-[300px]'
              : 'w-[240px]'
        }`}
        style={{
          ...frameSurfaceStyle,
          border: `1px solid ${frame.borderColor}`,
        }}
      >
        {hasSprockets && (
          <>
            <div
              className="pointer-events-none absolute top-3 bottom-3 left-1.5 flex w-2 flex-col justify-between py-2"
              aria-hidden="true"
            >
              {Array.from({ length: layout.rows * 4 }).map((_, i) => (
                <span key={i} className="h-3 w-2 rounded-[2px] bg-[#050814]" />
              ))}
            </div>
            <div
              className="pointer-events-none absolute top-3 bottom-3 right-1.5 flex w-2 flex-col justify-between py-2"
              aria-hidden="true"
            >
              {Array.from({ length: layout.rows * 4 }).map((_, i) => (
                <span key={i} className="h-3 w-2 rounded-[2px] bg-[#050814]" />
              ))}
            </div>
          </>
        )}

        <div
          className={`relative ${hasSprockets ? 'px-2.5' : ''} ${
            isStripe ? 'rounded-md bg-[#1E3A8A] p-2.5 shadow-inner' : ''
          }`}
        >
          {layoutId === 'single' ? (
            <div className="p-2">
              <ScallopedLaceContainer laceColor={frame.laceColor}>
                {renderSlotContent(0, '3 / 4', false)}
              </ScallopedLaceContainer>
            </div>
          ) : (
            <div className={`grid gap-2.5 ${layout.cols === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {Array.from({ length: layout.shots }).map((_, index) =>
                renderSlotContent(index, undefined, isHeartStrip)
              )}
            </div>
          )}

          <div className="pt-4 pb-1 text-center">
            <p
              className={`leading-tight truncate px-1 ${captionFont.cssClass} ${
                captionFontId === 'script'
                  ? 'text-2xl'
                  : captionFontId === 'handwritten'
                    ? 'text-xl'
                    : captionFontId === 'mono'
                      ? 'text-xs'
                      : 'text-base'
              }`}
              style={{ color: isDarkFrame ? '#FFFFFF' : frame.textColor }}
            >
              {caption.trim() || 'petalphoto studio'}
            </p>
            {showDateStamp && (
              <div className="mt-1.5 flex items-center justify-center gap-1.5">
                <span
                  className="font-mono text-[10px] tracking-wider tabular-nums"
                  style={{ color: isDarkFrame ? '#BFDBFE' : frame.mutedColor }}
                >
                  PETAL PHOTO · {todayFormatted}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
