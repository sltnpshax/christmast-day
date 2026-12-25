'use client';

import { GIFTS, MOODS, TREE_STYLES } from '@/lib/constants';

export default function TreeTab({
  state,
  autoRotate,
  snowOn,
  lightIntensity,
  onToggleRotate,
  onToggleSnow,
  onChangeLightIntensity,
  onSelectMood,
  onSelectTreeStyle,
  onOpenAddWish,
  onOpenGift,
}) {
  return (
    <div className="space-y-4">
      <div>
        <span className="text-[11px] uppercase tracking-wider text-champagne-300/85 font-semibold block mb-2">
          Suasana Pencahayaan
        </span>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(MOODS).map(([key, m]) => {
            const active = state.mood === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectMood(key)}
                className={`p-2.5 rounded-2xl border text-left transition ${
                  active
                    ? 'border-champagne-300/60 bg-champagne-300/15'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${m.dot}`} />
                  <span className="text-xs font-semibold text-ivory">{m.name}</span>
                </div>
                <p className="text-[10px] text-ivory/60">{m.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="text-[11px] uppercase tracking-wider text-champagne-300/85 font-semibold block mb-2">
          Nuansa Cemara
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(TREE_STYLES).map(([key, s]) => {
            const active = state.treeStyle === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectTreeStyle(key)}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-medium border transition ${
                  active
                    ? 'border-champagne-300/50 bg-champagne-300/15 text-champagne-200'
                    : 'border-white/10 bg-white/5 text-ivory/80 hover:bg-white/10'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 p-3 rounded-2xl bg-black/25 border border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-xs text-ivory/85">Putar Otomatis</span>
          <button
            type="button"
            onClick={onToggleRotate}
            className={`w-11 h-6 rounded-full p-0.5 transition flex items-center ${
              autoRotate ? 'bg-champagne-400 justify-end' : 'bg-white/20 justify-start'
            }`}
            aria-label="Toggle putar otomatis"
          >
            <span className="w-5 h-5 rounded-full bg-pine-950 block" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-ivory/85">Hujan Salju</span>
          <button
            type="button"
            onClick={onToggleSnow}
            className={`w-11 h-6 rounded-full p-0.5 transition flex items-center ${
              snowOn ? 'bg-champagne-400 justify-end' : 'bg-white/20 justify-start'
            }`}
            aria-label="Toggle salju"
          >
            <span className="w-5 h-5 rounded-full bg-pine-950 block" />
          </button>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-ivory/85">Kilau Lampu Peri</span>
            <span className="text-champagne-300 font-semibold">{lightIntensity}%</span>
          </div>
          <input
            type="range"
            min={25}
            max={140}
            value={lightIntensity}
            onChange={(e) => onChangeLightIntensity(Number(e.target.value))}
            className="w-full accent-champagne-300 cursor-pointer h-1.5 rounded-lg bg-white/15"
          />
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-linear-to-br from-champagne-300/15 to-cranberry-500/15 border border-champagne-300/30">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="text-xs font-semibold text-champagne-200">Hias Bersama Keluarga</h3>
            <p className="text-[11px] text-ivory/75 mt-0.5 leading-relaxed">
              Ornamen doa tersinkronisasi real-time ke semua HP yang sedang membuka pohon ini.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-champagne-300/20 text-champagne-200 text-[10px] font-bold shrink-0">
            {state.wishes.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenAddWish}
          className="btn-gold w-full rounded-xl py-2.5 text-xs font-semibold"
        >
          + Tambah Ornamen Doa
        </button>
      </div>

      <div>
        <span className="text-[11px] uppercase tracking-wider text-champagne-300/85 font-semibold block mb-2">
          5 Kado Momen Keluarga
        </span>
        <div className="grid grid-cols-5 gap-1.5">
          {GIFTS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onOpenGift(g.id)}
              title={g.title}
              className="btn-ghost rounded-xl py-2 text-lg flex items-center justify-center"
            >
              {g.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
