import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Play, Unlock, Check } from 'lucide-react';
import { TITLE_BACKDROP_IMAGE } from '../game/data';
import { ItemIllustration } from './art/ItemIllustration';

interface TitleScreenProps {
  hasSave: boolean;
  muted: boolean;
  playerName: string;
  cheatUnlockEnabled?: boolean;
  onCheatUnlockAll?: () => void;
  onStartAdventure: () => void;
  onNewGame: () => void;
  onToggleMute: () => void;
  onUpdatePlayerName: (name: string) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  muted,
  playerName,
  cheatUnlockEnabled = false,
  onCheatUnlockAll,
  onStartAdventure,
  onNewGame,
  onToggleMute,
  onUpdatePlayerName,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [cheatActivated, setCheatActivated] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(playerName);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingName || confirmReset) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartAdventure();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingName, confirmReset, onStartAdventure]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (trimmed) {
      onUpdatePlayerName(trimmed);
    }
    setEditingName(false);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#10141d] text-[#f8f3e6] flex flex-col justify-between">
      {/* Illustrated Key Art Backdrop */}
      <img
        src={TITLE_BACKDROP_IMAGE}
        alt="Lantern-lit mossy dungeon archway in an enchanted twilight forest"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Scrim for high-contrast left-third typography over twilight sky */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0c1018]/95 via-[#0c1018]/78 to-[#0c1018]/20"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0c1018]/90 via-transparent to-[#0c1018]/45"
        aria-hidden="true"
      />

      {/* Top utility bar (Mute & Adventurer profile) */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-6">
        <div className="flex items-center gap-3">
          {!editingName ? (
            <button
              type="button"
              onClick={() => {
                setNameDraft(playerName);
                setEditingName(true);
              }}
              className="text-sm font-medium text-amber-100/90 hover:text-amber-300 underline decoration-amber-400/40 underline-offset-4 transition-colors cursor-pointer"
            >
              Adventurer: {playerName}
            </button>
          ) : (
            <form onSubmit={handleSaveName} className="flex items-center gap-2">
              <label htmlFor="adventurer-name-input" className="sr-only">
                Adventurer Name
              </label>
              <input
                id="adventurer-name-input"
                type="text"
                maxLength={24}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#1b2232] border border-amber-400/50 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 cursor-pointer"
              >
                Save
              </button>
            </form>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg rpg-btn-iron text-sm font-medium text-amber-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          <span>{muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </div>

      {/* Main Focal Lockup on Left Negative Space */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 py-10 flex flex-col items-start justify-center flex-1">
        <div className="max-w-xl">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 shrink-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
              <ItemIllustration iconId="crest" className="w-full h-full" />
            </div>
            <span className="text-sm font-semibold tracking-wider uppercase text-amber-300">
              Fantasy Spelling RPG
            </span>
          </div>

          <h1
            className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#fdf8ec] leading-[1.08] drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] mb-5"
            style={{ textWrap: 'balance' }}
          >
            Spellbound Dungeon
          </h1>

          <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-md mb-8">
            Lead your party of heroes through two hundred and forty enchanted realms across twenty continents. Spot and remove the extra letter in each word to unleash attacks before monsters strike!
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={onStartAdventure}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl rpg-btn-gold active:scale-[0.98] font-bold text-lg transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10141d]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{hasSave ? 'Continue Adventure' : 'Start Adventure'}</span>
            </button>

            {hasSave && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl rpg-btn-iron text-amber-100 font-semibold text-base transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Game</span>
              </button>
            )}

            {cheatUnlockEnabled && onCheatUnlockAll && (
              <button
                type="button"
                onClick={() => {
                  onCheatUnlockAll();
                  setCheatActivated(true);
                }}
                className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  cheatActivated
                    ? 'bg-emerald-950/85 border border-emerald-400/60 text-emerald-200'
                    : 'rpg-btn-iron text-amber-200 border border-amber-400/40 hover:border-amber-300/70'
                }`}
              >
                {cheatActivated ? <Check className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                <span>{cheatActivated ? 'All Unlocked' : 'Cheat: Unlock All'}</span>
              </button>
            )}
          </div>

          {cheatActivated && cheatUnlockEnabled && (
            <p className="mt-3 text-sm font-medium text-emerald-300">
              All 50 continents, 600 realms, 50 heroes, 112 gear relics, and 999,999 Gold are unlocked! Press Continue Adventure to explore.
            </p>
          )}

          {confirmReset && (
            <div className="mt-4 p-4 rounded-xl rpg-hud-plate max-w-md">
              <p className="text-sm text-amber-50 mb-3">
                Start a brand-new adventure? Your current gold, recruited heroes, and dungeon progress will be reset.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onNewGame();
                  }}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold cursor-pointer"
                >
                  Yes, Start Fresh
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom flat control hint */}
      <footer className="relative z-10 px-6 sm:px-10 pb-6">
        <p className="text-xs sm:text-sm text-slate-300/85">
          Tap the extra letter to attack · Watch the monster attack timer · Press Enter or Space to begin
        </p>
      </footer>
    </div>
  );
};
