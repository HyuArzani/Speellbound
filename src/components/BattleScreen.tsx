import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX, RotateCcw, Map, Sparkles, ArrowRight, Zap } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CHALLENGE_TIERS } from '../game/data';
import {
  advanceBattleTimer,
  getEncounterDifficulty,
  initBattleState,
  resolveSpellingAnswer,
} from '../game/engine';
import { BattleState, DungeonConfig, GameSaveState, SpellingQuestion } from '../game/types';
import { pickNextQuestion } from '../game/words';
import { HeroIllustration } from './art/HeroIllustration';
import { ItemIllustration } from './art/ItemIllustration';
import { MonsterIllustration } from './art/MonsterIllustration';
import { BattleResultModal } from './BattleResultModal';

interface BattleScreenProps {
  dungeon: DungeonConfig;
  save: GameSaveState;
  muted: boolean;
  battleSpeed: 1 | 2;
  onToggleMute: () => void;
  onToggleBattleSpeed: () => void;
  onDungeonVictory: (battle: BattleState) => {
    goldEarned: number;
    bonusGold: number;
    xpEarned: number;
    leveledUpHeroIds: string[];
    newlyUnlockedDungeonName: string | null;
  };
  onDungeonDefeat: (battle: BattleState) => void;
  onExitToMap: () => void;
}

