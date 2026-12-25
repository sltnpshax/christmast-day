'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { QUIZ, REFLECTIONS } from '@/lib/constants';
import TreeTab from './studio/TreeTab';
import WishesTab from './studio/WishesTab';
import VerseTab from './studio/VerseTab';
import QuizTab from './studio/QuizTab';
import SettingsTab from './studio/SettingsTab';

const TABS = [
  { id: 'tree', icon: '🎄', label: 'Pohon', title: 'Studio Pohon 3D', subtitle: 'Hias & nikmati bersama keluarga' },
  { id: 'wishes', icon: '🕊️', label: 'Doa', title: 'Dinding Doa', subtitle: 'Kumpulan pesan hangat terpasang' },
  { id: 'verse', icon: '📖', label: 'Refleksi', title: 'Refleksi Natal', subtitle: 'Harapan baik untuk keluarga' },
  { id: 'quiz', icon: '✨', label: 'Kuis', title: 'Kuis Keluarga', subtitle: 'Tebak seru 6 pertanyaan' },
  { id: 'settings', icon: '💌', label: 'Kirim', title: 'Personalisasi', subtitle: 'Ubah nama penerima & surat' },
];

export default function StudioDrawer({
  open,
  onClose,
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
  onOpenWish,
  onOpenGift,
  onSavePersonalization,
  onPreviewLetter,
  onCopy,
  onBurstConfetti,
  onChime,
}) {
  const [activeTab, setActiveTab] = useState('tree');
  const [verseIdx, setVerseIdx] = useState(0);

  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizChoice, setQuizChoice] = useState(null);

  const tabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];
  const currentReflection = REFLECTIONS[verseIdx % REFLECTIONS.length];

  const handleAnswer = (idx) => {
    if (quizChoice !== null) return;
    setQuizChoice(idx);
    if (idx === QUIZ[quizIdx].answer) {
      setQuizScore((s) => s + 1);
      onChime('open');
    } else {
      onChime('tap');
    }
  };

  const handleNextQuiz = () => {
    const next = quizIdx + 1;
    setQuizIdx(next);
    setQuizChoice(null);
    if (next >= QUIZ.length) {
      onBurstConfetti(55);
      onChime('win');
    }
  };

  const handleRestartQuiz = () => {
    setQuizIdx(0);
    setQuizScore(0);
    setQuizChoice(null);
  };

  return (
    <aside
      className={`mobile-drawer fixed top-20 left-4 bottom-24 z-30 w-83 max-w-[92vw] glass-panel rounded-3xl flex flex-col overflow-hidden transition-all duration-300 ease-out ${
        open
          ? 'translate-x-0 opacity-100 pointer-events-auto'
          : '-translate-x-[120%] opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2.5 border-b border-champagne-300/15 shrink-0">
        <div>
          <h2 className="font-serif text-lg text-champagne-200 leading-tight">{tabMeta.title}</h2>
          <p className="text-[11px] text-ivory/65">{tabMeta.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-ivory/80"
          aria-label="Sembunyikan panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="grid grid-cols-5 gap-1 p-2 bg-black/20 border-b border-champagne-300/10 shrink-0">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-medium transition ${
                active
                  ? 'bg-champagne-300/20 text-champagne-200'
                  : 'text-ivory/65 hover:text-ivory hover:bg-white/5'
              }`}
            >
              <span className="text-sm leading-none">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 flex-1 custom-scroll space-y-4">
        {activeTab === 'tree' && (
          <TreeTab
            state={state}
            autoRotate={autoRotate}
            snowOn={snowOn}
            lightIntensity={lightIntensity}
            onToggleRotate={onToggleRotate}
            onToggleSnow={onToggleSnow}
            onChangeLightIntensity={onChangeLightIntensity}
            onSelectMood={onSelectMood}
            onSelectTreeStyle={onSelectTreeStyle}
            onOpenAddWish={onOpenAddWish}
            onOpenGift={onOpenGift}
          />
        )}

        {activeTab === 'wishes' && (
          <WishesTab state={state} onOpenAddWish={onOpenAddWish} onOpenWish={onOpenWish} />
        )}

        {activeTab === 'verse' && (
          <VerseTab
            reflection={currentReflection}
            onShuffle={() => {
              setVerseIdx((v) => (v + 1) % REFLECTIONS.length);
              onChime('tap');
            }}
            onCopy={onCopy}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizTab
            quizIdx={quizIdx}
            quizScore={quizScore}
            quizChoice={quizChoice}
            onAnswer={handleAnswer}
            onNext={handleNextQuiz}
            onRestart={handleRestartQuiz}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            state={state}
            onSavePersonalization={onSavePersonalization}
            onPreviewLetter={onPreviewLetter}
            onCopy={onCopy}
          />
        )}
      </div>
    </aside>
  );
}
