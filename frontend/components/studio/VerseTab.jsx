'use client';

export default function VerseTab({ reflection, onShuffle, onCopy }) {
  return (
    <div className="space-y-3.5">
      <div className="p-4 rounded-2xl bg-linear-to-b from-champagne-300/15 to-pine-900/60 border border-champagne-300/30 text-center">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-champagne-300/20 text-champagne-200 text-[10px] font-semibold uppercase tracking-wider mb-2.5">
          Refleksi Natal
        </span>
        <blockquote className="font-serif italic text-[15px] leading-relaxed text-ivory mb-2.5">
          {reflection.text}
        </blockquote>
        <p className="text-xs font-semibold text-champagne-300">— {reflection.ref}</p>
        <div className="mt-3 pt-3 border-t border-white/10 text-left">
          <p className="text-[10px] uppercase tracking-wider text-champagne-200/70 mb-1">
            Renungan Keluarga
          </p>
          <p className="text-[11px] text-ivory/80 leading-relaxed">{reflection.note}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onShuffle}
          className="btn-gold rounded-xl py-2.5 text-xs font-semibold"
        >
          🎲 Ambil Lain
        </button>
        <button
          type="button"
          onClick={() =>
            onCopy(
              `${reflection.text} — ${reflection.ref}\n${reflection.note}`,
              'Refleksi berhasil disalin!'
            )
          }
          className="btn-ghost rounded-xl py-2.5 text-xs font-medium"
        >
          📋 Salin
        </button>
      </div>
    </div>
  );
}
