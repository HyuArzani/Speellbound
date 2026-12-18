import React, { useState } from 'react';
import { BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import { Difficulty, GameSaveState } from '../game/types';
import { WORD_BANK } from '../game/words';

interface JournalScreenProps {
  save: GameSaveState;
  onGoToMap: () => void;
}

type FilterMode = 'all' | 'practice' | 'mastered';

export const JournalScreen: React.FC<JournalScreenProps> = ({ save, onGoToMap }) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');

  const records = Object.values(save.learningRecords).sort(
    (a, b) => b.lastSeenAt - a.lastSeenAt
  );

  const totalCorrect = records.reduce((s, r) => s + r.correctCount, 0);
  const totalIncorrect = records.reduce((s, r) => s + r.incorrectCount, 0);
  const totalAttempts = totalCorrect + totalIncorrect;
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 100;

  const needsPractice = records.filter((r) => r.incorrectCount > 0 && r.correctCount <= r.incorrectCount);
  const mastered = records.filter((r) => r.correctCount > r.incorrectCount);

  const statusFiltered =
    filter === 'practice'
      ? needsPractice
      : filter === 'mastered'
        ? mastered
        : records;

  const visibleRecords =
    difficultyFilter === 'all'
      ? statusFiltered
      : statusFiltered.filter((r) => r.difficulty === difficultyFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#2b3245]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#fdf7e7] mb-2">
            Scholar&apos;s Word Journal
          </h1>
          <p className="text-slate-300 text-base max-w-2xl">
            Track every English word encountered on your quests, review definitions, and practice tricky spellings.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl rpg-hud-plate self-start">
          {(
            [
              { id: 'all', label: `All Words (${records.length})` },
              { id: 'practice', label: `Needs Practice (${needsPractice.length})` },
              { id: 'mastered', label: `Mastered (${mastered.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'rpg-btn-gold font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-[#23293a]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['all', 'easy', 'medium', 'hard', 'expert', 'master', 'legendary'] as const).map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => setDifficultyFilter(tier)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
              difficultyFilter === tier
                ? 'bg-[#2a334d] text-amber-300 border border-amber-400/50'
                : 'bg-[#171c2b] text-slate-300 border border-[#2b334b] hover:text-white'
            }`}
          >
            {tier === 'all' ? 'All Difficulties' : tier}
          </button>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl rpg-hud-plate p-4">
          <div className="text-xs text-slate-400 mb-1">Lexicon Discovered</div>
          <div className="font-mono-num text-2xl font-bold text-[#fdf7e7]">
            {records.length} <span className="text-sm text-slate-400">/ {WORD_BANK.length}</span>
          </div>
        </div>
        <div className="rounded-2xl rpg-hud-plate p-4">
          <div className="text-xs text-slate-400 mb-1">Overall Accuracy</div>
          <div className="font-mono-num text-2xl font-bold text-emerald-300">
            {totalAttempts > 0 ? `${accuracy}%` : '—'}
          </div>
        </div>
        <div className="rounded-2xl rpg-hud-plate p-4">
          <div className="text-xs text-slate-400 mb-1">Correct Answers</div>
          <div className="font-mono-num text-2xl font-bold text-amber-300">
            {totalCorrect}
          </div>
        </div>
        <div className="rounded-2xl rpg-hud-plate p-4">
          <div className="text-xs text-slate-400 mb-1">Needs Review</div>
          <div className="font-mono-num text-2xl font-bold text-rose-300">
            {needsPractice.length}
          </div>
        </div>
      </div>

      {visibleRecords.length === 0 ? (
        <div className="rounded-2xl rpg-hud-plate p-10 text-center">
          <BookOpen className="w-10 h-10 text-amber-300 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#fdf7e7] mb-2">
            {records.length === 0 ? 'Your Word Journal Awaits!' : 'No Words in This Filter'}
          </h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto mb-5">
            {records.length === 0
              ? 'Battle monsters in any dungeon to record words, track your spelling accuracy, and build your vocabulary.'
              : 'Try switching filters or exploring more dungeons to discover new words.'}
          </p>
          {records.length === 0 && (
            <button
              type="button"
              onClick={onGoToMap}
              className="px-5 py-2.5 rounded-xl rpg-btn-gold font-bold text-sm cursor-pointer"
            >
              Explore World Map
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleRecords.map((rec) => {
            const isPractice = rec.incorrectCount > 0 && rec.correctCount <= rec.incorrectCount;
            return (
              <article
                key={rec.questionId}
                className="rounded-2xl rpg-hud-plate p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-2xl font-bold text-[#fdf7e7] tracking-wide">
                      {rec.correctWord}
                    </h2>
                    <span className="text-xs capitalize text-slate-400">
                      · {rec.difficulty}
                    </span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isPractice ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {isPractice ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span className="font-mono-num">
                      {rec.correctCount} right / {rec.incorrectCount} missed
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-200">{rec.definition}</p>
                <p className="text-xs text-slate-400 italic">
                  &ldquo;{rec.exampleSentence}&rdquo;
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
