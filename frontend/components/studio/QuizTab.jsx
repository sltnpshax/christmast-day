'use client';

import { QUIZ } from '@/lib/constants';

export default function QuizTab({
  quizIdx,
  quizScore,
  quizChoice,
  onAnswer,
  onNext,
  onRestart,
}) {
  const currentQuiz = QUIZ[quizIdx];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-medium text-champagne-300">
          {quizIdx >= QUIZ.length
            ? 'Selesai!'
            : `Pertanyaan ${quizIdx + 1} dari ${QUIZ.length}`}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-ivory">
          Skor: {quizScore}
        </span>
      </div>

      {quizIdx >= QUIZ.length ? (
        <div className="p-5 rounded-2xl bg-linear-to-br from-champagne-300/20 to-pine-800/70 border border-champagne-300/40 text-center space-y-2.5">
          <div className="text-4xl">🎉</div>
          <h3 className="font-serif text-lg text-champagne-200">Luar Biasa!</h3>
          <p className="text-xs text-ivory/85 leading-relaxed">
            Skor keluarga kamu {quizScore} dari {QUIZ.length}! Semoga kumpul Natal tahun ini
            makin hangat.
          </p>
          <button
            type="button"
            onClick={onRestart}
            className="btn-gold rounded-xl px-4 py-2 text-xs font-semibold mt-1"
          >
            Main Lagi
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-black/25 border border-champagne-300/20 space-y-3">
          <p className="font-serif text-sm text-ivory leading-snug">{currentQuiz.q}</p>
          <div className="space-y-2">
            {currentQuiz.options.map((opt, idx) => {
              const isPicked = quizChoice === idx;
              const isCorrect = idx === currentQuiz.answer;
              let cls =
                'w-full text-left px-3 py-2 rounded-xl text-xs border transition bg-white/5 hover:bg-white/15 border-white/15';
              if (quizChoice !== null && isPicked) {
                cls = isCorrect
                  ? 'w-full text-left px-3 py-2 rounded-xl text-xs border border-emerald-400 bg-emerald-500/20 text-emerald-100'
                  : 'w-full text-left px-3 py-2 rounded-xl text-xs border border-rose-400 bg-rose-500/20 text-rose-100';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onAnswer(idx)}
                  className={cls}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {quizChoice !== null && (
            <>
              <div
                className={`p-2.5 rounded-xl text-[11px] leading-relaxed border ${
                  quizChoice === currentQuiz.answer
                    ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-100'
                    : 'bg-rose-500/15 border-rose-400/30 text-rose-100'
                }`}
              >
                {quizChoice === currentQuiz.answer
                  ? `Benar! ${currentQuiz.note}`
                  : `Belum tepat. Jawaban benar: ${currentQuiz.options[currentQuiz.answer]}. ${currentQuiz.note}`}
              </div>
              <button
                type="button"
                onClick={onNext}
                className="btn-gold w-full rounded-xl py-2 text-xs font-semibold"
              >
                Lanjut →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
