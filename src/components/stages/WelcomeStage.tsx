import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Images } from 'lucide-react';
import { DEMO_PORTRAITS } from '../../constants/presets';

interface WelcomeStageProps {
  onStartPayment: () => void;
  onOpenGallery: () => void;
  galleryCount: number;
}

const MARQUEE_WORDS = [
  'petal photo',
  'kartu pos hati',
  'bingkai renda vintage',
  'scrapbook y2k',
  'live photo bergerak',
  'edisi biru royal',
];

const FourPointStar: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6Z" />
  </svg>
);

export const WelcomeStage: React.FC<WelcomeStageProps> = ({
  onStartPayment,
  onOpenGallery,
  galleryCount,
}) => {
  return (
    <section className="genz-gingham-canvas relative flex min-h-[calc(100vh-66px)] flex-col justify-between overflow-hidden text-[#0B1226]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="welcome-heart-clip" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0.28 C0.5,0.03 0.04,0.03 0.04,0.34 C0.04,0.6 0.34,0.82 0.5,0.96 C0.66,0.82 0.96,0.6 0.96,0.34 C0.96,0.03 0.5,0.03 0.5,0.28 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-10 px-6 py-10 lg:grid-cols-12 lg:py-12">
        {/* Left Gen-Z Editorial Zine Column */}
        <div className="space-y-7 lg:col-span-6">
          {/* Official Petal Photo Logo Showcase Card */}
          <div className="inline-block rounded-2xl border-2 border-[#19329E] bg-white px-6 py-4 shadow-[5px_5px_0px_#19329E]">
            <img
              src="/assets/aistudio/logo_c0b82fb7.png"
              alt="Petal Photo"
              className="h-16 w-auto object-contain sm:h-20"
            />
          </div>

          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[#19329E] uppercase">
              <FourPointStar className="h-3.5 w-3.5 text-[#19329E]" />
              <span>Digital Self-Photo Booth</span>
            </div>
            <h1 className="mt-2.5 font-display text-4xl font-bold tracking-tight text-[#0B1226] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
              Strike a pose,{' '}
              <span className="font-serif italic font-semibold text-[#19329E]">
                save the vibe.
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-slate-600 leading-relaxed">
              Bilik foto digital buat bikin strip hati, bingkai renda vintage, sampai scrapbook Y2K bareng bestie. Lengkap dengan Live Photo bergerak yang bisa diunduh dan dikirim ke email.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartPayment}
              className="inline-flex items-center gap-2.5 rounded-xl border-2 border-[#0B1226] bg-[#19329E] px-7 py-4 text-sm font-bold text-white shadow-[5px_5px_0px_#0B1226] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 whitespace-nowrap shrink-0"
            >
              Mulai Sesi Foto
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenGallery}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#19329E] bg-white px-5 py-4 text-sm font-bold text-[#19329E] shadow-[4px_4px_0px_#93C5FD] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <Images className="h-4 w-4" />
              Galeri Sesi{galleryCount > 0 ? ` (${galleryCount})` : ''}
            </button>
          </div>

          {/* Clean Unboxed Experience Flow Highlights */}
          <div className="grid max-w-lg grid-cols-3 gap-5 border-t-2 border-[#19329E]/15 pt-5">
            <div>
              <span className="font-mono text-xs font-bold text-[#19329E] tabular-nums">
                01.
              </span>
              <p className="mt-1 text-xs font-bold text-[#0B1226]">Layout Gemas</p>
              <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                Hati, renda, &amp; Y2K
              </p>
            </div>
            <div>
              <span className="font-mono text-xs font-bold text-[#19329E] tabular-nums">
                02.
              </span>
              <p className="mt-1 text-xs font-bold text-[#0B1226]">Live Photo</p>
              <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                Rekam gerak otomatis
              </p>
            </div>
            <div>
              <span className="font-mono text-xs font-bold text-[#19329E] tabular-nums">
                03.
              </span>
              <p className="mt-1 text-xs font-bold text-[#0B1226]">Kirim Instan</p>
              <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                Unduh HD &amp; via email
              </p>
            </div>
          </div>
        </div>

        {/* Right Royal Blue Framed Gen-Z Photo Collage Stage */}
        <div className="lg:col-span-6">
          <div className="royal-booth-pattern relative flex min-h-[430px] items-center justify-center overflow-hidden rounded-3xl border-2 border-[#0B1226] p-6 shadow-[8px_8px_0px_#0B1226]">
            {/* Echoing 4-Point Sparkle Stars from Petal Logo */}
            <FourPointStar className="pointer-events-none absolute top-5 left-6 h-5 w-5 text-blue-200/80" />
            <FourPointStar className="pointer-events-none absolute right-7 bottom-6 h-6 w-6 text-blue-200/80" />

            <div className="relative flex w-full max-w-[520px] items-center justify-center">
              {/* Left-Back Strip: Gingham Blue Heart Strip */}
              <motion.div
                initial={{ opacity: 0, x: -24, rotate: -12 }}
                animate={{ opacity: 1, x: 0, rotate: -12 }}
                whileHover={{ rotate: -8, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="hidden sm:block relative -mr-14 mt-6 w-[128px] shrink-0 rounded-lg border-2 border-white/60 p-2 shadow-2xl shadow-black/45"
                style={{
                  backgroundColor: '#EFF6FF',
                  backgroundImage:
                    'linear-gradient(90deg, rgba(147,197,253,0.5) 50%, transparent 50%), linear-gradient(rgba(147,197,253,0.5) 50%, transparent 50%)',
                  backgroundSize: '14px 14px',
                }}
              >
                <div className="space-y-1.5">
                  {[DEMO_PORTRAITS[0], DEMO_PORTRAITS[1], DEMO_PORTRAITS[2]].map((src, i) => (
                    <div
                      key={i}
                      className="aspect-[1/0.92] overflow-hidden"
                      style={{ clipPath: 'url(#welcome-heart-clip)' }}
                    >
                      <img
                        src={src}
                        alt={`Contoh pose hati ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-1.5 text-center font-[Caveat,cursive] text-sm font-bold text-[#19329E]">
                  petalphoto day!
                </p>
              </motion.div>

              {/* Center-Front Hero: Gen-Z Split Postcard (2 Hearts + Scalloped Lace Frame + Script) */}
              <motion.div
                initial={{ opacity: 0, y: 20, rotate: 1.5 }}
                animate={{ opacity: 1, y: 0, rotate: 1.5 }}
                whileHover={{ rotate: 0, y: -10 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20 grid w-full max-w-[345px] grid-cols-2 overflow-hidden rounded-xl border-2 border-white/50 shadow-2xl shadow-black/55"
              >
                {/* Studio Clip on Top */}
                <div
                  className="pointer-events-none absolute top-0 left-1/2 z-30 h-3 w-12 -translate-x-1/2 rounded-b-md border-x border-b border-white/25 bg-[#0B1226]/95"
                  aria-hidden="true"
                />

                <div className="relative flex items-center justify-center bg-[#FAF7F2] px-3 py-5">
                  <div className="pointer-events-none absolute h-[74%] w-[64%] -rotate-6 bg-slate-400/20" />
                  <div className="relative z-10 w-[82%] bg-white p-2 shadow-sm">
                    <div className="space-y-2">
                      {[DEMO_PORTRAITS[1], DEMO_PORTRAITS[3]].map((src, idx) => (
                        <div
                          key={idx}
                          className="aspect-[1/0.92] overflow-hidden"
                          style={{ clipPath: 'url(#welcome-heart-clip)' }}
                        >
                          <img
                            src={src}
                            alt={`Contoh kartu pos ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                            style={{ filter: 'grayscale(1) contrast(1.22)' }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="pointer-events-none absolute top-1/2 left-1/2 h-2.5 w-14 -translate-x-1/2 -translate-y-1/2 bg-slate-400/30" />
                  </div>
                </div>

                <div className="relative flex flex-col items-center justify-center bg-[#0F172A] px-3 pt-7 pb-4">
                  <p className="pointer-events-none relative z-20 -mb-2.5 -rotate-6 font-[Sacramento,cursive] text-3xl text-[#F472B6] drop-shadow-sm">
                    besties club
                  </p>
                  <div
                    className="relative w-[86%] rounded-lg bg-[#F8F1DF] p-2 shadow-lg"
                    style={{
                      boxShadow: '0 0 0 3px #F8F1DF, 0 10px 20px rgba(0,0,0,0.35)',
                      border: '2px dotted rgba(15,23,42,0.18)',
                    }}
                  >
                    <div className="aspect-[3/3.8] overflow-hidden rounded-[2px]">
                      <img
                        src={DEMO_PORTRAITS[0]}
                        alt="Contoh bingkai renda"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                        style={{ filter: 'grayscale(1) contrast(1.22)' }}
                      />
                    </div>
                  </div>
                  <p className="mt-2.5 font-mono text-[7px] tracking-widest text-blue-200/85">
                    PETAL PHOTO · 2026
                  </p>
                </div>
              </motion.div>

              {/* Right-Back Strip: Y2K Royal Blue Scrapbook Strip */}
              <motion.div
                initial={{ opacity: 0, x: 24, rotate: 11 }}
                animate={{ opacity: 1, x: 0, rotate: 11 }}
                whileHover={{ rotate: 7, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="hidden md:flex relative -ml-14 mt-8 w-[124px] shrink-0 flex-col gap-2 rounded-lg border-2 border-blue-200/50 bg-[#1D4ED8] p-2.5 shadow-2xl shadow-black/50"
              >
                {[DEMO_PORTRAITS[2], DEMO_PORTRAITS[3]].map((src, i) => (
                  <div
                    key={i}
                    className={`relative bg-white p-1 pb-2.5 shadow-sm ${
                      i === 0 ? '-rotate-3' : 'rotate-3'
                    }`}
                  >
                    <div
                      className="pointer-events-none absolute -top-1 left-1/2 h-2 w-8 -translate-x-1/2 bg-blue-300/75"
                      aria-hidden="true"
                    />
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={src}
                        alt={`Contoh scrapbook ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                        style={{ filter: 'contrast(1.06) saturate(1.16) sepia(0.14)' }}
                      />
                    </div>
                  </div>
                ))}
                <p className="mt-0.5 text-center font-[Caveat,cursive] text-xs font-bold text-blue-100">
                  malam minggu
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Royal Blue Editorial Marquee Ribbon */}
      <div
        className="overflow-hidden border-t-2 border-[#0B1226] bg-[#19329E] py-3 text-blue-50"
        aria-hidden="true"
      >
        <div className="animate-marquee flex items-center gap-8 text-xs font-semibold tracking-wide">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span>{word}</span>
              <FourPointStar className="h-3 w-3 text-blue-200" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
