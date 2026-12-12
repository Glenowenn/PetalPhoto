import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Film,
  Image as ImageIcon,
  Mail,
  RotateCcw,
  Save,
  Send,
} from 'lucide-react';
import {
  CaptionFontId,
  CustomFrameDesign,
  FilterId,
  FrameId,
  LayoutId,
  StickerId,
  StudioLightId,
} from '../../types/photobooth';
import { renderPhotoStripToDataUrl } from '../../utils/canvasRenderer';
import { StripPreview } from '../StripPreview';

interface ResultStageProps {
  photos: (string | null)[];
  liveClips: (string[] | null)[];
  layoutId: LayoutId;
  filterId: FilterId;
  frameId: FrameId;
  customFrame?: CustomFrameDesign | null;
  stickerId: StickerId;
  studioLightId: StudioLightId;
  captionFontId: CaptionFontId;
  caption: string;
  showDateStamp: boolean;
  onBackToFrame: () => void;
  onStartNewSession: () => void;
  onSaveToGallery: (
    dataUrl: string,
    meta: { layoutId: LayoutId; filterId: FilterId; frameId: FrameId; caption: string }
  ) => void;
}

export const ResultStage: React.FC<ResultStageProps> = ({
  photos,
  liveClips,
  layoutId,
  filterId,
  frameId,
  customFrame,
  stickerId,
  studioLightId,
  captionFontId,
  caption,
  showDateStamp,
  onBackToFrame,
  onStartNewSession,
  onSaveToGallery,
}) => {
  const [viewMode, setViewMode] = useState<'live' | 'static'>('live');
  const [liveTick, setLiveTick] = useState(0);
  const [renderedPngUrl, setRenderedPngUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isRecordingLive, setIsRecordingLive] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const [emailInput, setEmailInput] = useState('');
  const [emailNote, setEmailNote] = useState('Ini foto dari sesi petalphoto kita!');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sent' | 'error'>('idle');
  const [emailError, setEmailError] = useState('');

  // Render high-res PNG when arriving on ResultStage
  useEffect(() => {
    let active = true;
    renderPhotoStripToDataUrl({
      photos,
      layoutId,
      filterId,
      frameId,
      customFrame,
      stickerId,
      studioLightId,
      captionFontId,
      caption,
      showDateStamp,
    }).then((url) => {
      if (active) setRenderedPngUrl(url);
    });
    return () => {
      active = false;
    };
  }, [
    caption,
    captionFontId,
    customFrame,
    filterId,
    frameId,
    layoutId,
    photos,
    showDateStamp,
    stickerId,
    studioLightId,
  ]);

  // Animate live photo frames continuously when in 'live' viewMode
  useEffect(() => {
    if (viewMode !== 'live') return;
    const interval = setInterval(() => {
      setLiveTick((t) => t + 1);
    }, 220);
    return () => clearInterval(interval);
  }, [viewMode]);

  const displayedPhotos = useMemo(() => {
    if (viewMode === 'static') return photos;
    return photos.map((staticUrl, idx) => {
      const clip = liveClips[idx];
      if (!clip || clip.length <= 1) return staticUrl;
      // Boomerang-like back-and-forth cycle for smooth Live Photo loop
      const seq = [...clip, ...clip.slice(1, -1).reverse()];
      return seq[liveTick % seq.length] || staticUrl;
    });
  }, [liveClips, liveTick, photos, viewMode]);

  const handleDownloadPng = async () => {
    setIsExporting(true);
    try {
      const url =
        renderedPngUrl ||
        (await renderPhotoStripToDataUrl({
          photos,
          layoutId,
          filterId,
          frameId,
          customFrame,
          stickerId,
          studioLightId,
          captionFontId,
          caption,
          showDateStamp,
        }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `petalphoto-${Date.now()}.png`;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadLiveVideo = async () => {
    if (typeof MediaRecorder === 'undefined') {
      await handleDownloadPng();
      return;
    }

    setIsRecordingLive(true);
    try {
      // Pre-render each tick frame onto canvases so playback is smooth
      const stepCount = 6;
      const frameUrls: string[] = [];
      for (let t = 0; t < stepCount; t++) {
        const framePhotos = photos.map((staticUrl, idx) => {
          const clip = liveClips[idx];
          if (!clip || clip.length <= 1) return staticUrl;
          const seq = [...clip, ...clip.slice(1, -1).reverse()];
          return seq[t % seq.length] || staticUrl;
        });
        const dataUrl = await renderPhotoStripToDataUrl({
          photos: framePhotos,
          layoutId,
          filterId,
          frameId,
          customFrame,
          stickerId,
          studioLightId,
          captionFontId,
          caption,
          showDateStamp,
        });
        frameUrls.push(dataUrl);
      }

      const imgs = await Promise.all(
        frameUrls.map(
          (src) =>
            new Promise<HTMLImageElement>((resolve, reject) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = reject;
              im.src = src;
            })
        )
      );

      const canvas = document.createElement('canvas');
      canvas.width = imgs[0].width;
      canvas.height = imgs[0].height;
      const ctx = canvas.getContext('2d');
      if (!ctx || typeof canvas.captureStream !== 'function') {
        await handleDownloadPng();
        return;
      }

      const stream = canvas.captureStream(10);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `petalphoto-live-${Date.now()}.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          resolve();
        };
      });

      recorder.start();
      for (let loop = 0; loop < 12; loop++) {
        ctx.drawImage(imgs[loop % imgs.length], 0, 0);
        await new Promise((r) => setTimeout(r, 200));
      }
      recorder.stop();
      await done;
    } catch {
      await handleDownloadPng();
    } finally {
      setIsRecordingLive(false);
    }
  };

  const handleSave = () => {
    if (!renderedPngUrl) return;
    onSaveToGallery(renderedPngUrl, {
      layoutId,
      filterId,
      frameId,
      caption: caption.trim() || 'petalphoto studio',
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailStatus('error');
      setEmailError('Masukkan alamat email yang valid terlebih dahulu.');
      return;
    }

    setEmailError('');
    // Copy final PNG to clipboard so user can paste directly into their email composer
    if (renderedPngUrl && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      try {
        const res = await fetch(renderedPngUrl);
        const blob = await res.blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      } catch {
        // Ignore clipboard errors in restricted frames
      }
    }

    const subject = encodeURIComponent(`Hasil Foto petalphoto — ${caption.trim() || 'Sesi Foto'}`);
    const body = encodeURIComponent(
      `${emailNote}\n\nCatatan Strip: ${caption.trim() || 'petalphoto studio'}\n(Tempel gambar hasil copy atau lampirkan file PNG yang telah diunduh)`
    );
    const mailAnchor = document.createElement('a');
    mailAnchor.href = `mailto:${encodeURIComponent(trimmed)}?subject=${subject}&body=${body}`;
    mailAnchor.click();

    setEmailStatus('sent');
  };

  return (
    <section className="mx-auto max-w-[1280px] px-6 py-10">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Langkah 5 · Hasil Akhir &amp; Pengiriman
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B1226]">
            Foto Anda siap dilihat, diunduh, &amp; dikirim!
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToFrame}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3F5] bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ubah Frame
          </button>
          <button
            type="button"
            onClick={onStartNewSession}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3F5] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1226] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sesi Baru
          </button>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left Live Photo & Static Strip Showcase */}
        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between rounded-xl border border-[#DCE3F5] bg-white p-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMode('live')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'live'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-600 hover:text-[#1D4ED8]'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                Live Photo (Bergerak)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('static')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'static'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-600 hover:text-[#1D4ED8]'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Foto HD Statis
              </button>
            </div>
            <span className="pr-2 font-mono text-[11px] text-slate-500">
              {viewMode === 'live' ? 'LIVE LOOP' : 'PNG HD'}
            </span>
          </div>

          <div className="studio-grid-mat flex min-h-[500px] items-center justify-center rounded-2xl border-2 border-[#19329E] p-6 shadow-[6px_6px_0px_#19329E] sm:p-10">
            {viewMode === 'static' && renderedPngUrl ? (
              <img
                src={renderedPngUrl}
                alt="Hasil akhir strip petalphoto"
                referrerPolicy="no-referrer"
                className="max-h-[540px] w-auto rounded-lg shadow-2xl shadow-blue-950/20"
              />
            ) : (
              <StripPreview
                photos={displayedPhotos}
                layoutId={layoutId}
                filterId={filterId}
                frameId={frameId}
                customFrame={customFrame}
                stickerId={stickerId}
                studioLightId={studioLightId}
                captionFontId={captionFontId}
                caption={caption}
                showDateStamp={showDateStamp}
                activeCaptureIndex={null}
                onRetakeSlot={onBackToFrame}
                onUploadSlot={() => {}}
              />
            )}
          </div>
        </div>

        {/* Right Download & Send via Email Panel */}
        <div className="space-y-6 lg:col-span-6">
          {/* Download Actions Card */}
          <div className="rounded-2xl border-2 border-[#19329E]/20 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#0B1226]">
              Unduh &amp; Simpan Hasil
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Simpan versi gambar statis resolusi tinggi atau rekaman Live Photo bergerak.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                {isExporting ? 'Memproses...' : 'Unduh Foto PNG'}
              </button>

              <button
                type="button"
                onClick={handleDownloadLiveVideo}
                disabled={isRecordingLive}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1D4ED8] bg-[#EFF6FF] px-4 py-3 text-sm font-bold text-[#1E40AF] transition-colors hover:bg-[#DBEAFE] disabled:opacity-60 whitespace-nowrap"
              >
                <Film className="h-4 w-4" />
                {isRecordingLive ? 'Merekam Live...' : 'Unduh Live Photo'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1226] transition-colors hover:border-[#1D4ED8] hover:bg-[#F8FAFF]"
            >
              {savedFeedback ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Tersimpan di Galeri Sesi
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Simpan ke Galeri Perangkat
                </>
              )}
            </button>
          </div>

          {/* Send via Email Card */}
          <div className="rounded-2xl border border-[#DCE3F5] bg-white p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1226]">
                  Kirim Lewat Email
                </h2>
                <p className="text-xs text-slate-500">
                  Kirimkan salinan foto strip ke alamat email Anda
                </p>
              </div>
            </div>

            <form onSubmit={handleSendEmail} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="recipient-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Alamat Email Tujuan
                </label>
                <input
                  id="recipient-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (emailStatus !== 'idle') setEmailStatus('idle');
                  }}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B1226] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="email-note"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Pesan Tambahan
                </label>
                <input
                  id="email-note"
                  type="text"
                  value={emailNote}
                  onChange={(e) => setEmailNote(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B1226] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              {emailStatus === 'error' && (
                <p className="text-xs font-medium text-rose-600">{emailError}</p>
              )}

              {emailStatus === 'sent' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                  Draft email dibuka untuk <strong>{emailInput}</strong>. Gambar strip juga disalin ke clipboard agar Anda bisa langsung menempel (Ctrl+V) atau melampirkan file PNG yang diunduh.
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1226] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                Kirim Foto ke Email
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
