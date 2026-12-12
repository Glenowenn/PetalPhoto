import React from 'react';
import { ArrowLeft, ArrowRight, Check, ImagePlus } from 'lucide-react';
import { LAYOUT_OPTIONS } from '../../constants/presets';
import { LayoutId } from '../../types/photobooth';

interface LayoutSelectStageProps {
  selectedLayout: LayoutId;
  onSelectLayout: (id: LayoutId) => void;
  onOpenCustomModal: () => void;
  onBack: () => void;
  onNext: () => void;
}

const LayoutDiagram: React.FC<{ id: LayoutId; active: boolean }> = ({ id, active }) => {
  const stroke = active ? '#1D4ED8' : '#64748B';
  const fill = active ? '#DBEAFE' : '#E2E8F0';

  if (id === 'postcard-split') {
    return (
      <div className="grid h-24 w-36 grid-cols-2 overflow-hidden rounded border border-slate-300 bg-[#FAF7F2] shadow-xs">
        <div className="flex flex-col items-center justify-center gap-1.5 p-2">
          <svg viewBox="0 0 24 22" className="h-6 w-6" fill={fill} stroke={stroke} strokeWidth="1.5">
            <path d="M12 20s-8-5.2-8-11.2C4 5.6 6.5 3.5 9.2 3.5c1.5 0 2.8.8 2.8 2.2 0-1.4 1.3-2.2 2.8-2.2 2.7 0 5.2 2.1 5.2 5.3C20 14.8 12 20 12 20z" />
          </svg>
          <svg viewBox="0 0 24 22" className="h-6 w-6" fill={fill} stroke={stroke} strokeWidth="1.5">
            <path d="M12 20s-8-5.2-8-11.2C4 5.6 6.5 3.5 9.2 3.5c1.5 0 2.8.8 2.8 2.2 0-1.4 1.3-2.2 2.8-2.2 2.7 0 5.2 2.1 5.2 5.3C20 14.8 12 20 12 20z" />
          </svg>
        </div>
        <div className="flex items-center justify-center bg-[#1638A6] p-2">
          <div className="h-14 w-11 rounded border-2 border-dotted border-[#F8F1DF] bg-white/90" />
        </div>
      </div>
    );
  }

  if (id === 'strip-hearts') {
    return (
      <div className="flex h-28 w-14 flex-col items-center justify-between rounded border border-slate-300 bg-white p-1.5 shadow-xs">
        {[0, 1, 2, 3].map((i) => (
          <svg
            key={i}
            viewBox="0 0 24 22"
            className="h-4.5 w-4.5"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
          >
            <path d="M12 20s-8-5.2-8-11.2C4 5.6 6.5 3.5 9.2 3.5c1.5 0 2.8.8 2.8 2.2 0-1.4 1.3-2.2 2.8-2.2 2.7 0 5.2 2.1 5.2 5.3C20 14.8 12 20 12 20z" />
          </svg>
        ))}
      </div>
    );
  }

  if (id === 'scrapbook-3') {
    return (
      <div className="flex h-28 w-16 flex-col items-center justify-center gap-1 rounded border border-slate-300 bg-[#1D4ED8] p-2 shadow-xs">
        <div className="h-5 w-10 -rotate-6 rounded-[1px] bg-white p-0.5 shadow-xs">
          <div className="h-full w-full bg-blue-200" />
        </div>
        <div className="h-5 w-10 rotate-6 rounded-[1px] bg-white p-0.5 shadow-xs">
          <div className="h-full w-full bg-blue-200" />
        </div>
        <div className="h-5 w-10 -rotate-3 rounded-[1px] bg-white p-0.5 shadow-xs">
          <div className="h-full w-full bg-blue-200" />
        </div>
      </div>
    );
  }

  if (id === 'strip-4') {
    return (
      <div className="flex h-28 w-12 flex-col justify-between rounded border border-slate-300 bg-white p-1.5 shadow-xs">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-4.5 w-full rounded-[2px]" style={{ backgroundColor: fill, border: `1px solid ${stroke}` }} />
        ))}
      </div>
    );
  }

  if (id === 'grid-2x2') {
    return (
      <div className="grid h-24 w-28 grid-cols-2 gap-1.5 rounded border border-slate-300 bg-white p-2 shadow-xs">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-[2px]" style={{ backgroundColor: fill, border: `1px solid ${stroke}` }} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-28 w-22 items-center justify-center rounded border-2 border-dotted border-[#1D4ED8] bg-[#F8F1DF] p-2 shadow-xs">
      <div className="h-full w-full rounded-[2px]" style={{ backgroundColor: fill, border: `1px solid ${stroke}` }} />
    </div>
  );
};

export const LayoutSelectStage: React.FC<LayoutSelectStageProps> = ({
  selectedLayout,
  onSelectLayout,
  onOpenCustomModal,
  onBack,
  onNext,
}) => {
  const current = LAYOUT_OPTIONS.find((l) => l.id === selectedLayout) || LAYOUT_OPTIONS[0];

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">Langkah 2 · Pilih Susunan Foto</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B1226]">
            Pilih layout frame favorit Anda
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Jumlah pose kamera akan menyesuaikan dengan layout yang Anda pilih.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3F5] bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali
          </button>
          <button
            type="button"
            onClick={onOpenCustomModal}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0B1226] bg-[#EFF6FF] px-4 py-2.5 text-xs font-bold text-[#19329E] shadow-[3px_3px_0px_#0B1226] transition-transform hover:-translate-y-0.5 whitespace-nowrap"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Upload Frame PNG Sendiri
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
          >
            Lanjut Shoot Kamera ({current.shots} Pose)
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {LAYOUT_OPTIONS.map((opt) => {
          const isSelected = selectedLayout === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectLayout(opt.id)}
              className={`group flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition-all duration-150 ${
                isSelected
                  ? 'border-[#19329E] bg-white shadow-[6px_6px_0px_#19329E] -translate-x-0.5 -translate-y-0.5'
                  : 'border-[#DCE3F5] bg-white hover:border-[#19329E]/50'
              }`}
            >
              <div>
                <div className="studio-grid-mat mb-4 flex h-36 items-center justify-center rounded-xl border border-[#DCE3F5]">
                  <LayoutDiagram id={opt.id} active={isSelected} />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#0B1226]">
                    {opt.label}
                  </h2>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                    {opt.shots} Pose
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{opt.description}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
        >
          Mulai Shoot Kamera
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
