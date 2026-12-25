'use client';

import { apiFetch } from '@/lib/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Menu,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { DEFAULT_STATE, GIFTS, MOODS, STORAGE_KEY } from '@/lib/constants';
import { useAudio } from '@/hooks/useAudio';
import StudioDrawer from './StudioDrawer';
import {
  AddWishModal,
  GiftsListModal,
  LetterModal,
  ReadGiftModal,
  ReadWishModal,
  StarModal,
} from './Modals';

const ChristmasTree3D = dynamic(() => import('./ChristmasTree3D'), { ssr: false });

export default function ChristmasApp() {
  const treeRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiStateRef = useRef({ particles: [], running: false });
  const lastStateSigRef = useRef('');

  const [state, setState] = useState(DEFAULT_STATE);
  const [connected, setConnected] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const [autoRotate, setAutoRotate] = useState(true);
  const [snowOn, setSnowOn] = useState(true);
  const [lightIntensity, setLightIntensity] = useState(90);
  const [liteMode, setLiteMode] = useState(false);

  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((text) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const { audioOn, toggleAudio, playChime } = useAudio(showToast);

  useEffect(() => {
    if (window.innerWidth >= 768) setDrawerOpen(true);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('lite-mode', liteMode);
  }, [liteMode]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const persistLocal = useCallback((next) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_err) {}
  }, []);

  useEffect(() => {
    let active = true;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && Array.isArray(cached.wishes)) {
          setState((prev) => ({ ...prev, ...cached }));
          lastStateSigRef.current = `${cached.updatedAt || ''}_${cached.wishes.length}`;
        }
      }
    } catch (_err) {}

    const syncState = async () => {
      try {
        const serverState = await apiFetch('/api/state');
        if (!active) return;
        const sig = `${serverState.updatedAt || ''}_${serverState.wishes?.length || 0}`;
        if (sig !== lastStateSigRef.current) {
          lastStateSigRef.current = sig;
          setState(serverState);
          persistLocal(serverState);
        }
        setConnected(true);
      } catch (_err) {
        if (active) setConnected(false);
      }
    };

    syncState();

    const pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncState();
      }
    }, 5000);

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        syncState();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      active = false;
      clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [persistLocal]);

  const burstConfetti = useCallback(
    (count = 45) => {
      const canvas = confettiCanvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const total = liteMode ? Math.min(count, 24) : count;
      const colors = ['#f5d08a', '#fae6ba', '#fb7185', '#6ee7b7', '#ffffff'];
      const st = confettiStateRef.current;
      for (let i = 0; i < total; i += 1) {
        st.particles.push({
          x: canvas.width * 0.5 + (Math.random() - 0.5) * 160,
          y: canvas.height * 0.36 + (Math.random() - 0.5) * 70,
          vx: (Math.random() - 0.5) * 7.5,
          vy: -Math.random() * 6.5 - 2,
          size: 3 + Math.random() * 3.5,
          color: colors[i % colors.length],
          life: 1,
        });
      }

      if (st.running) return;
      st.running = true;

      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        st.particles = st.particles.filter((p) => p.life > 0.02);
        for (let i = 0; i < st.particles.length; i += 1) {
          const p = st.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.16;
          p.life -= 0.016;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (st.particles.length > 0) requestAnimationFrame(tick);
        else st.running = false;
      };
      tick();
    },
    [liteMode]
  );

  const handleCopy = useCallback(
    async (text, okMsg) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
      } catch (_err) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast(okMsg);
        } catch (_e) {
          showToast('Gagal menyalin otomatis');
        } finally {
          document.body.removeChild(ta);
        }
      }
    },
    [showToast]
  );

  const patchSettings = useCallback(
    async (patch, toastMsg) => {
      setState((prev) => {
        const next = { ...prev, ...patch };
        persistLocal(next);
        return next;
      });

      try {
        const data = await apiFetch('/api/settings', {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        if (data.state) {
          lastStateSigRef.current = `${data.state.updatedAt || ''}_${data.state.wishes?.length || 0}`;
          setState(data.state);
          persistLocal(data.state);
          setConnected(true);
        }
        if (toastMsg) showToast(toastMsg);
      } catch (err) {
        if (err?.message?.includes('Sesi berakhir')) return;
        setConnected(false);
        if (toastMsg) showToast(`${toastMsg} (tersimpan lokal)`);
      }
    },
    [persistLocal, showToast]
  );

  const handleAddWish = useCallback(
    async (payload) => {
      setModal(null);
      try {
        const data = await apiFetch('/api/wishes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        lastStateSigRef.current = `${data.state.updatedAt || ''}_${data.state.wishes?.length || 0}`;
        setState(data.state);
        persistLocal(data.state);
        setConnected(true);
        setTimeout(() => treeRef.current?.focusWish(data.wish.id), 60);
        playChime('win');
        burstConfetti(45);
        showToast(`Ornamen doa dari ${payload.author} terpasang! ✨`);
      } catch (err) {
        if (err?.message?.includes('Sesi berakhir')) return;
        const localWish = {
          id: `w_${Date.now()}`,
          ...payload,
          date: '25 Des 2026',
        };
        setState((prev) => {
          const next = { ...prev, wishes: [localWish, ...prev.wishes] };
          persistLocal(next);
          return next;
        });
        setConnected(false);
        setTimeout(() => treeRef.current?.focusWish(localWish.id), 60);
        playChime('win');
        burstConfetti(45);
        showToast(`Ornamen dari ${payload.author} disimpan lokal (offline)`);
      }
    },
    [burstConfetti, persistLocal, playChime, showToast]
  );

  const handleDeleteWish = useCallback(
    async (id) => {
      setModal(null);
      try {
        const data = await apiFetch(`/api/wishes/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        lastStateSigRef.current = `${data.state.updatedAt || ''}_${data.state.wishes?.length || 0}`;
        setState(data.state);
        persistLocal(data.state);
        setConnected(true);
        showToast('Ornamen doa dihapus');
      } catch (err) {
        if (err?.message?.includes('Sesi berakhir')) return;
        if (err?.message?.includes('PIN admin')) {
          showToast(err.message);
          return;
        }
        setState((prev) => {
          const next = { ...prev, wishes: prev.wishes.filter((w) => w.id !== id) };
          persistLocal(next);
          return next;
        });
        setConnected(false);
        showToast('Ornamen dihapus dari mode lokal');
      }
    },
    [persistLocal, showToast]
  );

  const openGift = useCallback(
    (id) => {
      const g = GIFTS.find((x) => x.id === id);
      if (!g) return;
      treeRef.current?.popGift(id);
      playChime('win');
      burstConfetti(42);
      setModal({ type: 'readGift', data: g });
    },
    [burstConfetti, playChime]
  );

  const openWish = useCallback(
    (id) => {
      const w = state.wishes.find((x) => x.id === id);
      if (!w) return;
      treeRef.current?.focusWish(id);
      playChime('open');
      setModal({ type: 'readWish', data: w });
    },
    [playChime, state.wishes]
  );

  const openStar = useCallback(() => {
    treeRef.current?.focusStar();
    playChime('win');
    burstConfetti(55);
    setModal({ type: 'star' });
  }, [burstConfetti, playChime]);

  const currentMood = MOODS[state.mood] || MOODS.cozy;

  return (
    <main className="relative w-full h-full overflow-hidden">
      <ChristmasTree3D
        ref={treeRef}
        wishes={state.wishes}
        mood={state.mood}
        treeStyle={state.treeStyle}
        autoRotate={autoRotate}
        snowOn={snowOn}
        lightIntensity={lightIntensity}
        liteMode={liteMode}
        modalOpen={Boolean(modal)}
        onPickStar={openStar}
        onPickGift={openGift}
        onPickWish={openWish}
        onFirstInteract={() => setShowHint(false)}
        onOpenGiftsList={() => setModal({ type: 'giftsList' })}
      />

      <div className="stage-vignette" />
      <canvas
        ref={confettiCanvasRef}
        className="fixed inset-0 w-full h-full z-90 pointer-events-none"
      />

      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-100 flex flex-col items-center gap-2 pointer-events-none w-[92vw] max-w-md">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="glass-pill animate-toast rounded-full px-4 py-2 text-xs text-champagne-200 border border-champagne-300/35 text-center shadow-xl"
          >
            {t.text}
          </div>
        ))}
      </div>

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
              Untuk {state.recipient}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <span
            title={
              connected
                ? 'Tersinkronisasi otomatis ke database Neon'
                : 'Mode lokal (database belum tersambung)'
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
            onClick={() => {
              setLiteMode((v) => {
                const next = !v;
                showToast(
                  next ? 'Mode Hemat Daya aktif (ekstra ringan)' : 'Mode Standar aktif'
                );
                return next;
              });
            }}
            className="btn-ghost rounded-full px-2.5 sm:px-3 py-2 text-[11px] font-medium flex items-center gap-1.5 min-h-9.5"
          >
            <span
              className={`w-2 h-2 rounded-full ${liteMode ? 'bg-amber-300' : 'bg-emerald-400'}`}
            />
            <span className="hidden sm:inline">{liteMode ? 'Hemat ON' : 'Ringan'}</span>
          </button>

          <button
            type="button"
            onClick={toggleAudio}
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
            onClick={() => {
              treeRef.current?.resetCamera();
              playChime('tap');
            }}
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
              onClick={() => setShowHint(false)}
              className="ml-1 text-ivory/50 hover:text-ivory p-0.5"
              aria-label="Tutup petunjuk"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <StudioDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        state={state}
        autoRotate={autoRotate}
        snowOn={snowOn}
        lightIntensity={lightIntensity}
        onToggleRotate={() => setAutoRotate((v) => !v)}
        onToggleSnow={() => setSnowOn((v) => !v)}
        onChangeLightIntensity={setLightIntensity}
        onSelectMood={(mood) => {
          playChime('tap');
          patchSettings({ mood });
        }}
        onSelectTreeStyle={(treeStyle) => {
          playChime('tap');
          patchSettings({ treeStyle });
        }}
        onOpenAddWish={() => setModal({ type: 'addWish' })}
        onOpenWish={openWish}
        onOpenGift={openGift}
        onSavePersonalization={(patch) => {
          playChime('open');
          patchSettings(patch, 'Perubahan kartu tersimpan!');
        }}
        onPreviewLetter={() => setModal({ type: 'letter' })}
        onCopy={handleCopy}
        onBurstConfetti={burstConfetti}
        onChime={playChime}
      />

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[96vw]">
        <div className="glass-pill rounded-full px-2 py-1.5 flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 min-h-10"
          >
            <Menu className="w-4 h-4 text-champagne-300" />
            <span className="hidden sm:inline">Studio</span>
          </button>

          <button
            type="button"
            onClick={() => setModal({ type: 'addWish' })}
            className="btn-gold px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 min-h-10 whitespace-nowrap"
          >
            <span>✨</span>
            <span>Hias Doa</span>
          </button>

          <button
            type="button"
            onClick={() => setModal({ type: 'giftsList' })}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1 min-h-10 whitespace-nowrap"
          >
            <span>🎁</span>
            <span className="hidden sm:inline">Kado</span>
          </button>

          <button
            type="button"
            onClick={() => setModal({ type: 'letter' })}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1 min-h-10 whitespace-nowrap"
          >
            <span>💌</span>
            <span className="hidden sm:inline">Surat</span>
          </button>

          <button
            type="button"
            onClick={openStar}
            className="btn-ghost px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1 min-h-10 whitespace-nowrap"
          >
            <span>⭐</span>
            <span className="hidden sm:inline">Bintang</span>
          </button>

          <div className="hidden sm:flex items-center border-l border-white/15 pl-1.5 ml-0.5 gap-1">
            <button
              type="button"
              onClick={() => treeRef.current?.adjustZoom(-1.2)}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-ivory/85"
              title="Perdekat"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => treeRef.current?.adjustZoom(1.2)}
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
          <span className={`w-2 h-2 rounded-full ${currentMood.dot}`} />
          {currentMood.name}
        </span>
        <span className="opacity-30">•</span>
        <span>{state.wishes.length} doa</span>
      </div>

      {modal?.type === 'addWish' && (
        <AddWishModal onClose={() => setModal(null)} onSubmit={handleAddWish} />
      )}
      {modal?.type === 'readWish' && (
        <ReadWishModal
          wish={modal.data}
          onClose={() => setModal(null)}
          onDelete={handleDeleteWish}
          onCopy={handleCopy}
        />
      )}
      {modal?.type === 'readGift' && (
        <ReadGiftModal gift={modal.data} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'giftsList' && (
        <GiftsListModal onClose={() => setModal(null)} onSelect={openGift} />
      )}
      {modal?.type === 'letter' && (
        <LetterModal
          recipient={state.recipient}
          sender={state.sender}
          letter={state.letter}
          onClose={() => setModal(null)}
          onAddWish={() => setModal({ type: 'addWish' })}
        />
      )}
      {modal?.type === 'star' && <StarModal onClose={() => setModal(null)} />}
    </main>
  );
}