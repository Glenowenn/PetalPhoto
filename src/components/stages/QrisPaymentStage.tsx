import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, QrCode, ShieldCheck } from 'lucide-react';

interface QrisPaymentStageProps {
  onBack: () => void;
  onPaymentConfirmed: () => void;
}

// Deterministic 21x21 QR matrix generator for realistic scannable-style QRIS code display
function generateQrisMatrix(seed: number): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isEdge = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isEdge || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let state = seed;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }

      state = (state * 1664525 + 1013904223) % 4294967296;
      grid[r][c] = (state >> 16) % 2 === 0;
    }
  }
  return grid;
}

export const QrisPaymentStage: React.FC<QrisPaymentStageProps> = ({
  onBack,
  onPaymentConfirmed,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(299);
  const [status, setStatus] = useState<'waiting' | 'verifying' | 'paid'>('waiting');
  const [invoiceId] = useState(() => `PP-${Math.floor(100000 + Math.random() * 900000)}`);

  const matrix = useMemo(() => generateQrisMatrix(20261210), []);

  useEffect(() => {
    if (status !== 'waiting') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleConfirm = () => {
    if (status !== 'waiting') return;
    setStatus('verifying');
    setTimeout(() => {
      setStatus('paid');
      setTimeout(() => {
        onPaymentConfirmed();
      }, 650);
    }, 850);
  };

  return (
    <section className="mx-auto max-w-[1040px] px-6 py-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-[#DCE3F5] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali
        </button>
        <span className="font-mono text-xs text-slate-500 tabular-nums">{invoiceId}</span>
      </div>

      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        {/* Left Summary Column */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#DCE3F5] bg-white p-7 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">Pembayaran QRIS Instan</p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1226]">
              Selesaikan pembayaran untuk memulai
            </h1>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              Pindai kode QRIS di samping menggunakan aplikasi e-wallet atau mobile banking pilihan Anda (GoPay, OVO, Dana, ShopeePay, BCA, Mandiri, dan lainnya).
            </p>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Merchant</span>
                <span className="font-semibold text-[#0B1226]">PETALPHOTO STUDIO</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Paket</span>
                <span className="font-medium text-[#0B1226]">1× Sesi Photobooth + Live Photo</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Batas Waktu</span>
                <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                  {mins}:{secs}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-semibold text-[#0B1226]">Total Tagihan</span>
                <span className="font-display text-2xl font-bold text-[#1D4ED8] tabular-nums">
                  Rp 25.000
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-[#F8FAFF] p-3.5 text-xs text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <span>
              Setelah pembayaran berhasil dikonfirmasi, Anda akan langsung diarahkan ke halaman pemilihan layout frame.
            </span>
          </div>
        </div>

        {/* Right QRIS Terminal Card */}
        <div className="flex flex-col items-center justify-between rounded-2xl border-2 border-[#0B1226] bg-[#19329E] p-8 text-white shadow-[7px_7px_0px_#0B1226] lg:col-span-7">
          <div className="w-full max-w-[336px] rounded-2xl border-2 border-[#0B1226] bg-white p-6 text-center text-[#0B1226] shadow-[5px_5px_0px_#0B1226]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <img
                src="/assets/aistudio/logo_c0b82fb7.png"
                alt="Petal Photo"
                className="h-7 w-auto object-contain"
              />
              <span className="font-mono text-[10px] font-semibold text-slate-500">
                QRIS · NMID 102003849
              </span>
            </div>

            <p className="mt-3 text-xs font-semibold text-slate-700">PETAL PHOTO STUDIO</p>

            {/* Crisp SVG QR Code */}
            <div className="relative mx-auto my-4 flex h-[210px] w-[210px] items-center justify-center rounded-xl border border-slate-200 bg-white p-3">
              {status === 'paid' ? (
                <div className="flex flex-col items-center gap-2 text-emerald-600">
                  <CheckCircle2 className="h-14 w-14" />
                  <span className="font-display text-base font-bold">Pembayaran Diterima</span>
                </div>
              ) : (
                <svg
                  viewBox="0 0 21 21"
                  className="h-full w-full"
                  shapeRendering="crispEdges"
                  aria-label="Kode QRIS Pembayaran petalphoto"
                >
                  <rect width="21" height="21" fill="#FFFFFF" />
                  {matrix.map((row, r) =>
                    row.map((on, c) =>
                      on ? (
                        <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0B1226" />
                      ) : null
                    )
                  )}
                </svg>
              )}
            </div>

            <p className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">
              Rp 25.000
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Mendukung semua E-Wallet &amp; Mobile Banking
            </p>
          </div>

          <div className="mt-6 flex w-full max-w-[330px] flex-col gap-2.5">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={status !== 'waiting'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1638A6] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-blue-50 disabled:opacity-75 whitespace-nowrap"
            >
              {status === 'verifying' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memeriksa Pembayaran...
                </>
              ) : status === 'paid' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Berhasil! Membuka Pilihan Layout...
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4" />
                  Konfirmasi Pembayaran QRIS
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
