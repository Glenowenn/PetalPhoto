import React from 'react';
import { BoothStep } from '../types/photobooth';

interface HeaderProps {
  currentStep: BoothStep;
  onGoHome: () => void;
  onOpenGallery: () => void;
  onStartNewSession: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentStep,
  onGoHome,
  onOpenGallery,
  onStartNewSession,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#19329E]/15 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-6 py-3">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Petal Photo Beranda"
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#19329E]"
        >
          <img
            src="/assets/aistudio/logo_c0b82fb7.png"
            alt="Petal Photo"
            className="h-10 w-auto object-contain"
          />
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={onGoHome}
            className={`transition-colors hover:text-[#19329E] hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              currentStep === 'welcome' ? 'text-[#19329E] font-semibold' : ''
            }`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={onStartNewSession}
            className={`transition-colors hover:text-[#19329E] hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              currentStep !== 'welcome' && currentStep !== 'gallery'
                ? 'text-[#19329E] font-semibold'
                : ''
            }`}
          >
            Bilik Foto
          </button>
          <button
            type="button"
            onClick={onOpenGallery}
            className={`transition-colors hover:text-[#19329E] hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              currentStep === 'gallery' ? 'text-[#19329E] font-semibold' : ''
            }`}
          >
            Galeri Sesi
          </button>
        </nav>

        <button
          type="button"
          onClick={onStartNewSession}
          className="rounded-xl border-2 border-[#0B1226] bg-[#19329E] px-4 py-2 text-sm font-bold text-white shadow-[3px_3px_0px_#0B1226] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#19329E]"
        >
          Sesi Baru
        </button>
      </div>
    </header>
  );
};
