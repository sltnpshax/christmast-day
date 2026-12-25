'use client';

import { Menu, Minus, Plus } from 'lucide-react';

export default function BottomBar({
  onOpenDrawer,
  onAddWish,
  onOpenGifts,
  onOpenLetter,
  onOpenStar,
  onZoomIn,
  onZoomOut,
  moodDot,
  moodName,
  wishCount,
}) {
  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[96vw]">
        <div className="glass-pill rounded-full px-2 py-1.5 flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 min-h-10"
          >
            <Menu className="w-4 h-4 text-champagne-300" />
            <span className="hidden sm:inline">Studio</span>
          </button>

          <button
            type="button"
            onClick={onAddWish}
            className="btn-gold px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 min-h-10 whitespace-nowrap"
          >
            <span>✨</span>
            <span>Hias Doa</span>
          </button>

          <button
            type="button"
            onClick={onOpenGifts}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1 min-h-10 whitespace-nowrap"
          >
            <span>🎁</span>
            <span className="hidden sm:inline">Kado</span>
          </button>

          <button
            type="button"
            onClick={onOpenLetter}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1 min-h-10 whitespace-nowrap"
          >
            <span>💌</span>
            <span className="hidden sm:inline">Surat</span>
          </button>

          <button
            type="button"
            onClick={onOpenStar}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1 min-h-10 whitespace-nowrap"
          >
            <span>⭐</span>
            <span className="hidden sm:inline">Bintang</span>
          </button>

          <div className="hidden sm:flex items-center border-l border-white/15 pl-1.5 ml-0.5 gap-1">
            <button
              type="button"
              onClick={onZoomIn}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-ivory/85"
              title="Perdekat"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onZoomOut}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-ivory/85"
              title="Perjauh"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex fixed bottom-5 right-5 z-20 items-center gap-2.5 text-[11px] text-ivory/70 glass-pill rounded-full px-3.5 py-2">
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${moodDot}`} />
          {moodName}
        </span>
        <span className="opacity-30">•</span>
        <span>{wishCount} doa</span>
      </div>
    </>
  );
}
