'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { GIFTS, WISH_CATEGORIES, WISH_COLORS, sanitizeHex } from '@/lib/constants';

function ModalBackdrop({ onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </div>
  );
}

export function AddWishModal({ onClose, onSubmit }) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Doa');
  const [color, setColor] = useState('#d4a34b');
  const [shape, setShape] = useState('sphere');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;
    onSubmit({
      author: author.trim(),
      message: message.trim(),
      category,
      color,
      shape,
    });
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="glass-panel animate-pop rounded-3xl w-full max-w-md overflow-hidden">
        <div className="px-6 pt-5 pb-3 border-b border-champagne-300/15 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-xl text-champagne-200">Gantungkan Ornamen Doa</h3>
            <p className="text-xs text-ivory/65">Pesanmu langsung muncul di pohon 3D</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="wish-author" className="text-xs text-ivory/80 block mb-1 font-medium">
              Nama / Pengirim
            </label>
            <input
              id="wish-author"
              type="text"
              required
              maxLength={30}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Contoh: Ayah & Ibu, Adik Dina"
              className="w-full rounded-xl bg-black/35 border border-white/15 focus:border-champagne-300 outline-none px-3.5 py-2.5 text-sm text-ivory"
            />
          </div>

          <div>
            <span className="text-xs text-ivory/80 block mb-1.5 font-medium">Kategori</span>
            <div className="flex flex-wrap gap-1.5">
              {WISH_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition ${
                    category === cat
                      ? 'border-champagne-300 bg-champagne-300/20 text-champagne-100'
                      : 'border-white/15 bg-white/5 text-ivory/75'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="wish-message" className="text-xs text-ivory/80 block mb-1 font-medium">
              Doa / Harapan Natal
            </label>
            <textarea
              id="wish-message"
              rows={3}
              required
              maxLength={220}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan doa hangat atau harapan terbaik untuk keluarga..."
              className="w-full rounded-xl bg-black/35 border border-white/15 focus:border-champagne-300 outline-none px-3.5 py-2.5 text-sm text-ivory resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-xs text-ivory/80 block mb-1.5 font-medium">Warna</span>
              <div className="flex items-center gap-2 pt-0.5">
                {WISH_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    title={c.label}
                    className={`w-7 h-7 rounded-full transition ${
                      color === c.hex
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-pine-950'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="wish-shape" className="text-xs text-ivory/80 block mb-1.5 font-medium">
                Bentuk
              </label>
              <select
                id="wish-shape"
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                className="w-full rounded-xl bg-pine-900 border border-white/15 focus:border-champagne-300 outline-none px-3 py-2 text-xs text-ivory"
              >
                <option value="sphere">Bola Kristal</option>
                <option value="diamond">Berlian Cahaya</option>
                <option value="star">Lampion Bintang</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost flex-1 rounded-xl py-2.5 text-xs font-medium"
            >
              Batal
            </button>
            <button type="submit" className="btn-gold flex-[2] rounded-xl py-2.5 text-xs font-semibold">
              Pasang di Pohon ✨
            </button>
          </div>
        </form>
      </div>
    </ModalBackdrop>
  );
}

export function ReadWishModal({ wish, onClose, onDelete, onCopy }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return undefined;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  const safeCol = sanitizeHex(wish.color);

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="glass-panel animate-pop rounded-3xl w-full max-w-sm text-center p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/75"
        >
          <X className="w-4 h-4" />
        </button>
        <div
          className="w-16 h-16 mx-auto mb-3 rounded-full border border-white/30 shadow-xl flex items-center justify-center text-2xl text-white"
          style={{ background: `radial-gradient(circle at 30% 30%, #ffffff99, ${safeCol})` }}
        >
          {wish.shape === 'star' ? '★' : wish.shape === 'diamond' ? '◆' : '●'}
        </div>
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-champagne-300/20 text-champagne-200 text-[10px] font-semibold uppercase tracking-wider">
          {wish.category || 'Doa'}
        </span>
        <h3 className="font-serif text-2xl text-ivory mt-1.5 mb-3">{wish.author}</h3>
        <p className="font-serif italic text-[15px] leading-relaxed text-ivory/90 bg-black/25 rounded-2xl p-4 border border-champagne-300/15">
          &ldquo;{wish.message}&rdquo;
        </p>
        <p className="text-[11px] text-ivory/50 mt-2.5">{wish.date || '25 Des 2026'}</p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (!armed) setArmed(true);
              else onDelete(wish.id);
            }}
            className="btn-ghost rounded-xl px-3 py-2 text-xs text-rose-300 border-rose-400/25 hover:bg-rose-500/15"
          >
            {armed ? 'Yakin?' : 'Hapus'}
          </button>
          <button
            type="button"
            onClick={() =>
              onCopy(`Doa Natal dari ${wish.author}: "${wish.message}"`, 'Doa berhasil disalin!')
            }
            className="btn-ghost flex-1 rounded-xl py-2 text-xs font-medium"
          >
            Salin
          </button>
          <button type="button" onClick={onClose} className="btn-gold flex-1 rounded-xl py-2 text-xs font-semibold">
            Amin 🙏
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}

export function ReadGiftModal({ gift, onClose }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="glass-panel animate-pop rounded-3xl w-full max-w-sm text-center p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/75"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="text-5xl mb-3">{gift.icon}</div>
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-cranberry-500/25 border border-cranberry-500/40 text-rose-200 text-[10px] font-semibold uppercase tracking-wider mb-2">
          Voucher Momen Keluarga
        </span>
        <h3 className="font-serif text-xl text-champagne-200 mb-2">{gift.title}</h3>
        <p className="text-xs sm:text-sm text-ivory/85 leading-relaxed mb-4">{gift.desc}</p>
        <div className="p-3 rounded-xl bg-black/30 border border-dashed border-champagne-300/40 text-[11px] text-champagne-200">
          Kode Kenangan: <strong className="tracking-widest font-mono">{gift.code}</strong>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="btn-gold w-full rounded-xl py-2.5 text-xs font-semibold mt-5"
        >
          Simpan &amp; Tutup
        </button>
      </div>
    </ModalBackdrop>
  );
}

export function GiftsListModal({ onClose, onSelect }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="glass-panel animate-pop rounded-3xl w-full max-w-md max-h-[82vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-champagne-300/15 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif text-xl text-champagne-200">5 Kotak Kado Natal</h3>
            <p className="text-xs text-ivory/65">Pilih untuk membuka voucher momen keluarga</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 custom-scroll grid grid-cols-1 gap-2.5">
          {GIFTS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelect(g.id)}
              className="btn-ghost rounded-2xl p-3.5 text-left flex items-center gap-3 w-full"
            >
              <span className="text-2xl shrink-0">{g.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-champagne-200">{g.title}</div>
                <div className="text-[11px] text-ivory/70 line-clamp-1 mt-0.5">{g.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </ModalBackdrop>
  );
}

export function LetterModal({ recipient, sender, letter, onClose, onAddWish }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="glass-panel animate-pop rounded-3xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden relative">
        <div className="px-6 pt-6 pb-4 bg-linear-to-b from-champagne-300/15 to-transparent border-b border-champagne-300/15 text-center relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/80"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="text-[11px] uppercase tracking-[0.2em] text-champagne-300 font-semibold">
            25 Desember 2026
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-ivory mt-1">Selamat Hari Natal</h2>
          <p className="font-serif italic text-sm text-champagne-200 mt-1">Untuk {recipient}</p>
        </div>
        <div className="p-6 custom-scroll space-y-4">
          <p className="text-sm sm:text-[15px] leading-[1.8] text-ivory/90 whitespace-pre-line">
            {letter}
          </p>
          <div className="p-4 rounded-2xl bg-black/25 border border-champagne-300/20 text-center">
            <p className="font-serif italic text-sm text-champagne-200 leading-relaxed">
              &ldquo;Damai sejahtera, kasih, dan terang pengharapan kiranya senantiasa memenuhi rumah
              kalian hari ini dan sepanjang tahun mendatang.&rdquo;
            </p>
          </div>
          <div className="text-right pt-1">
            <p className="text-xs text-ivory/60">Dengan penuh kasih &amp; doa,</p>
            <p className="font-serif text-lg text-champagne-300 mt-0.5">{sender}</p>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-white/10 bg-black/20 flex gap-2">
          <button
            type="button"
            onClick={onAddWish}
            className="btn-ghost flex-1 rounded-xl py-2.5 text-xs font-medium"
          >
            Tulis Doa
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-gold flex-1 rounded-xl py-2.5 text-xs font-semibold"
          >
            Lihat Pohon
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}

export function StarModal({ onClose }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="glass-panel animate-pop rounded-3xl w-full max-w-md text-center p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/80"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-linear-to-br from-champagne-200 to-champagne-500 flex items-center justify-center shadow-2xl">
          <svg className="w-9 h-9 text-pine-950" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 1.5l2.35 7.15L21.5 11l-7.15 2.35L12 20.5l-2.35-7.15L2.5 11l7.15-2.35L12 1.5z" />
          </svg>
        </div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-champagne-300 font-semibold">
          Bintang Pengharapan
        </span>
        <h3 className="font-serif text-2xl text-ivory mt-1 mb-3">Terang yang Menuntun Pulang</h3>
        <p className="font-serif italic text-sm sm:text-base text-ivory/90 leading-relaxed mb-4">
          Kiranya rumah ini selalu dipenuhi kesehatan, tawa yang hangat, pengampunan yang tulus, dan
          damai sejahtera di setiap musim kehidupan.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="btn-gold w-full rounded-xl py-2.5 text-xs font-semibold"
        >
          Amin, Tuhan Memberkati
        </button>
      </div>
    </ModalBackdrop>
  );
}
