'use client';

export default function FallbackTree2D({ onPickStar, onOpenGiftsList }) {
  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center p-4 pb-24">
      <p className="text-[11px] uppercase tracking-widest text-champagne-200/80 mb-2">
        Mode 2D Ringan Aktif
      </p>
      <svg viewBox="0 0 360 430" className="w-full max-w-80 h-auto drop-shadow-2xl">
        <defs>
          <radialGradient id="sg-star" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8d6" />
            <stop offset="60%" stopColor="#f5d08a" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#f5d08a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="48" r="36" fill="url(#sg-star)" />
        <polygon
          points="180,18 189,40 212,42 194,56 200,78 180,66 160,78 166,56 148,42 171,40"
          fill="#f8dca0"
          stroke="#fff3c4"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onPickStar?.()}
        />
        <ellipse cx="180" cy="368" rx="115" ry="18" fill="#6b1d28" opacity="0.85" />
        <rect x="160" y="325" width="40" height="44" rx="4" fill="#523322" />
        <polygon points="180,65 118,155 242,155" fill="#1c6e4e" />
        <polygon points="180,115 96,225 264,225" fill="#175d42" />
        <polygon points="180,175 74,295 286,295" fill="#124e37" />
        <polygon points="180,225 56,342 304,342" fill="#0e422e" />
        <circle cx="160" cy="138" r="4" fill="#fae6ba" className="svg-twinkle" />
        <circle cx="204" cy="145" r="4" fill="#ffcf75" className="svg-twinkle" />
        <circle cx="135" cy="205" r="4.5" fill="#fae6ba" className="svg-twinkle" />
        <circle cx="220" cy="210" r="4" fill="#fb7185" className="svg-twinkle" />
        <circle cx="115" cy="272" r="4.5" fill="#7dd3fc" className="svg-twinkle" />
        <g className="cursor-pointer" onClick={() => onOpenGiftsList?.()}>
          <rect x="92" y="336" width="44" height="36" rx="4" fill="#b83a42" />
          <rect x="110" y="336" width="8" height="36" fill="#f5d08a" />
          <rect x="220" y="340" width="42" height="32" rx="4" fill="#1e4f8a" />
          <rect x="237" y="340" width="8" height="32" fill="#fae6ba" />
        </g>
      </svg>
    </div>
  );
}
