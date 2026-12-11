import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  FlipHorizontal2,
  Grid3X3,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEMO_PORTRAITS,
  LAYOUT_OPTIONS,
  POSE_PROMPTS,
  STUDIO_LIGHT_OPTIONS,
} from '../../constants/presets';
import { CaptureSourceMode, LayoutId, StudioLightId } from '../../types/photobooth';
import { playCountdownBeep, playShutterSound } from '../../utils/sound';

interface ShootCameraStageProps {
  layoutId: LayoutId;
  photos: (string | null)[];
  setPhotos: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  setLiveClips: React.Dispatch<React.SetStateAction<(string[] | null)[]>>;
  studioLightId: StudioLightId;
  setStudioLightId: (id: StudioLightId) => void;
  onBack: () => void;
  onNext: () => void;
}

export const ShootCameraStage: React.FC<ShootCameraStageProps> = ({
  layoutId,
  photos,
  setPhotos,
  setLiveClips,
  studioLightId,
  setStudioLightId,
  onBack,
  onNext,
}) => {
  const layout = LAYOUT_OPTIONS.find((l) => l.id === layoutId) || LAYOUT_OPTIONS[0];
  const activeLight =
    STUDIO_LIGHT_OPTIONS.find((l) => l.id === studioLightId) || STUDIO_LIGHT_OPTIONS[0];

  const [sourceMode, setSourceMode] = useState<CaptureSourceMode>('camera');
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'requesting' | 'ready' | 'error'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [timerSeconds, setTimerSeconds] = useState<0 | 3 | 5>(3);
  const [isMirrored, setIsMirrored] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showGridGuide, setShowGridGuide] = useState(true);

  const [isCapturingSession, setIsCapturingSession] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [demoPreviewIdx, setDemoPreviewIdx] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cancelSessionRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus('idle');
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('error');
      setCameraError(
        'Peramban tidak mendukung akses kamera langsung. Gunakan Unggah Foto atau Mode Demo.'
      );
      return;
    }

    setCameraStatus('requesting');
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraStatus('ready');
    } catch {
      setCameraStatus('error');
      setCameraError(
        'Izin kamera ditolak atau perangkat kamera tidak ditemukan. Anda dapat menggunakan Unggah Foto atau Mode Demo.'
      );
    }
  }, []);

  useEffect(() => {
    if (sourceMode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [sourceMode, startCamera, stopCamera]);

  useEffect(() => {
    if (sourceMode !== 'demo' || isCapturingSession) return;
    const interval = setInterval(() => {
      setDemoPreviewIdx((prev) => (prev + 1) % DEMO_PORTRAITS.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [sourceMode, isCapturingSession]);

  const captureSingleFrame = useCallback(
    (slotIndex: number, lowRes = false): string | null => {
      if (sourceMode === 'demo') {
        return DEMO_PORTRAITS[slotIndex % DEMO_PORTRAITS.length];
      }

      const video = videoRef.current;
      if (!video || video.readyState < 2) return null;

      const canvas = document.createElement('canvas');
      const targetW = lowRes ? 480 : video.videoWidth || 1280;
      const ratio = (video.videoHeight || 960) / (video.videoWidth || 1280);
      canvas.width = targetW;
      canvas.height = Math.round(targetW * ratio);

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      if (isMirrored) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', lowRes ? 0.72 : 0.94);
    },
    [isMirrored, sourceMode]
  );

  const captureBurstAndMain = useCallback(
    async (slotIndex: number): Promise<{ main: string | null; burst: string[] }> => {
      const burst: string[] = [];

      if (sourceMode === 'camera') {
        // Capture 5 quick burst frames just before final shutter for Live Photo
        for (let f = 0; f < 5; f++) {
          if (cancelSessionRef.current) break;
          const frame = captureSingleFrame(slotIndex, true);
          if (frame) burst.push(frame);
          await new Promise((r) => setTimeout(r, 120));
        }
      } else if (sourceMode === 'demo') {
        burst.push(
          DEMO_PORTRAITS[slotIndex % DEMO_PORTRAITS.length],
          DEMO_PORTRAITS[(slotIndex + 1) % DEMO_PORTRAITS.length]
        );
      }

      if (soundEnabled) playShutterSound();
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 180);

      const main = captureSingleFrame(slotIndex, false);
      if (main) {
        burst.push(main);
      }
      return { main, burst };
    },
    [captureSingleFrame, soundEnabled, sourceMode]
  );

  const waitWithCountdown = useCallback(
    async (seconds: number): Promise<boolean> => {
      if (seconds <= 0) return true;
      for (let s = seconds; s >= 1; s--) {
        if (cancelSessionRef.current) return false;
        setCountdownValue(s);
        if (soundEnabled) playCountdownBeep(s === 1);
        await new Promise((r) => setTimeout(r, 860));
      }
      setCountdownValue(null);
      return !cancelSessionRef.current;
    },
    [soundEnabled]
  );

  const runCaptureIndices = useCallback(
    async (indicesToCapture: number[]) => {
      if (sourceMode === 'camera' && cameraStatus !== 'ready') {
        await startCamera();
        return;
      }

      cancelSessionRef.current = false;
      setIsCapturingSession(true);

      for (const idx of indicesToCapture) {
        if (cancelSessionRef.current) break;
        setActiveSlotIndex(idx);
        if (sourceMode === 'demo') {
          setDemoPreviewIdx(idx % DEMO_PORTRAITS.length);
        }

        const ok = await waitWithCountdown(timerSeconds);
        if (!ok) break;

        const { main, burst } = await captureBurstAndMain(idx);
        if (main) {
          setPhotos((prev) => {
            const next = [...prev];
            next[idx] = main;
            return next;
          });
          setLiveClips((prev) => {
            const next = [...prev];
            next[idx] = burst.length > 0 ? burst : [main];
            return next;
          });
        }

        if (idx !== indicesToCapture[indicesToCapture.length - 1]) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }

      setActiveSlotIndex(null);
      setCountdownValue(null);
      setIsCapturingSession(false);
    },
    [
      cameraStatus,
      captureBurstAndMain,
      setLiveClips,
      setPhotos,
      sourceMode,
      startCamera,
      timerSeconds,
      waitWithCountdown,
    ]
  );

  const handleStartSession = () => {
    if (isCapturingSession) {
      cancelSessionRef.current = true;
      setIsCapturingSession(false);
      setCountdownValue(null);
      setActiveSlotIndex(null);
      return;
    }

    const emptyIndices = Array.from({ length: layout.shots })
      .map((_, i) => i)
      .filter((i) => !photos[i]);

    const targets =
      emptyIndices.length > 0
        ? emptyIndices
        : Array.from({ length: layout.shots }).map((_, i) => i);

    if (emptyIndices.length === 0) {
      setPhotos([null, null, null, null]);
      setLiveClips([null, null, null, null]);
    }
    runCaptureIndices(targets);
  };

  const handleRetakeSlot = (index: number) => {
    if (isCapturingSession) return;
    if (sourceMode === 'upload') setSourceMode('camera');
    runCaptureIndices([index]);
  };

  const handleUploadSlot = (index: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        setPhotos((prev) => {
          const next = [...prev];
          next[index] = resultUrl;
          return next;
        });
        setLiveClips((prev) => {
          const next = [...prev];
          next[index] = [resultUrl];
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBulkUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files)
      .slice(0, layout.shots)
      .forEach((file, offset) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const resultUrl = reader.result;
            setPhotos((prev) => {
              const next = [...prev];
              const firstEmpty = next.findIndex((p, idx) => idx < layout.shots && !p);
              const targetIdx = firstEmpty !== -1 ? firstEmpty : offset % layout.shots;
              next[targetIdx] = resultUrl;
              return next;
            });
            setLiveClips((prev) => {
              const next = [...prev];
              const firstEmpty = next.findIndex((p, idx) => idx < layout.shots && !p);
              const targetIdx = firstEmpty !== -1 ? firstEmpty : offset % layout.shots;
              next[targetIdx] = [resultUrl];
              return next;
            });
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const filledCount = photos.slice(0, layout.shots).filter(Boolean).length;
  const isAllCaptured = filledCount >= layout.shots;

  return (
    <section className="mx-auto max-w-[1280px] px-6 py-10">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Langkah 3 · {layout.label} ({layout.shots} Pose)
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B1226]">
            Shoot kamera &amp; rekam Live Photo
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3F5] bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ganti Layout
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-[#DCE3F5] bg-white p-1">
            <button
              type="button"
              onClick={() => setSourceMode('camera')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sourceMode === 'camera'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-600 hover:text-[#1D4ED8]'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              Kamera
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('upload')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sourceMode === 'upload'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-600 hover:text-[#1D4ED8]'
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Unggah
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('demo')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sourceMode === 'demo'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-600 hover:text-[#1D4ED8]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Mode Demo
            </button>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Camera Viewfinder */}
        <div className="space-y-4 lg:col-span-8">
          <div
            className="relative overflow-hidden rounded-2xl border-2 bg-[#0B1226] shadow-2xl shadow-blue-950/20"
            style={{ borderColor: activeLight.ringColor }}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1226]">
              {sourceMode === 'camera' && (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className={`h-full w-full object-cover ${
                      cameraStatus === 'ready' ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ transform: isMirrored ? 'scaleX(-1)' : 'none' }}
                  />

                  {cameraStatus !== 'ready' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/35 bg-[#1D4ED8]/25">
                        <Camera className="h-7 w-7 text-blue-200" />
                      </div>
                      <h2 className="font-display text-xl font-semibold">
                        {cameraStatus === 'requesting'
                          ? 'Menghubungkan ke kamera...'
                          : cameraStatus === 'error'
                            ? 'Kamera tidak tersedia'
                            : 'Siapkan kamera Anda'}
                      </h2>
                      <p className="mt-1.5 max-w-md text-sm text-blue-100/75">
                        {cameraError ??
                          'Izinkan akses kamera untuk mengambil foto otomatis + Live Photo bergerak.'}
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={startCamera}
                          className="rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
                        >
                          {cameraStatus === 'error' ? 'Coba Kamera Lagi' : 'Aktifkan Kamera'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSourceMode('demo')}
                          className="rounded-xl border border-blue-300/25 bg-white/5 px-4 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10"
                        >
                          Gunakan Mode Demo
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {sourceMode === 'demo' && (
                <div className="relative h-full w-full">
                  <img
                    src={DEMO_PORTRAITS[demoPreviewIdx]}
                    alt="Pratinjau mode demo kamera"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                    style={{ transform: isMirrored ? 'scaleX(-1)' : 'none' }}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050814]/85 to-transparent px-5 pt-8 pb-4">
                    <p className="text-xs font-medium text-blue-100">
                      Mode Demo Aktif · Tekan tombol rana untuk simulasi {layout.shots} pose otomatis
                    </p>
                  </div>
                </div>
              )}

              {sourceMode === 'upload' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/35 bg-[#1D4ED8]/25">
                    <ImagePlus className="h-7 w-7 text-blue-200" />
                  </div>
                  <h2 className="font-display text-xl font-semibold">
                    Unggah Foto dari Perangkat
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm text-blue-100/75">
                    Pilih hingga {layout.shots} foto untuk diisi ke slot pose Anda.
                  </p>
                  <label className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]">
                    <ImagePlus className="h-4 w-4" />
                    Pilih Foto ({filledCount}/{layout.shots})
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        handleBulkUpload(e.target.files);
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                </div>
              )}

              {activeLight.tintOverlay !== 'transparent' &&
                (sourceMode === 'demo' || cameraStatus === 'ready') && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundColor: activeLight.tintOverlay }}
                    aria-hidden="true"
                  />
                )}

              {(sourceMode === 'demo' || cameraStatus === 'ready') && (
                <div className="pointer-events-none absolute inset-4" aria-hidden="true">
                  <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-white/45" />
                  <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-white/45" />
                  <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-white/45" />
                  <span className="absolute right-0 bottom-0 h-4 w-4 border-r-2 border-b-2 border-white/45" />
                </div>
              )}

              {showGridGuide && (sourceMode === 'demo' || cameraStatus === 'ready') && (
                <div
                  className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
                  aria-hidden="true"
                >
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/10" />
                  ))}
                </div>
              )}

              {countdownValue !== null && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0B1226]/40">
                  <span className="font-mono text-8xl font-bold text-white drop-shadow-lg tabular-nums">
                    {countdownValue}
                  </span>
                  {activeSlotIndex !== null && (
                    <span className="mt-2 font-display text-lg font-semibold text-blue-100">
                      {POSE_PROMPTS[activeSlotIndex % POSE_PROMPTS.length]}
                    </span>
                  )}
                </div>
              )}

              <div
                className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-150 ${
                  isFlashing ? 'opacity-95' : 'opacity-0'
                }`}
                aria-hidden="true"
              />
            </div>

            {/* Hardware Camera Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-blue-950 bg-[#0F172A] px-5 py-4 text-white">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-lg border border-slate-800 bg-[#0B1226] p-1">
                  {([0, 3, 5] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setTimerSeconds(sec)}
                      className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-medium transition-colors tabular-nums ${
                        timerSeconds === sec
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {sec === 0 ? '0d' : `${sec}d`}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsMirrored((m) => !m)}
                  title="Balik Cermin Kamera"
                  aria-pressed={isMirrored}
                  className={`rounded-lg border p-2 transition-colors ${
                    isMirrored
                      ? 'border-blue-500/60 bg-[#1D4ED8]/25 text-blue-100'
                      : 'border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <FlipHorizontal2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowGridGuide((g) => !g)}
                  title="Garis Bantu"
                  aria-pressed={showGridGuide}
                  className={`rounded-lg border p-2 transition-colors ${
                    showGridGuide
                      ? 'border-blue-500/60 bg-[#1D4ED8]/25 text-blue-100'
                      : 'border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  title="Suara Rana"
                  aria-pressed={soundEnabled}
                  className={`rounded-lg border p-2 transition-colors ${
                    soundEnabled
                      ? 'border-blue-500/60 bg-[#1D4ED8]/25 text-blue-100'
                      : 'border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>

                {/* Ring Light Quick Swatches */}
                <div className="ml-1 flex items-center gap-1.5 border-l border-slate-800 pl-3">
                  {STUDIO_LIGHT_OPTIONS.map((light) => (
                    <button
                      key={light.id}
                      type="button"
                      onClick={() => setStudioLightId(light.id)}
                      title={`Cahaya Studio: ${light.label}`}
                      className={`h-5 w-5 rounded-full border-2 transition-transform ${
                        studioLightId === light.id
                          ? 'scale-110 border-white'
                          : 'border-slate-600 opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: light.swatchColor }}
                    />
                  ))}
                </div>
              </div>

              {sourceMode !== 'upload' && (
                <button
                  type="button"
                  onClick={handleStartSession}
                  className={`inline-flex items-center gap-3 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isCapturingSession
                      ? 'bg-slate-700 text-white hover:bg-slate-600'
                      : 'bg-[#1D4ED8] text-white shadow-lg shadow-blue-600/35 hover:bg-[#2563EB]'
                  }`}
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white/80"
                    aria-hidden="true"
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-white" />
                  </span>
                  {isCapturingSession
                    ? 'Hentikan'
                    : isAllCaptured
                      ? 'Foto Ulang Semua'
                      : filledCount > 0
                        ? `Lanjut (${filledCount}/${layout.shots})`
                        : `Ambil ${layout.shots} Pose`}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Side Shot Tray */}
        <div className="space-y-5 rounded-2xl border border-[#DCE3F5] bg-white p-6 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0B1226]">
                Hasil Bidikan ({filledCount}/{layout.shots})
              </h2>
              <p className="text-xs text-slate-500">
                Ulang pose tertentu jika belum pas
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: layout.shots }).map((_, idx) => {
              const photo = photos[idx];
              const isShootingThis = activeSlotIndex === idx;

              return (
                <div
                  key={idx}
                  className={`group relative aspect-[4/3] overflow-hidden rounded-xl border ${
                    isShootingThis
                      ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/30'
                      : 'border-[#DCE3F5] bg-[#F8FAFF]'
                  }`}
                >
                  {photo ? (
                    <>
                      <img
                        src={photo}
                        alt={`Bidikan ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-[#0B1226]/65 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => handleRetakeSlot(idx)}
                          className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-semibold text-[#0B1226]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Ulang
                        </button>
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#1D4ED8] px-2 py-1 text-[11px] font-semibold text-white">
                          <Upload className="h-3 w-3" />
                          Ganti
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadSlot(idx, file);
                              e.currentTarget.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </>
                  ) : (
                    <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-center text-slate-400 hover:bg-blue-50/50">
                      <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                        {isShootingThis ? 'SIAP...' : `0${idx + 1}`}
                      </span>
                      <span className="text-[11px]">
                        {isShootingThis ? 'Tahan pose' : 'Kosong / Unggah'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadSlot(idx, file);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onNext}
            disabled={filledCount === 0 || isCapturingSession}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
          >
            {isAllCaptured ? 'Lanjut Pilih Frame' : `Lanjut Pilih Frame (${filledCount}/${layout.shots})`}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
