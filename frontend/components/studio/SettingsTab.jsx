'use client';

import { useEffect, useState } from 'react';

export default function SettingsTab({ state, onSavePersonalization, onPreviewLetter, onCopy }) {
  const [draftRecipient, setDraftRecipient] = useState(state.recipient);
  const [draftSender, setDraftSender] = useState(state.sender);
  const [draftLetter, setDraftLetter] = useState(state.letter);

  useEffect(() => {
    setDraftRecipient(state.recipient);
    setDraftSender(state.sender);
    setDraftLetter(state.letter);
  }, [state.recipient, state.sender, state.letter]);

  return (
    <div className="space-y-3">
      <p className="text-[11px] text-ivory/75 bg-champagne-300/10 border border-champagne-300/20 rounded-xl p-2.5 leading-relaxed">
        Perubahan nama &amp; isi surat akan disimpan ke backend dan langsung diperbarui di
        semua HP yang terhubung.
      </p>
      <div>
        <label htmlFor="input-recipient" className="text-[11px] text-ivory/75 block mb-1">
          Nama Teman / Keluarga
        </label>
        <input
          id="input-recipient"
          type="text"
          maxLength={40}
          value={draftRecipient}
          onChange={(e) => setDraftRecipient(e.target.value)}
          className="w-full rounded-xl bg-black/35 border border-white/15 focus:border-champagne-300 outline-none px-3 py-2 text-xs text-ivory"
        />
      </div>
      <div>
        <label htmlFor="input-sender" className="text-[11px] text-ivory/75 block mb-1">
          Namamu (Pengirim)
        </label>
        <input
          id="input-sender"
          type="text"
          maxLength={32}
          value={draftSender}
          onChange={(e) => setDraftSender(e.target.value)}
          className="w-full rounded-xl bg-black/35 border border-white/15 focus:border-champagne-300 outline-none px-3 py-2 text-xs text-ivory"
        />
      </div>
      <div>
        <label htmlFor="input-letter" className="text-[11px] text-ivory/75 block mb-1">
          Isi Surat Natal
        </label>
        <textarea
          id="input-letter"
          rows={4}
          maxLength={500}
          value={draftLetter}
          onChange={(e) => setDraftLetter(e.target.value)}
          className="w-full rounded-xl bg-black/35 border border-white/15 focus:border-champagne-300 outline-none px-3 py-2 text-xs text-ivory resize-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() =>
            onSavePersonalization({
              recipient: draftRecipient.trim(),
              sender: draftSender.trim(),
              letter: draftLetter.trim(),
            })
          }
          className="btn-gold rounded-xl py-2.5 text-xs font-semibold"
        >
          Simpan
        </button>
        <button
          type="button"
          onClick={onPreviewLetter}
          className="btn-ghost rounded-xl py-2.5 text-xs font-medium"
        >
          Buka Surat
        </button>
      </div>
      <button
        type="button"
        onClick={() =>
          onCopy(
            `Selamat Hari Natal untuk ${state.recipient}! 🎄✨\n${state.letter}\n\n— ${state.sender}`,
            'Ucapan Natal siap dikirim!'
          )
        }
        className="w-full btn-ghost rounded-xl py-2.5 text-xs font-medium"
      >
        📤 Salin Pesan Ucapan
      </button>
    </div>
  );
}
