import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { CustomFrameStudioModal } from './components/CustomFrameStudioModal';
import { Header } from './components/Header';
import { SessionGallery } from './components/SessionGallery';
import { StepIndicator } from './components/StepIndicator';
import { CustomizeFrameStage } from './components/stages/CustomizeFrameStage';
import { LayoutSelectStage } from './components/stages/LayoutSelectStage';
import { QrisPaymentStage } from './components/stages/QrisPaymentStage';
import { ResultStage } from './components/stages/ResultStage';
import { ShootCameraStage } from './components/stages/ShootCameraStage';
import { WelcomeStage } from './components/stages/WelcomeStage';
import { LAYOUT_OPTIONS } from './constants/presets';
import {
  BoothStep,
  CaptionFontId,
  CustomFrameDesign,
  FilterId,
  FrameId,
  LayoutId,
  SavedStrip,
  StickerId,
  StudioLightId,
} from './types/photobooth';

const GALLERY_STORAGE_KEY = 'petalphoto_gallery_v1';
const CUSTOM_FRAMES_STORAGE_KEY = 'petalphoto_custom_frames_v1';

export default function App() {
  const [step, setStep] = useState<BoothStep>('welcome');
  const [hasPaid, setHasPaid] = useState(false);

  const [layoutId, setLayoutId] = useState<LayoutId>('postcard-split');
  const [filterId, setFilterId] = useState<FilterId>('natural');
  const [frameId, setFrameId] = useState<FrameId>('royal-split');
  const [stickerId, setStickerId] = useState<StickerId>('petals');
  const [studioLightId, setStudioLightId] = useState<StudioLightId>('neutral');
  const [captionFontId, setCaptionFontId] = useState<CaptionFontId>('script');
  const [caption, setCaption] = useState<string>('besties club');
  const [showDateStamp, setShowDateStamp] = useState(true);

  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null]);
  const [liveClips, setLiveClips] = useState<(string[] | null)[]>([null, null, null, null]);

  const [gallery, setGallery] = useState<SavedStrip[]>(() => {
    try {
      const raw = localStorage.getItem(GALLERY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [customFrames, setCustomFrames] = useState<CustomFrameDesign[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_FRAMES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });
  const [selectedCustomFrameId, setSelectedCustomFrameId] = useState<string | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(gallery));
    } catch {
      // Ignore storage quota errors
    }
  }, [gallery]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_FRAMES_STORAGE_KEY, JSON.stringify(customFrames));
    } catch {
      // Ignore storage quota errors
    }
  }, [customFrames]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const resetSessionMedia = () => {
    setPhotos([null, null, null, null]);
    setLiveClips([null, null, null, null]);
  };

  const handleStartNewSession = () => {
    resetSessionMedia();
    setHasPaid(false);
    setStep('qris');
  };

  const handlePaymentConfirmed = () => {
    setHasPaid(true);
    setStep('layout');
  };

  const handleUploadSlotInCustomize = (index: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const url = reader.result;
        setPhotos((prev) => {
          const next = [...prev];
          next[index] = url;
          return next;
        });
        setLiveClips((prev) => {
          const next = [...prev];
          next[index] = [url];
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveToGallery = (
    dataUrl: string,
    meta: { layoutId: LayoutId; filterId: FilterId; frameId: FrameId; caption: string }
  ) => {
    const newItem: SavedStrip = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      layoutId: meta.layoutId,
      filterId: meta.filterId,
      frameId: meta.frameId,
      caption: meta.caption,
      createdAt: new Date().toISOString(),
    };
    setGallery((prev) => [newItem, ...prev]);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setGallery((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearGallery = () => {
    setGallery([]);
  };

  const handleSaveCustomDesign = (design: CustomFrameDesign) => {
    setCustomFrames((prev) => [design, ...prev]);
    setSelectedCustomFrameId(design.id);
    if (layoutId === 'postcard-split' || layoutId === 'scrapbook-3') {
      setLayoutId(design.recommendedLayout);
    }
  };

  const handleDeleteCustomDesign = (id: string) => {
    setCustomFrames((prev) => prev.filter((item) => item.id !== id));
    if (selectedCustomFrameId === id) {
      setSelectedCustomFrameId(null);
    }
  };

  const activeCustomFrame =
    customFrames.find((item) => item.id === selectedCustomFrameId) || null;

  const layout = LAYOUT_OPTIONS.find((l) => l.id === layoutId) || LAYOUT_OPTIONS[0];
  const hasAnyShot = photos.slice(0, layout.shots).some(Boolean);

  const canNavigateStep = (target: BoothStep) => {
    if (target === 'qris') return !hasPaid;
    if (!hasPaid) return false;
    if (target === 'layout' || target === 'shoot') return true;
    if ((target === 'frame' || target === 'result') && hasAnyShot) return true;
    return false;
  };

  return (
    <div id="top" className="genz-gingham-canvas flex min-h-screen flex-col text-[#0B1226]">
      <Header
        currentStep={step}
        onGoHome={() => setStep('welcome')}
        onOpenGallery={() => setStep('gallery')}
        onStartNewSession={handleStartNewSession}
      />

      {step !== 'welcome' && step !== 'gallery' && (
        <StepIndicator
          currentStep={step}
          onNavigateStep={(target) => setStep(target)}
          canNavigateTo={canNavigateStep}
        />
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 'welcome' && (
              <WelcomeStage
                onStartPayment={handleStartNewSession}
                onOpenGallery={() => setStep('gallery')}
                galleryCount={gallery.length}
              />
            )}

            {step === 'qris' && (
              <QrisPaymentStage
                onBack={() => setStep('welcome')}
                onPaymentConfirmed={handlePaymentConfirmed}
              />
            )}

            {step === 'layout' && (
              <LayoutSelectStage
                selectedLayout={layoutId}
                onSelectLayout={(id) => {
                  setLayoutId(id);
                  resetSessionMedia();
                }}
                onOpenCustomModal={() => setIsCustomModalOpen(true)}
                onBack={() => setStep('welcome')}
                onNext={() => setStep('shoot')}
              />
            )}

            {step === 'shoot' && (
              <ShootCameraStage
                layoutId={layoutId}
                photos={photos}
                setPhotos={setPhotos}
                setLiveClips={setLiveClips}
                studioLightId={studioLightId}
                setStudioLightId={setStudioLightId}
                onBack={() => setStep('layout')}
                onNext={() => setStep('frame')}
              />
            )}

            {step === 'frame' && (
              <CustomizeFrameStage
                photos={photos}
                layoutId={layoutId}
                filterId={filterId}
                setFilterId={setFilterId}
                frameId={frameId}
                setFrameId={setFrameId}
                customFrames={customFrames}
                selectedCustomFrameId={selectedCustomFrameId}
                onSelectCustomFrame={setSelectedCustomFrameId}
                onDeleteCustomFrame={handleDeleteCustomDesign}
                onOpenCustomModal={() => setIsCustomModalOpen(true)}
                stickerId={stickerId}
                setStickerId={setStickerId}
                studioLightId={studioLightId}
                captionFontId={captionFontId}
                setCaptionFontId={setCaptionFontId}
                caption={caption}
                setCaption={setCaption}
                showDateStamp={showDateStamp}
                setShowDateStamp={setShowDateStamp}
                onUploadSlot={handleUploadSlotInCustomize}
                onRetakeAll={() => setStep('shoot')}
                onBack={() => setStep('shoot')}
                onNext={() => setStep('result')}
              />
            )}

            {step === 'result' && (
              <ResultStage
                photos={photos}
                liveClips={liveClips}
                layoutId={layoutId}
                filterId={filterId}
                frameId={frameId}
                customFrame={activeCustomFrame}
                stickerId={stickerId}
                studioLightId={studioLightId}
                captionFontId={captionFontId}
                caption={caption}
                showDateStamp={showDateStamp}
                onBackToFrame={() => setStep('frame')}
                onStartNewSession={handleStartNewSession}
                onSaveToGallery={handleSaveToGallery}
              />
            )}

            {step === 'gallery' && (
              <div>
                <div className="mx-auto max-w-[1320px] px-6 pt-8">
                  <button
                    type="button"
                    onClick={() => setStep('welcome')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3F5] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#19329E] hover:text-[#19329E]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Beranda
                  </button>
                </div>
                <SessionGallery
                  items={gallery}
                  onDelete={handleDeleteGalleryItem}
                  onClearAll={handleClearGallery}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t-2 border-[#19329E]/15 bg-white py-5">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 px-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/logo_c0b82fb7.png"
              alt="Petal Photo"
              className="h-6 w-auto object-contain"
            />
            <span aria-hidden="true">·</span>
            <span>Digital Self-Photo Booth</span>
          </div>
          <p>Semua foto &amp; Live Photo diproses langsung di browser Anda.</p>
        </div>
      </footer>

      <CustomFrameStudioModal
        isOpen={isCustomModalOpen}
        defaultLayoutId={layoutId}
        onClose={() => setIsCustomModalOpen(false)}
        onSaveDesign={handleSaveCustomDesign}
      />
    </div>
  );
}
