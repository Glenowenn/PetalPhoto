import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface QrisPaymentStageProps {
  onBack: () => void;
  onPaymentConfirmed: () => void;
}

interface MidtransConfig {
  configured: boolean;
  clientKey: string;
  isProduction: boolean;
  snapJsUrl: string;
  sessionPrice: number;
}

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

// Deterministic 21x21 QR matrix generator for preview display when Midtrans keys are not yet set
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

function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export const QrisPaymentStage: React.FC<QrisPaymentStageProps> = ({
  onBack,
  onPaymentConfirmed,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(299);
  const [status, setStatus] = useState<'loading' | 'waiting' | 'verifying' | 'paid'>('loading');
  const [config, setConfig] = useState<MidtransConfig | null>(null);
  const [orderId, setOrderId] = useState<string>('');
  const [snapToken, setSnapToken] = useState<string | null>(null);
  const [snapReady, setSnapReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPolling, setIsPolling] = useState(false);

  const matrix = useMemo(() => generateQrisMatrix(20261210), []);

  // Initialize Midtrans config and create server-authoritative transaction
  useEffect(() => {
    let active = true;

    async function initPayment() {
      try {
        const cfgRes = await fetch('/api/midtrans/config');
        const cfgData = (await cfgRes.json()) as MidtransConfig;
        if (!active) return;
        setConfig(cfgData);

        const txRes = await fetch('/api/midtrans/create-transaction', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        const txData = (await txRes.json()) as {
          mode?: 'midtrans' | 'preview';
          orderId?: string;
          token?: string;
          error?: string;
        };
        if (!active) return;

        if (!txRes.ok || !txData.orderId) {
          setErrorMsg(txData.error || 'Gagal menyiapkan sesi pembayaran.');
          setStatus('waiting');
          return;
        }

        setOrderId(txData.orderId);
        if (txData.token) {
          setSnapToken(txData.token);
        }
        setStatus('waiting');
      } catch {
        if (!active) return;
        setErrorMsg('Tidak dapat menghubungi server pembayaran. Mode pratinjau aktif.');
        setConfig({
          configured: false,
          clientKey: '',
          isProduction: false,
          snapJsUrl: '',
          sessionPrice: 25000,
        });
        setOrderId(`PETAL-PREVIEW-${Math.floor(100000 + Math.random() * 900000)}`);
        setStatus('waiting');
      }
    }

    initPayment();
    return () => {
      active = false;
    };
  }, []);

  // Dynamically load Midtrans Snap.js when configured
  useEffect(() => {
    if (!config?.configured || !config.clientKey || !config.snapJsUrl) return;

    if (window.snap) {
      setSnapReady(true);
      return;
    }

    const existing = document.getElementById('midtrans-snap-script') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => setSnapReady(true));
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.src = config.snapJsUrl;
    script.setAttribute('data-client-key', config.clientKey);
    script.async = true;
    script.onload = () => setSnapReady(true);
    script.onerror = () => {
      setErrorMsg('Gagal memuat widget pembayaran Midtrans Snap.');
    };
    document.body.appendChild(script);
  }, [config]);

  // Countdown timer
  useEffect(() => {
    if (status !== 'waiting') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  const markPaidAndProceed = useCallback(() => {
    setStatus('paid');
    setIsPolling(false);
    setTimeout(() => {
      onPaymentConfirmed();
    }, 650);
  }, [onPaymentConfirmed]);

  const checkTransactionStatus = useCallback(async () => {
    if (!orderId || status === 'paid') return false;
    try {
      const res = await fetch(`/api/midtrans/status/${encodeURIComponent(orderId)}`);
      if (!res.ok) return false;
      const data = (await res.json()) as { paid?: boolean; status?: string };
      if (data.paid) {
        markPaidAndProceed();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [markPaidAndProceed, orderId, status]);

  // Poll Midtrans status every 3 seconds when Snap is active or user initiated payment
  useEffect(() => {
    if (!config?.configured || !orderId || status === 'paid' || !isPolling) return;
    const interval = setInterval(() => {
      void checkTransactionStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [checkTransactionStatus, config?.configured, isPolling, orderId, status]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleOpenMidtransSnap = () => {
    if (!snapToken || !window.snap) {
      setErrorMsg('Widget Midtrans Snap belum siap, coba beberapa detik lagi.');
      return;
    }
    setErrorMsg('');
    setIsPolling(true);

    window.snap.pay(snapToken, {
      onSuccess: () => {
        markPaidAndProceed();
      },
      onPending: () => {
        setIsPolling(true);
      },
      onError: () => {
        setErrorMsg('Pembayaran gagal atau dibatalkan. Silakan coba lagi.');
      },
      onClose: () => {
        void checkTransactionStatus();
      },
    });
  };

  const handleManualCheck = async () => {
    if (status === 'paid') return;
    setStatus('verifying');
    const paid = await checkTransactionStatus();
    if (!paid) {
      setStatus('waiting');
      setErrorMsg('Pembayaran belum tercatat selesai. Pastikan QRIS telah dibayar.');
    }
  };

  const handlePreviewConfirm = () => {
    if (status !== 'waiting') return;
    setStatus('verifying');
    setTimeout(() => {
      markPaidAndProceed();
    }, 750);
  };

  const displayPrice = formatIdr(config?.sessionPrice ?? 25000);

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
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {orderId || 'Menyiapkan Order...'}
        </span>
      </div>

      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        {/* Left Summary Column */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#DCE3F5] bg-white p-7 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">
              {config?.configured
                ? `Midtrans ${config.isProduction ? 'Live' : 'Sandbox'} · QRIS & E-Wallet`
                : 'Pembayaran QRIS Instan (Mode Pratinjau)'}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1226]">
              Selesaikan pembayaran untuk memulai
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Bayar aman melalui gerbang pembayaran Midtrans mendukung QRIS, GoPay, ShopeePay, OVO, Dana, dan mobile banking pilihan Anda.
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
                  {displayPrice}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {config && !config.configured && (
              <div className="rounded-xl border border-[#DCE3F5] bg-[#F8FAFF] p-3.5 text-xs leading-relaxed text-slate-600">
                <strong className="text-[#0B1226]">Kunci Midtrans belum diisi:</strong> Tambahkan{' '}
                <code className="font-mono text-[#19329E]">MIDTRANS_SERVER_KEY</code> dan{' '}
                <code className="font-mono text-[#19329E]">MIDTRANS_CLIENT_KEY</code> di pengaturan Secrets untuk mengaktifkan QRIS Midtrans asli.
              </div>
            )}

            <div className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFF] p-3.5 text-xs text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <span>
                Setelah pembayaran berhasil dikonfirmasi, Anda akan langsung diarahkan ke halaman pemilihan layout frame.
              </span>
            </div>
          </div>
        </div>

        {/* Right QRIS / Midtrans Terminal Card */}
        <div className="flex flex-col items-center justify-between rounded-2xl border-2 border-[#0B1226] bg-[#19329E] p-8 text-white shadow-[7px_7px_0px_#0B1226] lg:col-span-7">
          <div className="w-full max-w-[336px] rounded-2xl border-2 border-[#0B1226] bg-white p-6 text-center text-[#0B1226] shadow-[5px_5px_0px_#0B1226]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <img
                src="/assets/aistudio/logo_c0b82fb7.png"
                alt="Petal Photo"
                className="h-7 w-auto object-contain"
              />
              <span className="font-mono text-[10px] font-semibold text-slate-500">
                {config?.configured ? 'MIDTRANS QRIS' : 'QRIS · PREVIEW'}
              </span>
            </div>

            <p className="mt-3 text-xs font-semibold text-slate-700">PETAL PHOTO STUDIO</p>

            {/* Crisp SVG QR Code / Midtrans Status Box */}
            <div className="relative mx-auto my-4 flex h-[210px] w-[210px] items-center justify-center rounded-xl border border-slate-200 bg-white p-3">
              {status === 'loading' ? (
                <div className="flex flex-col items-center gap-2 text-slate-500">
                  <Loader2 className="h-8 w-8 animate-spin text-[#19329E]" />
                  <span className="text-xs font-medium">Menyiapkan transaksi...</span>
                </div>
              ) : status === 'paid' ? (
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
              {displayPrice}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {config?.configured
                ? 'Klik tombol di bawah untuk membuka QRIS Midtrans resmi'
                : 'Mendukung semua E-Wallet & Mobile Banking'}
            </p>
          </div>

          <div className="mt-6 flex w-full max-w-[336px] flex-col gap-2.5">
            {errorMsg && (
              <p className="rounded-lg bg-rose-500/20 px-3 py-2 text-center text-xs font-medium text-rose-100">
                {errorMsg}
              </p>
            )}

            {config?.configured ? (
              <>
                <button
                  type="button"
                  onClick={handleOpenMidtransSnap}
                  disabled={status !== 'waiting' || !snapReady || !snapToken}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1638A6] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-blue-50 disabled:opacity-75 whitespace-nowrap"
                >
                  {status === 'paid' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Berhasil! Membuka Pilihan Layout...
                    </>
                  ) : !snapReady ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memuat Midtrans Snap...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Bayar via Midtrans (QRIS / E-Wallet)
                    </>
                  )}
                </button>

                {status !== 'paid' && (
                  <button
                    type="button"
                    onClick={handleManualCheck}
                    disabled={status === 'verifying' || !orderId}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60 whitespace-nowrap"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${status === 'verifying' ? 'animate-spin' : ''}`} />
                    {status === 'verifying' ? 'Memeriksa Status...' : 'Cek Status Pembayaran'}
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={handlePreviewConfirm}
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
                    Simulasikan Pembayaran Berhasil
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
