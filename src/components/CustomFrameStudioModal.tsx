import React, { useState } from 'react';
import { ImagePlus, Layers, X } from 'lucide-react';
import { DEMO_PORTRAITS, LAYOUT_OPTIONS } from '../constants/presets';
import { CustomFrameDesign, LayoutId } from '../types/photobooth';
import { StripPreview } from './StripPreview';

interface CustomFrameStudioModalProps {
  isOpen: boolean;
  defaultLayoutId: LayoutId;
  onClose: () => void;
  onSaveDesign: (design: CustomFrameDesign) => void;
}

export const CustomFrameStudioModal: React.FC<CustomFrameStudioModalProps> = ({
  isOpen,
  defaultLayoutId,
  onClose,
  onSaveDesign,
}) => {
  const [name, setName] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [layerMode, setLayerMode] = useState<'overlay' | 'background'>('overlay');
  const [recommendedLayout, setRecommendedLayout] = useState<LayoutId>(
    defaultLayoutId === 'postcard-split' || defaultLayoutId === 'scrapbook-3'
      ? 'strip-4'
      : defaultLayoutId
  );
  const [insetPadding, setInsetPadding] = useState(18);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Pilih file gambar PNG, WebP, atau SVG.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 4 MB.');
      return;
    }
    setErrorMsg('');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        if (!name.trim()) {
          setName(file.name.replace(/\.[^.]+$/, '').slice(0, 28));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const draftDesign: CustomFrameDesign | null = imageDataUrl
    ? {
        id: 'draft',
        name: name.trim() || 'Desain Kustom',
        imageDataUrl,
        layerMode,
        recommendedLayout,
        insetPadding,
        createdAt: new Date().toISOString(),
      }
    : null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageDataUrl) {
      setErrorMsg('Unggah gambar frame terlebih dahulu.');
      return;
    }
    onSaveDesign({
      id: `custom-${Date.now()}`,
      name: name.trim() || 'Desain Kustom',
      imageDataUrl,
      layerMode,
      recommendedLayout,
      insetPadding,
      createdAt: new Date().toISOString(),
    });
    setName('');
    setImageDataUrl(null);
    onClose();
  };

  const compatibleLayouts = LAYOUT_OPTIONS.filter(
    (l) => l.id !== 'postcard-split' && l.id !== 'scrapbook-3'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1226]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Unggah Desain Frame Sendiri"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border-2 border-[#0B1226] bg-white p-6 shadow-[8px_8px_0px_#0B1226]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#19329E]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1226]">
                Tambah Desain Frame Sendiri
              </h2>
              <p className="text-xs text-slate-500">
                Unggah frame buatan Canva, Figma, atau Photoshop (PNG transparan atau background)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal desain"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-[#0B1226]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Left Form Controls */}
          <div className="space-y-4 lg:col-span-6">
            <div>
              <label
                htmlFor="custom-frame-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Nama Desain Frame
              </label>
              <input
                id="custom-frame-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Frame Wisuda Royal"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1226] focus:border-[#19329E] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                File Gambar Frame (PNG / WebP / SVG)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#93C5FD] bg-[#F8FAFF] px-4 py-6 text-center transition-colors hover:border-[#19329E]">
                <ImagePlus className="h-6 w-6 text-[#19329E]" />
                <span className="text-xs font-semibold text-[#19329E]">
                  {imageDataUrl ? 'Ganti File Desain' : 'Pilih File Frame dari Perangkat'}
                </span>
                <span className="text-[11px] text-slate-500">
                  Rekomendasi PNG transparan agar foto terlihat rapi di dalam jendela frame
                </span>
                <input
                  type="file"
                  accept="image/png,image/webp,image/svg+xml,image/jpeg"
                  className="sr-only"
                  onChange={(e) => {
                    handleFileChange(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Mode Lapisan Gambar
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLayerMode('overlay')}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    layerMode === 'overlay'
                      ? 'border-[#19329E] bg-[#19329E] text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Overlay di Atas Foto
                </button>
                <button
                  type="button"
                  onClick={() => setLayerMode('background')}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    layerMode === 'background'
                      ? 'border-[#19329E] bg-[#19329E] text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Latar di Belakang Foto
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Cocok dengan Susunan Pose
              </span>
              <div className="grid grid-cols-2 gap-2">
                {compatibleLayouts.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRecommendedLayout(opt.id)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      recommendedLayout === opt.id
                        ? 'border-[#19329E] bg-[#EFF6FF] text-[#19329E]'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="inset-range">Jarak Bingkai (Padding)</label>
                <span className="font-mono text-[#19329E] tabular-nums">{insetPadding}px</span>
              </div>
              <input
                id="inset-range"
                type="range"
                min={8}
                max={32}
                value={insetPadding}
                onChange={(e) => setInsetPadding(Number(e.target.value))}
                className="w-full accent-[#19329E]"
              />
            </div>

            {errorMsg && <p className="text-xs font-medium text-rose-600">{errorMsg}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl border-2 border-[#0B1226] bg-[#19329E] px-4 py-2.5 text-xs font-bold text-white shadow-[3px_3px_0px_#0B1226] hover:bg-[#1E40AF]"
              >
                Simpan Desain
              </button>
            </div>
          </div>

          {/* Right Live Preview */}
          <div className="studio-grid-mat flex min-h-[380px] items-center justify-center rounded-xl border border-[#DCE3F5] p-5 lg:col-span-6">
            {draftDesign ? (
              <StripPreview
                photos={DEMO_PORTRAITS}
                layoutId={recommendedLayout}
                filterId="natural"
                frameId="royal-blue"
                stickerId="none"
                studioLightId="neutral"
                captionFontId="script"
                customFrame={draftDesign}
                caption={draftDesign.name}
                showDateStamp={true}
                activeCaptureIndex={null}
                onRetakeSlot={() => {}}
                onUploadSlot={() => {}}
              />
            ) : (
              <div className="text-center text-xs text-slate-500">
                <p className="font-semibold text-[#0B1226]">Pratinjau Desain Kustom</p>
                <p className="mt-1">Unggah gambar frame di kiri untuk melihat hasilnya di sini.</p>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
