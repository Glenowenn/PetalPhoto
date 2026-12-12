import React from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from 'lucide-react';
import {
  CAPTION_FONT_OPTIONS,
  DEMO_PORTRAITS,
  FILTER_OPTIONS,
  FRAME_OPTIONS,
  STICKER_OPTIONS,
} from '../../constants/presets';
import {
  CaptionFontId,
  CustomFrameDesign,
  FilterId,
  FrameId,
  LayoutId,
  StickerId,
  StudioLightId,
} from '../../types/photobooth';
import { StripPreview } from '../StripPreview';

interface CustomizeFrameStageProps {
  photos: (string | null)[];
  layoutId: LayoutId;
  filterId: FilterId;
  setFilterId: (id: FilterId) => void;
  frameId: FrameId;
  setFrameId: (id: FrameId) => void;
  customFrames: CustomFrameDesign[];
  selectedCustomFrameId: string | null;
  onSelectCustomFrame: (id: string | null) => void;
  onDeleteCustomFrame: (id: string) => void;
  onOpenCustomModal: () => void;
  stickerId: StickerId;
  setStickerId: (id: StickerId) => void;
  studioLightId: StudioLightId;
  captionFontId: CaptionFontId;
  setCaptionFontId: (id: CaptionFontId) => void;
  caption: string;
  setCaption: (val: string) => void;
  showDateStamp: boolean;
  setShowDateStamp: React.Dispatch<React.SetStateAction<boolean>>;
  onUploadSlot: (index: number, file: File) => void;
  onRetakeAll: () => void;
  onBack: () => void;
  onNext: () => void;
}

