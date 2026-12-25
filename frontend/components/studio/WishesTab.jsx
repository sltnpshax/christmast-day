'use client';

import { sanitizeHex } from '@/lib/constants';

export default function WishesTab({ state, onOpenAddWish, onOpenWish }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-ivory/70">Klik kartu untuk menyorot ornamennya.</p>
        <button
          type="button"
          onClick={onOpenAddWish}
          className="text-[11px] font-semibold text-champagne-300 hover:underline shrink-0"
        >
          + Tulis
        </button>
      </div>
      <div className="space-y-2">
        {state.wishes.map((w) => {
          const safeCol = sanitizeHex(w.color);
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => onOpenWish(w.id)}
              className="w-full text-left p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex gap-3 items-start"
            >
              <span
                className="w-8 h-8 rounded-full shrink-0 border border-white/30 flex items-center justify-center text-xs text-white"
                style={{ background: safeCol }}
              >
                {w.shape === 'star' ? '★' : w.shape === 'diamond' ? '◆' : '●'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-champagne-200 truncate">
                    {w.author}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-ivory/75 shrink-0">
                    {w.category || 'Doa'}
                  </span>
                </div>
                <p className="text-[11px] text-ivory/80 line-clamp-2 mt-1">{w.message}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
