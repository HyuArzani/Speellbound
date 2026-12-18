import React from 'react';
import { Trophy, RotateCcw, Map, Coins, Sparkles } from 'lucide-react';
import { getHeroTemplate } from '../game/data';
import { BattleState, DungeonConfig } from '../game/types';

interface BattleResultModalProps {
  type: 'victory' | 'defeat';
  dungeon: DungeonConfig;
  battle: BattleState;
  goldEarned?: number;
  bonusGold?: number;
  xpEarned?: number;
  leveledUpHeroIds?: string[];
  newlyUnlockedDungeonName?: string | null;
  onContinueToMap: () => void;
  onReplayDungeon: () => void;
}

export const BattleResultModal: React.FC<BattleResultModalProps> = ({
  type,
  dungeon,
  battle,
  goldEarned = 0,
  bonusGold = 0,
  xpEarned = 0,
  leveledUpHeroIds = [],
  newlyUnlockedDungeonName = null,
  onContinueToMap,
  onReplayDungeon,
}) => {
  const accuracy =
    battle.wordsSolved > 0
      ? Math.round((battle.wordsCorrect / battle.wordsSolved) * 100)
      : 0;

  const missedItems = battle.history.filter((h) => !h.correct);

  return (
    <div
      className="fixed inset-0 z-40 bg-[#0b0e15]/85 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="battle-result-title"
    >
      <div className="w-full max-w-lg rounded-2xl rpg-hud-plate p-6 sm:p-8 text-[#f7f2e7]">
        {type === 'victory' ? (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl rpg-inset-well flex items-center justify-center text-amber-300">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Dungeon Cleared
                </p>
                <h2 id="battle-result-title" className="font-display text-2xl sm:text-3xl font-bold">
                  Victory in {dungeon.name}!
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 my-6">
              <div className="rounded-xl rpg-inset-well p-3.5 text-center">
                <div className="text-xs text-slate-300 mb-1">Gold Earned</div>
                <div className="font-mono-num text-xl font-bold text-amber-300 flex items-center justify-center gap-1">
                  <Coins className="w-4 h-4" />
                  +{goldEarned}
                </div>
                {bonusGold > 0 && (
                  <div className="text-[11px] text-emerald-300 mt-0.5">
                    (+{bonusGold} bonus)
                  </div>
                )}
              </div>

              <div className="rounded-xl rpg-inset-well p-3.5 text-center">
                <div className="text-xs text-slate-300 mb-1">Accuracy</div>
                <div className="font-mono-num text-xl font-bold text-emerald-300">
                  {accuracy}%
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {battle.wordsCorrect}/{battle.wordsSolved} words
                </div>
              </div>

              <div className="rounded-xl rpg-inset-well p-3.5 text-center">
                <div className="text-xs text-slate-300 mb-1">Hero XP</div>
                <div className="font-mono-num text-xl font-bold text-sky-300">
                  +{xpEarned}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Each ally</div>
              </div>
            </div>

            {leveledUpHeroIds.length > 0 && (
              <div className="mb-4 p-3.5 rounded-xl bg-sky-950/60 border border-sky-400/35 text-sm text-sky-100 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-sky-300 shrink-0" />
                <span>
                  Level Up!{' '}
                  {leveledUpHeroIds
                    .map((id) => getHeroTemplate(id)?.name ?? id)
                    .join(', ')}{' '}
                  grew stronger!
                </span>
              </div>
            )}

            {newlyUnlockedDungeonName && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-400/35 text-sm text-emerald-100">
                New Realm Unlocked: <strong>{newlyUnlockedDungeonName}</strong> is now open on the World Map!
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onContinueToMap}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-gold font-bold cursor-pointer"
              >
                <Map className="w-4 h-4" />
                <span>Continue to World Map</span>
              </button>
              <button
                type="button"
                onClick={onReplayDungeon}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-iron font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300 mb-1">
                Party Needs Rest
              </p>
              <h2 id="battle-result-title" className="font-display text-2xl sm:text-3xl font-bold mb-2">
                Great Effort in {dungeon.name}!
              </h2>
              <p className="text-sm text-slate-300">
                Your heroes retreated safely. Review these tricky words and try again — you&apos;ve got this!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="rounded-xl rpg-inset-well p-3 text-center">
                <div className="text-xs text-slate-300">Encounter Reached</div>
                <div className="font-mono-num text-lg font-bold text-amber-200">
                  {battle.encounterIndex + 1} / {battle.totalEncounters}
                </div>
              </div>
              <div className="rounded-xl rpg-inset-well p-3 text-center">
                <div className="text-xs text-slate-300">Spelling Accuracy</div>
                <div className="font-mono-num text-lg font-bold text-sky-300">
                  {accuracy}%
                </div>
              </div>
            </div>

            {missedItems.length > 0 && (
              <div className="my-4 max-h-48 overflow-y-auto space-y-2 pr-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Words to Practice ({missedItems.length})
                </div>
                {missedItems.map((entry, idx) => (
                  <div
                    key={`${entry.question.id}_${idx}`}
                    className="p-3 rounded-xl rpg-inset-well text-sm"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-emerald-300 tracking-wide">
                        {entry.question.correctWord}
                      </span>
                      <span className="text-xs text-rose-300">
                        Extra letter: {entry.question.incorrectLetter}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{entry.question.definition}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-5">
              <button
                type="button"
                data-start="true"
                onClick={onReplayDungeon}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-gold font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={onContinueToMap}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-iron font-semibold cursor-pointer"
              >
                <Map className="w-4 h-4" />
                <span>World Map</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
