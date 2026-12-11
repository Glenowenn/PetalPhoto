import React, { useEffect, useState } from 'react';
import { Download, Expand, Trash2, X } from 'lucide-react';
import { FILTER_OPTIONS, FRAME_OPTIONS, LAYOUT_OPTIONS } from '../constants/presets';
import { SavedStrip } from '../types/photobooth';

interface SessionGalleryProps {
  items: SavedStrip[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const SessionGallery: React.FC<SessionGalleryProps> = ({
  items,
  onDelete,
  onClearAll,
}) => {
  const [selectedItem, setSelectedItem] = useState<SavedStrip | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    if (selectedItem) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  const handleDownload = (item: SavedStrip) => {
    const link = document.createElement('a');
    link.href = item.dataUrl;
    link.download = `petalphoto-${item.id.slice(0, 8)}.png`;
    link.click();
  };

  return (
    <section id="gallery" className="border-t border-[#DCE3F5] py-20">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">Arsip Perangkat Lokal</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#0B1226]">
              Galeri Sesi Anda
            </h2>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Semua ({items.length})
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#BFDBFE] bg-white/80 px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-[#0B1226]">
              Belum ada strip foto tersimpan
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Ambil foto di studio petalphoto di atas, lalu tekan tombol Simpan ke Galeri agar hasil cetak tersimpan otomatis di browser Anda.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => {
              const layoutLabel =
                LAYOUT_OPTIONS.find((l) => l.id === item.layoutId)?.label ?? 'Strip';
              const filterLabel =
                FILTER_OPTIONS.find((f) => f.id === item.filterId)?.label ?? 'Asli';
              const frameLabel =
                FRAME_OPTIONS.find((f) => f.id === item.frameId)?.label ?? 'Biru Royal';
              const dateLabel = new Date(item.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between rounded-xl border border-[#DCE3F5] bg-white p-4 transition-shadow duration-200 hover:shadow-lg hover:shadow-blue-900/5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="relative mb-4 flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-[#EEF2FF] p-3 text-left focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
                  >
                    <img
                      src={item.dataUrl}
                      alt={item.caption || 'Hasil cetak petalphoto'}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full rounded object-contain shadow-sm transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-[#0B1226]/80 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                      <Expand className="h-3 w-3" />
                      Perbesar
                    </span>
                  </button>

                  <div>
                    <h3 className="font-serif text-base font-medium italic text-[#0B1226] truncate">
                      {item.caption || 'petalphoto studio'}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{layoutLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{filterLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{frameLabel}</span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                      {dateLabel}
                    </p>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleDownload(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Unduh PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        aria-label="Hapus strip foto"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Penuh Strip Foto"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col items-center gap-4 rounded-2xl border border-blue-900/40 bg-[#0B1226] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-4 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-serif text-lg italic text-white">
                  {selectedItem.caption || 'petalphoto studio'}
                </h3>
                <p className="font-mono text-xs text-blue-200/75 tabular-nums">
                  {new Date(selectedItem.createdAt).toLocaleString('id-ID')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Tutup pratinjau"
                className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto py-2">
              <img
                src={selectedItem.dataUrl}
                alt={selectedItem.caption || 'Pratinjau strip foto'}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto rounded shadow-xl"
              />
            </div>

            <div className="flex w-full items-center justify-end gap-3 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  onDelete(selectedItem.id);
                  setSelectedItem(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-rose-950/60 hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selectedItem)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh Resolusi Tinggi
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