export const CustomizeFrameStage: React.FC<CustomizeFrameStageProps> = ({
  photos,
  layoutId,
  filterId,
  setFilterId,
  frameId,
  setFrameId,
  customFrames,
  selectedCustomFrameId,
  onSelectCustomFrame,
  onDeleteCustomFrame,
  onOpenCustomModal,
  stickerId,
  setStickerId,
  studioLightId,
  captionFontId,
  setCaptionFontId,
  caption,
  setCaption,
  showDateStamp,
  setShowDateStamp,
  onUploadSlot,
  onRetakeAll,
  onBack,
  onNext,
}) => {
  const activeCustomFrame =
    customFrames.find((item) => item.id === selectedCustomFrameId) || null;
  return (
    <section className="mx-auto max-w-[1280px] px-6 py-10">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Langkah 4 · Pilih Frame &amp; Sentuhan Akhir
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B1226]">
            Sesuaikan kertas bingkai, filter, dan stiker
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3F5] bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Kamera
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
          >
            Lihat Live Photo &amp; Unduh
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left Illuminated Light-Table Preview */}
        <div className="lg:col-span-6">
          <div className="studio-grid-mat flex min-h-[520px] items-center justify-center rounded-2xl border-2 border-[#19329E] p-6 shadow-[6px_6px_0px_#19329E] sm:p-10">
            <StripPreview
              photos={photos}
              layoutId={layoutId}
              filterId={filterId}
              frameId={frameId}
              stickerId={stickerId}
              studioLightId={studioLightId}
              captionFontId={captionFontId}
              customFrame={activeCustomFrame}
              caption={caption}
              showDateStamp={showDateStamp}
              activeCaptureIndex={null}
              onRetakeSlot={onRetakeAll}
              onUploadSlot={onUploadSlot}
            />
          </div>
        </div>

        {/* Right Frame & Filter Customizer */}
        <div className="space-y-6 rounded-2xl border-2 border-[#19329E]/20 bg-white p-6 shadow-sm lg:col-span-6">
          {/* Frame Theme */}
          <div>
            <h2 className="mb-2.5 text-xs font-semibold text-slate-700">
              Tema Kertas Bingkai
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FRAME_OPTIONS.map((frm) => {
                const isActive = !activeCustomFrame && frameId === frm.id;
                return (
                  <button
                    key={frm.id}
                    type="button"
                    onClick={() => {
                      setFrameId(frm.id);
                      onSelectCustomFrame(null);
                    }}
                    className={`inline-flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-[#DCE3F5] bg-[#F8FAFF] text-slate-700 hover:border-[#93C5FD]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded border border-black/15"
                      style={{ backgroundColor: frm.secondaryBg ?? frm.bgColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{frm.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Uploaded PNG Frames */}
          <div className="border-t border-slate-100 pt-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-slate-700">
                Desain Frame Saya (Custom PNG)
              </h2>
              <button
                type="button"
                onClick={onOpenCustomModal}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#0B1226] bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-bold text-[#19329E] shadow-[2px_2px_0px_#0B1226] transition-transform hover:-translate-y-0.5 whitespace-nowrap"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                + Tambah Desain Sendiri
              </button>
            </div>

            {customFrames.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DCE3F5] bg-[#F8FAFF] px-3.5 py-3 text-xs text-slate-500">
                Belum ada frame kustom. Unggah desain frame PNG buatan Anda sendiri untuk langsung diterapkan di pratinjau.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {customFrames.map((item) => {
                  const isActive = selectedCustomFrameId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => onSelectCustomFrame(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectCustomFrame(item.id);
                        }
                      }}
                      className={`group relative flex cursor-pointer items-center gap-2 rounded-xl border p-2 transition-colors ${
                        isActive
                          ? 'border-[#19329E] bg-[#EFF6FF] text-[#19329E] ring-1 ring-[#19329E]'
                          : 'border-[#DCE3F5] bg-white text-slate-700 hover:border-[#93C5FD]'
                      }`}
                    >
                      <img
                        src={item.imageDataUrl}
                        alt={item.name}
                        className="h-9 w-7 shrink-0 rounded border border-slate-200 bg-slate-100 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold">{item.name}</p>
                        <p className="text-[10px] text-slate-500">
                          {item.layerMode === 'overlay' ? 'Overlay' : 'Latar'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomFrame(item.id);
                        }}
                        aria-label={`Hapus frame ${item.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filter Color */}
          <div className="border-t border-slate-100 pt-5">
            <h2 className="mb-2.5 text-xs font-semibold text-slate-700">
              Filter Warna &amp; Film
            </h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {FILTER_OPTIONS.map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  onClick={() => setFilterId(flt.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors ${
                    filterId === flt.id
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E40AF]'
                      : 'border-[#DCE3F5] bg-white text-slate-700 hover:border-[#93C5FD]'
                  }`}
                >
                  <span className="h-10 w-full overflow-hidden rounded bg-slate-200">
                    <img
                      src={photos[0] || DEMO_PORTRAITS[0]}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                      style={{ filter: flt.cssFilter }}
                    />
                  </span>
                  <span className="w-full truncate text-center text-[11px] font-semibold">
                    {flt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Sticker Accents */}
          <div className="border-t border-slate-100 pt-5">
            <h2 className="mb-2.5 text-xs font-semibold text-slate-700">
              Stiker &amp; Aksen Dekorasi
            </h2>
            <div className="flex flex-wrap gap-2">
              {STICKER_OPTIONS.map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => setStickerId(stk.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    stickerId === stk.id
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E40AF]'
                      : 'border-[#DCE3F5] bg-white text-slate-600 hover:border-[#93C5FD]'
                  }`}
                >
                  {stk.label}
                </button>
              ))}
            </div>
          </div>

          {/* Caption Typography & Text */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div>
              <h2 className="mb-2 text-xs font-semibold text-slate-700">
                Gaya Tulisan Catatan
              </h2>
              <div className="flex flex-wrap gap-2">
                {CAPTION_FONT_OPTIONS.map((fnt) => (
                  <button
                    key={fnt.id}
                    type="button"
                    onClick={() => setCaptionFontId(fnt.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      captionFontId === fnt.id
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E40AF]'
                        : 'border-[#DCE3F5] bg-white text-slate-600 hover:border-[#93C5FD]'
                    }`}
                  >
                    {fnt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="frame-caption-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Teks Catatan Frame
                </label>
                <input
                  id="frame-caption-input"
                  type="text"
                  maxLength={32}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="besties club"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B1226] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setShowDateStamp((d) => !d)}
                  aria-pressed={showDateStamp}
                  className={`w-full rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    showDateStamp
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-[#CBD5E1] bg-white text-slate-600 hover:border-[#93C5FD]'
                  }`}
                >
                  {showDateStamp ? 'Tanggal: Aktif' : 'Tanggal: Nonaktif'}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
          >
            Selesai &amp; Lihat Live Photo
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
