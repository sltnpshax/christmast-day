'use client';

import { useState, useSyncExternalStore } from 'react';
import { AUTH_CHANGE_EVENT, getToken, verifyFamilyPin } from '../lib/api';

const emptySubscribe = () => () => {};

function subscribeAuth(callback) {
  window.addEventListener('storage', callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

export default function PinGate({ children }) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const token = useSyncExternalStore(subscribeAuth, getToken, () => null);

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyFamilyPin(pin.trim());
      setPin('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!isClient) return null;
  if (token) return children;

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0b1320] px-4 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md space-y-4"
      >
        <div className="text-center space-y-1">
          <h1 className="text-xl font-semibold">Pohon Harapan &amp; Kasih</h1>
          <p className="text-sm text-white/70">
            Masukkan PIN keluarga untuk membuka kado Natal.
          </p>
        </div>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Kode PIN keluarga"
          className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-center tracking-widest outline-none focus:border-amber-400"
          required
        />
        {error && (
          <p className="text-center text-xs text-rose-300">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-amber-400 py-3 font-medium text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
        >
          {loading ? 'Memeriksa...' : 'Buka Pohon Natal'}
        </button>
      </form>
    </main>
  );
}