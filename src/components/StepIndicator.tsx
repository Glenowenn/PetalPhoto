import React from 'react';
import { Check } from 'lucide-react';
import { BoothStep } from '../types/photobooth';

interface StepIndicatorProps {
  currentStep: BoothStep;
  onNavigateStep?: (step: BoothStep) => void;
  canNavigateTo?: (step: BoothStep) => boolean;
}

const STEPS: { id: BoothStep; num: string; label: string }[] = [
  { id: 'qris', num: '01', label: 'Bayar QRIS' },
  { id: 'layout', num: '02', label: 'Pilih Layout' },
  { id: 'shoot', num: '03', label: 'Ambil Foto' },
  { id: 'frame', num: '04', label: 'Pilih Frame' },
  { id: 'result', num: '05', label: 'Hasil & Kirim' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  onNavigateStep,
  canNavigateTo,
}) => {
  const currentIdx = STEPS.findIndex((s) => s.id === currentStep);
  if (currentIdx === -1) return null;

  return (
    <div className="border-b border-[#DCE3F5] bg-white">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 overflow-x-auto px-6 py-3">
        <div className="flex items-center gap-2 sm:gap-5">
          {STEPS.map((step, idx) => {
            const isActive = step.id === currentStep;
            const isCompleted = idx < currentIdx;
            const clickable = Boolean(onNavigateStep && canNavigateTo?.(step.id));

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onNavigateStep?.(step.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                      : isCompleted
                        ? 'font-medium text-[#0B1226] hover:bg-slate-100'
                        : 'text-slate-400 cursor-default'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-[#1D4ED8] text-white'
                        : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : step.num}
                  </span>
                  <span>{step.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className="text-slate-300 text-xs select-none" aria-hidden="true">
                    /
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <span className="hidden lg:inline font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
          LANGKAH {currentIdx + 1} DARI {STEPS.length}
        </span>
      </div>
    </div>
  );
};