interface FloatingText {
  id: number;
  target: string; // 'monster' or hero id
  text: string;
  tone: 'damage' | 'heal' | 'enemy';
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  dungeon,
  save,
  muted,
  battleSpeed,
  onToggleMute,
  onToggleBattleSpeed,
  onDungeonVictory,
  onDungeonDefeat,
  onExitToMap,
}) => {
  const [battle, setBattle] = useState<BattleState>(() => initBattleState(dungeon, save, 0));
  const [paused, setPaused] = useState(false);

  const usedQuestionIdsRef = useRef<Set<string>>(new Set());
  const [question, setQuestion] = useState<SpellingQuestion>(() => {
    const first = pickNextQuestion(getEncounterDifficulty(dungeon, 0), usedQuestionIdsRef.current);
    usedQuestionIdsRef.current.add(first.id);
    return first;
  });

  // Visual animation states
  const [heroAttacking, setHeroAttacking] = useState(false);
  const [monsterHit, setMonsterHit] = useState(false);
  const [monsterAttacking, setMonsterAttacking] = useState(false);
  const [hitHeroId, setHitHeroId] = useState<string | null>(null);
  const [poppingIndex, setPoppingIndex] = useState<number | null>(null);
  const [wrongClickedIndex, setWrongClickedIndex] = useState<number | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const [victoryReward, setVictoryReward] = useState<{
    goldEarned: number;
    bonusGold: number;
    xpEarned: number;
    leveledUpHeroIds: string[];
    newlyUnlockedDungeonName: string | null;
  } | null>(null);

  const outcomeRecordedRef = useRef(false);
  const floatIdRef = useRef(1);

  const pushFloat = useCallback(
    (target: string, text: string, tone: FloatingText['tone']) => {
      const id = floatIdRef.current++;
      setFloatingTexts((prev) => [...prev, { id, target, text, tone }]);
      window.setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 920);
    },
    []
  );

  const loadNextQuestion = useCallback(
    (encounterIdx: number) => {
      const diff = getEncounterDifficulty(dungeon, encounterIdx);
      const nextQ = pickNextQuestion(diff, usedQuestionIdsRef.current);
      usedQuestionIdsRef.current.add(nextQ.id);
      setQuestion(nextQ);
      setPoppingIndex(null);
      setWrongClickedIndex(null);
    },
    [dungeon]
  );

  // Sync body dataset state for testability and shell contract
  useEffect(() => {
    if (paused) {
      document.body.dataset.state = 'paused';
    } else if (battle.status === 'dungeon_won' || battle.status === 'defeat') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [paused, battle.status]);

  // Handle victory / defeat callbacks once per battle end
  useEffect(() => {
    if (outcomeRecordedRef.current) return;
    if (battle.status === 'dungeon_won') {
      outcomeRecordedRef.current = true;
      soundEngine.playVictory();
      const rewards = onDungeonVictory(battle);
      setVictoryReward(rewards);
    } else if (battle.status === 'defeat') {
      outcomeRecordedRef.current = true;
      soundEngine.playDefeat();
      onDungeonDefeat(battle);
    }
  }, [battle, onDungeonDefeat, onDungeonVictory]);

  // Real-time Monster Attack Timer loop
  useEffect(() => {
    if (paused || battle.status !== 'active') return;

    const TICK_MS = 100;
    const interval = window.setInterval(() => {
      setBattle((prev) => {
        if (prev.status !== 'active') return prev;
        const result = advanceBattleTimer(prev, TICK_MS * battleSpeed);
        if (result.didAttack && result.targetHeroId) {
          soundEngine.playMonsterTimerAttack();
          setMonsterAttacking(true);
          setHitHeroId(result.targetHeroId);
          pushFloat(result.targetHeroId, `-${result.damage}`, 'enemy');
          window.setTimeout(() => {
            setMonsterAttacking(false);
            setHitHeroId(null);
          }, 320);
        }
        return result.battle;
      });
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [paused, battle.status, battleSpeed, pushFloat]);

  const handleContinueAfterMistake = useCallback(() => {
    soundEngine.playClick();
    setBattle((prev) => ({
      ...prev,
      status: 'active',
      lastMistake: null,
    }));
    loadNextQuestion(battle.encounterIndex);
  }, [battle.encounterIndex, loadNextQuestion]);

  const handleNextEncounter = useCallback(() => {
    soundEngine.playClick();
    const nextIdx = battle.encounterIndex + 1;
    setBattle((prev) => {
      const nextState = initBattleState(dungeon, save, nextIdx, prev.heroes);
      return {
        ...nextState,
        wordsSolved: prev.wordsSolved,
        wordsCorrect: prev.wordsCorrect,
        wordsMissed: prev.wordsMissed,
        history: prev.history,
      };
    });
    loadNextQuestion(nextIdx);
  }, [battle.encounterIndex, dungeon, loadNextQuestion, save]);

  const handleRestartDungeon = useCallback(() => {
    soundEngine.playClick();
    outcomeRecordedRef.current = false;
    setVictoryReward(null);
    setPaused(false);
    usedQuestionIdsRef.current.clear();
    const fresh = initBattleState(dungeon, save, 0);
    setBattle(fresh);
    loadNextQuestion(0);
  }, [dungeon, loadNextQuestion, save]);

  // Keyboard shortcuts: Escape/P to pause, Enter/Space to advance overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (battle.status === 'active' || battle.status === 'reviewing_mistake') {
          e.preventDefault();
          setPaused((p) => !p);
        }
      } else if (e.key.toLowerCase() === 'm') {
        onToggleMute();
      } else if (e.key.toLowerCase() === 's') {
        onToggleBattleSpeed();
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (battle.status === 'reviewing_mistake' && !paused) {
          e.preventDefault();
          handleContinueAfterMistake();
        } else if (battle.status === 'encounter_won' && !paused) {
          e.preventDefault();
          handleNextEncounter();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [battle.status, paused, onToggleMute, onToggleBattleSpeed, handleContinueAfterMistake, handleNextEncounter]);

  const handleLetterClick = (index: number) => {
    if (paused || battle.status !== 'active' || poppingIndex !== null) return;

    const result = resolveSpellingAnswer(battle, index, question);
    if (result.isCorrect) {
      soundEngine.playCorrectAttack();
      setPoppingIndex(index);
      setHeroAttacking(true);
      setMonsterHit(true);
      pushFloat('monster', `-${result.totalPartyDamage}`, 'damage');

      if (result.healedHeroId && result.healAmount > 0) {
        pushFloat(result.healedHeroId, `+${result.healAmount} HP`, 'heal');
      }

      const wordSwapMs = battleSpeed === 2 ? 90 : 180;
      window.setTimeout(() => {
        setHeroAttacking(false);
        setMonsterHit(false);
        setBattle(result.battle);
        if (result.battle.status === 'active') {
          loadNextQuestion(result.battle.encounterIndex);
        }
      }, wordSwapMs);
    } else {
      soundEngine.playWrongPunish();
      setWrongClickedIndex(index);
      setMonsterAttacking(true);
      if (result.punishedHeroId) {
        setHitHeroId(result.punishedHeroId);
        pushFloat(result.punishedHeroId, `-${result.punishDamage}`, 'enemy');
      }
      setBattle(result.battle);

      window.setTimeout(() => {
        setMonsterAttacking(false);
        setHitHeroId(null);
      }, 320);
    }
  };

  const monsterHpPct = Math.max(
    0,
    Math.min(100, Math.round((battle.monster.currentHp / battle.monster.maxHp) * 100))
  );
  const timerPct = Math.max(
    0,
    Math.min(100, Math.round((battle.monster.elapsedTimerMs / battle.monster.attackIntervalMs) * 100))
  );
  const timerUrgent = timerPct >= 75;

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-none sm:min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#10141d] text-[#fdf7e7]">
      {/* Illustrated Dungeon Backdrop */}
      <img
        src={dungeon.backgroundImage}
        alt={`${dungeon.name} battle stage`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      {dungeon.backdropTint && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: dungeon.backdropTint }}
          aria-hidden="true"
        />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0b0f17]/75 via-[#0b0f17]/30 to-[#0b0f17]/90"
        aria-hidden="true"
      />

      {/* Top Battle HUD */}
      <header className="relative z-10 flex items-center justify-between gap-2 sm:gap-4 px-2.5 sm:px-8 pt-2 sm:pt-4 pb-1">
        <div className="min-w-0 rpg-hud-plate rounded-xl px-3 sm:px-4 py-1.5 sm:py-2">
          <div className="text-[11px] sm:text-xs font-semibold text-amber-300 truncate">
            {dungeon.name} · {battle.encounterIndex + 1}/{battle.totalEncounters}
            {battle.challengeTier !== 'normal' && ` · ${CHALLENGE_TIERS[battle.challengeTier].label}`}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-300 font-mono-num whitespace-nowrap">
            Solved {battle.wordsCorrect} ·{' '}
            {battle.wordsSolved > 0
              ? `${Math.round((battle.wordsCorrect / battle.wordsSolved) * 100)}%`
              : '100%'}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl rpg-hud-plate">
            <ItemIllustration iconId="gold" className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-amber-300">{save.gold}</span>
          </div>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleBattleSpeed();
            }}
            aria-label={`Battle speed ${battleSpeed}x [S]`}
            className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-mono-num font-bold cursor-pointer transition-colors min-h-[38px] sm:min-h-[40px] ${
              battleSpeed === 2 ? 'rpg-btn-gold' : 'rpg-btn-iron'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{battleSpeed}x</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute audio [M]' : 'Mute audio [M]'}
            className="p-2 sm:p-2.5 rounded-xl rpg-btn-iron cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setPaused(true);
            }}
            aria-label="Pause battle [P]"
            className="p-2 sm:p-2.5 rounded-xl rpg-btn-iron cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Battlefield Stage: Unobstructed Monster (Top) & Party (Bottom) */}
      <section
        className="relative z-10 flex-1 min-h-0 max-w-5xl w-full mx-auto px-2.5 sm:px-4 flex flex-col justify-evenly sm:justify-between pt-1 pb-1.5 sm:py-4"
        aria-label="Battlefield"
      >
        {/* Monster Zone (Clear top view without UI overlay) */}
        <div className="flex flex-col items-center justify-center pt-0.5 sm:pt-3">
          <div className="relative flex items-center justify-center">
            {floatingTexts
              .filter((f) => f.target === 'monster')
              .map((f) => (
                <div
                  key={f.id}
                  className="absolute -top-2 left-1/2 z-20 font-mono-num text-xl sm:text-3xl font-extrabold text-amber-300 drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)] animate-float-damage pointer-events-none"
                >
                  {f.text}
                </div>
              ))}

            {monsterHit && (
              <div
                className="absolute inset-0 w-20 h-20 sm:w-36 sm:h-36 m-auto z-20 animate-slash-burst pointer-events-none flex items-center justify-center"
                aria-hidden="true"
              >
                <div
                  className="absolute w-20 sm:w-32 h-1.5 rounded-full -rotate-45 shadow-[0_0_16px_rgba(253,224,71,0.95)]"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, #fef08a 35%, #ffffff 50%, #fbbf24 65%, transparent 100%)',
                  }}
                />
                <div
                  className="absolute w-16 sm:w-28 h-1 rounded-full -rotate-45 translate-x-2 translate-y-2 shadow-[0_0_12px_rgba(249,115,22,0.85)]"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, #fdba74 45%, #fef9c3 60%, transparent 100%)',
                  }}
                />
                <div
                  className="w-10 h-10 sm:w-16 sm:h-16 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(245,158,11,0.22) 55%, transparent 75%)',
                  }}
                />
              </div>
            )}

            <div
              className={`${
                monsterHit
                  ? 'animate-hit-shake'
                  : monsterAttacking
                    ? 'animate-monster-attack'
                    : timerUrgent
                      ? 'animate-hit-shake'
                      : 'animate-idle'
              }`}
            >
              <MonsterIllustration
                visualId={battle.monster.visualId}
                className="w-20 h-20 sm:w-44 sm:h-44 drop-shadow-[0_12px_18px_rgba(0,0,0,0.6)]"
              />
            </div>
          </div>
        </div>

        {/* Party Formation Zone (Smaller sprites on mobile) */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-5 max-w-3xl w-full mx-auto mt-1">
          {battle.heroes.map((hero) => {
            const hpPct = Math.max(0, Math.round((hero.currentHp / hero.maxHp) * 100));
            const isHit = hitHeroId === hero.id;
            const heroFloats = floatingTexts.filter((f) => f.target === hero.id);

            return (
              <div
                key={hero.id}
                className="relative flex flex-col items-center"
                data-hero-id={hero.id}
              >
                {heroFloats.map((f) => (
                  <div
                    key={f.id}
                    className={`absolute -top-3 left-1/2 z-20 font-mono-num text-base sm:text-2xl font-extrabold drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)] animate-float-damage pointer-events-none ${
                      f.tone === 'heal' ? 'text-emerald-300' : 'text-rose-400'
                    }`}
                  >
                    {f.text}
                  </div>
                ))}

                <div
                  className={`${
                    hero.incapacitated
                      ? ''
                      : heroAttacking
                        ? 'animate-hero-attack'
                        : isHit
                          ? 'animate-hit-shake'
                          : 'animate-idle'
                  }`}
                >
                  <HeroIllustration
                    heroClass={hero.heroClass}
                    incapacitated={hero.incapacitated}
                    className="w-14 h-14 sm:w-32 sm:h-32 drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]"
                  />
                </div>

                {/* Hero Compact Health Plate */}
                <div className="w-full rpg-hud-plate rounded-lg sm:rounded-xl px-1.5 py-1 sm:px-2.5 sm:py-2 text-center">
                  <div className="text-[10px] sm:text-sm font-bold text-[#fdf7e7] truncate">
                    {hero.name}
                  </div>
                  <div className="relative h-1.5 sm:h-2.5 w-full rounded-full rpg-gauge-trough overflow-hidden my-1 sm:my-1.5">
                    <div
                      className="absolute inset-y-0 left-0 bg-amber-300/65 transition-all duration-500"
                      style={{ width: `${hpPct}%` }}
                    />
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-200 ${
                        hpPct > 50
                          ? 'bg-gradient-to-b from-emerald-400 to-emerald-600'
                          : hpPct > 25
                            ? 'bg-gradient-to-b from-amber-300 to-amber-500'
                            : 'bg-gradient-to-b from-rose-400 to-rose-600'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                  <div className="font-mono-num text-[10px] sm:text-xs text-slate-200">
                    {hero.incapacitated ? '0 HP' : `${hero.currentHp}/${hero.maxHp}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Deck: On mobile, Question is placed ABOVE Monster HUD so tiles sit comfortably onscreen without scrolling */}
      <section
        className="relative z-20 shrink-0 rpg-hud-bar border-t px-3 sm:px-8 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:py-5 shadow-[0_-10px_30px_rgba(0,0,0,0.6)] max-h-[50dvh] sm:max-h-none overflow-y-auto sm:overflow-visible"
        aria-label="Spelling Challenge"
      >
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-col-reverse gap-2 sm:gap-3">
          {battle.status === 'active' && (
            <div className="flex flex-col items-center">
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] sm:text-sm text-amber-200 font-semibold mb-1.5 sm:mb-3 text-center">
                <span>Tap the ONE extra letter to remove it and attack!</span>
                <span className="text-slate-400">·</span>
                <span className="capitalize text-slate-300">{question.difficulty} word</span>
              </div>

              <div
                className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5"
                role="group"
                aria-label="Word letters"
              >
                {question.displayWord.split('').map((letter, idx) => {
                  const isPopping = poppingIndex === idx;
                  const isWrongFlash = wrongClickedIndex === idx;
                  const isLongWord = question.displayWord.length >= 10;
                  return (
                    <button
                      key={`${question.id}_${idx}`}
                      type="button"
                      onClick={() => handleLetterClick(idx)}
                      aria-label={`Remove letter ${letter} at position ${idx + 1}`}
                      className={`${
                        isLongWord
                          ? 'min-w-[36px] sm:min-w-[50px] min-h-[42px] sm:min-h-[58px] px-1.5 sm:px-2 text-base sm:text-2xl'
                          : 'min-w-[44px] sm:min-w-[56px] min-h-[46px] sm:min-h-[64px] px-2.5 sm:px-3 text-xl sm:text-3xl'
                      } rounded-xl font-display font-bold transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                        isPopping
                          ? 'bg-emerald-500 border-2 border-emerald-200 text-slate-950 animate-letter-pop shadow-lg'
                          : isWrongFlash
                            ? 'bg-rose-700 border-2 border-rose-300 text-white shadow-lg'
                            : 'rpg-stone-tile'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {battle.status === 'reviewing_mistake' && battle.lastMistake && (
            <div className="rpg-hud-plate rounded-2xl p-3 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div className="space-y-1">
                <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                  Almost there! Let&apos;s learn this word
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-base sm:text-xl font-bold">
                  <span className="text-slate-300">Correct spelling:</span>
                  <span className="font-display text-xl sm:text-2xl text-emerald-300 tracking-wide">
                    {battle.lastMistake.question.correctWord}
                  </span>
                  <span className="text-xs font-normal text-rose-300">
                    (Extra letter was{' '}
                    <strong className="underline">{battle.lastMistake.question.incorrectLetter}</strong>)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200">
                  <strong>Meaning:</strong> {battle.lastMistake.question.definition}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 italic">
                  &ldquo;{battle.lastMistake.question.exampleSentence}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={handleContinueAfterMistake}
                className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl rpg-btn-gold font-bold text-sm cursor-pointer whitespace-nowrap shrink-0 self-end sm:self-center"
              >
                <span>Next Word</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {battle.status === 'encounter_won' && (
            <div className="rpg-hud-plate rounded-2xl p-3 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-emerald-300 shrink-0" />
                <div>
                  <div className="font-display text-lg sm:text-xl font-bold text-emerald-200">
                    {battle.monster.name} Defeated!
                  </div>
                  <div className="text-xs sm:text-sm text-slate-300">
                    Your party catches its breath before the next foe arrives.
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextEncounter}
                className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 border border-emerald-200 text-slate-950 font-bold text-sm cursor-pointer whitespace-nowrap shrink-0 shadow-lg"
              >
                <span>Next Encounter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Monster Health & Attack Timer HUD (Below Question on mobile, Above Question on desktop) */}
          <div
            className={`w-full max-w-xl mx-auto rounded-xl px-3 py-1.5 sm:px-4 sm:py-2.5 ${
              battle.monster.isBoss ? 'rpg-hud-plate-boss' : 'rpg-hud-plate'
            }`}
            aria-label="Monster Status"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-display font-bold text-xs sm:text-base text-[#fdf7e7] truncate">
                {battle.monster.name}
                {battle.monster.isBoss && (
                  <span className="ml-1.5 text-[10px] sm:text-xs font-sans font-bold uppercase tracking-wider text-amber-300">
                    Boss
                  </span>
                )}
              </span>
              <span className="font-mono-num text-[11px] sm:text-sm font-bold text-rose-200 whitespace-nowrap shrink-0">
                HP {battle.monster.currentHp} / {battle.monster.maxHp}
              </span>
            </div>

            {/* Monster HP bar with recessed bronze trough & trailing hit flash */}
            <div className="relative h-2 sm:h-3 w-full rounded-full rpg-gauge-trough overflow-hidden mb-1">
              <div
                className="absolute inset-y-0 left-0 bg-amber-300/70 transition-all duration-500"
                style={{ width: `${monsterHpPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-b from-rose-400 via-rose-500 to-rose-700 transition-all duration-200"
                style={{ width: `${monsterHpPct}%` }}
              />
            </div>

            {/* Monster Attack Countdown Telegraph */}
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] mb-1">
              <span className={timerUrgent ? 'text-amber-300 font-bold' : 'text-slate-300'}>
                {timerUrgent ? 'Monster Attacking Soon!' : 'Next Monster Attack'}
              </span>
              <span className="font-mono-num text-slate-300">
                {Math.max(
                  0,
                  (battle.monster.attackIntervalMs - battle.monster.elapsedTimerMs) / 1000 / battleSpeed
                ).toFixed(1)}
                s
              </span>
            </div>
            <div className="h-1.5 sm:h-2 w-full rounded-full rpg-gauge-trough overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${
                  timerUrgent
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                    : 'bg-gradient-to-r from-sky-600 to-sky-400'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pause Modal */}
      {paused && (
        <div
          className="fixed inset-0 z-50 bg-[#0b0e15]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-modal-title"
        >
          <div className="w-full max-w-sm rounded-2xl rpg-hud-plate p-6 text-center shadow-2xl">
            <h2 id="pause-modal-title" className="font-display text-2xl font-bold mb-2">
              Adventure Paused
            </h2>
            <p className="text-sm text-slate-300 mb-6">
              Monster attack timers are stopped while you rest.
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-gold font-bold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Battle</span>
              </button>
              <button
                type="button"
                onClick={handleRestartDungeon}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-iron font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Dungeon</span>
              </button>
              <button
                type="button"
                onClick={onExitToMap}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-iron text-slate-300 font-semibold cursor-pointer"
              >
                <Map className="w-4 h-4" />
                <span>Retreat to Map</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory or Defeat Modal */}
      {battle.status === 'dungeon_won' && victoryReward && (
        <BattleResultModal
          type="victory"
          dungeon={dungeon}
          battle={battle}
          goldEarned={victoryReward.goldEarned}
          bonusGold={victoryReward.bonusGold}
          xpEarned={victoryReward.xpEarned}
          leveledUpHeroIds={victoryReward.leveledUpHeroIds}
          newlyUnlockedDungeonName={victoryReward.newlyUnlockedDungeonName}
          onContinueToMap={onExitToMap}
          onReplayDungeon={handleRestartDungeon}
        />
      )}

      {battle.status === 'defeat' && (
        <BattleResultModal
          type="defeat"
          dungeon={dungeon}
          battle={battle}
          onContinueToMap={onExitToMap}
          onReplayDungeon={handleRestartDungeon}
        />
      )}
    </div>
  );
};
