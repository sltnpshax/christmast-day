'use client';

import { RotateCcw, Volume2, VolumeX, Wifi, WifiOff, X } from 'lucide-react';

export default function AppHeader({
  recipient,
  connected,
  liteMode,
  onToggleLite,
  audioOn,
  onToggleAudio,
  onResetCamera,
  showHint,
  onDismissHint,
}) {
  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-5 py-3 pointer-events-none">
        <div className="pointer-events-auto glass-pill rounded-full pl-2 pr-3.5 py-1.5 flex items-center gap-2.5 max-w-[60vw] sm:max-w-none">
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-champagne-200 to-champagne-500 flex items-center justify-center shrink-0 shadow">
            <svg className="w-4 h-4 text-pine-950" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1.5l2.35 7.15L21.5 11l-7.15 2.35L12 20.5l-2.35-7.15L2.5 11l7.15-2.35L12 1.5z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-serif text-sm sm:text-[15px] font-semibold text-champagne-200 truncate leading-tight">
              Pohon Harapan &amp; Kasih
            </div>
            <div className="text-[11px] text-ivory/75 truncate leading-tight">
              Untuk {recipient}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <span
            title={
              connected
                ? 'Terhubung real-time ke server backend'
                : 'Mode lokal (backend belum aktif)'
            }
            className="glass-pill rounded-full px-2.5 py-2 text-[11px] font-medium flex items-center gap-1.5 min-h-9.5"
          >
            {connected ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span className="hidden sm:inline text-ivory/85">{connected ? 'Live' : 'Lokal'}</span>
          </span>

          <button
            type="button"
            onClick={onToggleLite}
            className="btn-ghost rounded-full px-2.5 sm:px-3 py-2 text-[11px] font-medium flex items-center gap-1.5 min-h-9.5"
          >
            <span
              className={`w-2 h-2 rounded-full ${liteMode ? 'bg-amber-300' : 'bg-emerald-400'}`}
            />
            <span className="hidden sm:inline">{liteMode ? 'Hemat ON' : 'Ringan'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            className="glass-pill hover:bg-pine-800/90 rounded-full w-9 h-9 sm:w-auto sm:px-3 flex items-center justify-center gap-1.5 text-xs font-medium transition"
            title="Putar Musik Kotak Natal"
          >
            {audioOn ? (
              <Volume2 className="w-4 h-4 text-champagne-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-ivory/80" />
            )}
            <span className="hidden md:inline text-ivory/90">
              {audioOn ? 'Musik ON' : 'Musik'}
            </span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            className="glass-pill hover:bg-pine-800/90 rounded-full w-9 h-9 flex items-center justify-center text-ivory/85 transition"
            title="Reset Sudut Kamera 3D"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {showHint && (
        <div className="fixed top-17 left-1/2 -translate-x-1/2 z-20">
          <div className="glass-pill rounded-full px-3.5 py-1.5 flex items-center gap-2 text-[11px] sm:text-xs text-ivory/90 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-champagne-300 animate-pulse" />
            <span>
              Geser putar • Klik <b>bintang</b>, <b>ornamen</b>, atau <b>kado</b>
            </span>
            <button
              type="button"
              onClick={onDismissHint}
              className="ml-1 text-ivory/50 hover:text-ivory p-0.5"
              aria-label="Tutup petunjuk"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
