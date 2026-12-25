'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { apiFetch } from '@/lib/api';
import { GIFTS, MOODS } from '@/lib/constants';
import { useAudio } from '@/hooks/useAudio';
import { useConfetti } from '@/hooks/useConfetti';
import { useToasts } from '@/hooks/useToasts';
import { useTreeState } from '@/hooks/useTreeState';
import AppHeader from './AppHeader';
import BottomBar from './BottomBar';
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const [autoRotate, setAutoRotate] = useState(true);
  const [snowOn, setSnowOn] = useState(true);
  const [lightIntensity, setLightIntensity] = useState(90);
  const [liteMode, setLiteMode] = useState(false);

  const [modal, setModal] = useState(null);

  const { toasts, showToast } = useToasts();
  const { state, setState, connected, setConnected, persistLocal } = useTreeState();
  const { canvasRef: confettiCanvasRef, burst: burstConfetti } = useConfetti(liteMode);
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

  const handleToggleLite = useCallback(() => {
    const next = !liteMode;
    setLiteMode(next);
    showToast(
      next ? 'Mode Hemat Daya aktif (ekstra ringan)' : 'Mode Standar aktif'
    );
  }, [liteMode, showToast]);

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
    [persistLocal, setConnected, setState, showToast]
  );

  const handleAddWish = useCallback(
    async (payload) => {
      setModal(null);
      try {
        const data = await apiFetch('/api/wishes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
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
    [burstConfetti, persistLocal, playChime, setConnected, setState, showToast]
  );

  const handleDeleteWish = useCallback(
    async (id) => {
      setModal(null);
      try {
        const data = await apiFetch(`/api/wishes/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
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
    [persistLocal, setConnected, setState, showToast]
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

      <AppHeader
        recipient={state.recipient}
        connected={connected}
        liteMode={liteMode}
        onToggleLite={handleToggleLite}
        audioOn={audioOn}
        onToggleAudio={toggleAudio}
        onResetCamera={() => {
          treeRef.current?.resetCamera();
          playChime('tap');
        }}
        showHint={showHint}
        onDismissHint={() => setShowHint(false)}
      />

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

      <BottomBar
        onOpenDrawer={() => setDrawerOpen((v) => !v)}
        onAddWish={() => setModal({ type: 'addWish' })}
        onOpenGifts={() => setModal({ type: 'giftsList' })}
        onOpenLetter={() => setModal({ type: 'letter' })}
        onOpenStar={openStar}
        onZoomIn={() => treeRef.current?.adjustZoom(-1.2)}
        onZoomOut={() => treeRef.current?.adjustZoom(1.2)}
        moodDot={currentMood.dot}
        moodName={currentMood.name}
        wishCount={state.wishes.length}
      />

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
