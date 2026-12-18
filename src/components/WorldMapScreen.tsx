import React, { useEffect, useRef, useState } from 'react';
import {
  Lock,
  CheckCircle2,
  Swords,
  Compass,
  Flame,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
} from 'lucide-react';
import {
  CHALLENGE_TIERS,
  CONTINENTS,
  CONTINENT_MAP_IMAGES,
  DUNGEONS,
  MONSTER_TEMPLATES,
  WORLD_CONTINENT_MAP_IMAGE,
  getContinentConfig,
  getHeroTemplate,
} from '../game/data';
import {
  CONTINENT_MAP_VISUAL_SPECS,
  ContinentMapVisualSpec,
  EXTRA_CONTINENT_ATMOSPHERE,
} from '../game/expansions';
import { computeHeroStats, isDungeonUnlocked } from '../game/engine';
import { ChallengeTier, GameSaveState } from '../game/types';
import { HeroIllustration } from './art/HeroIllustration';

const CONTINENT_MAP_ATMOSPHERE: Record<string, { filter: string; tint: string }> = {
  verdant_wilds: {
    filter: 'saturate(1.05) brightness(0.96)',
    tint: 'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.08), rgba(10, 24, 18, 0.28))',
  },
  amber_lowlands: {
    filter: 'sepia(0.12) saturate(1.08) brightness(0.95)',
    tint: 'radial-gradient(circle at 60% 50%, rgba(245, 158, 11, 0.12), rgba(26, 20, 10, 0.30))',
  },
  sunstone_wastes: {
    filter: 'saturate(1.08) brightness(0.96)',
    tint: 'radial-gradient(circle at 52% 48%, rgba(251, 191, 36, 0.10), rgba(48, 26, 8, 0.26))',
  },
  coral_archipelago: {
    filter: 'saturate(1.06) brightness(0.97)',
    tint: 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.08), rgba(8, 35, 52, 0.28))',
  },
  frostfang_reaches: {
    filter: 'saturate(1.02) brightness(0.98)',
    tint: 'radial-gradient(circle at 50% 45%, rgba(147, 197, 253, 0.10), rgba(12, 22, 42, 0.28))',
  },
  obsidian_dominion: {
    filter: 'contrast(1.04) brightness(0.94)',
    tint: 'radial-gradient(circle at 50% 48%, rgba(139, 92, 246, 0.14), rgba(12, 10, 24, 0.36))',
  },
  stormcrown_skies: {
    filter: 'saturate(1.08) brightness(0.95)',
    tint: 'radial-gradient(circle at 50% 48%, rgba(99, 102, 241, 0.12), rgba(12, 18, 42, 0.32))',
  },
  infernal_caldera: {
    filter: 'saturate(1.16) brightness(0.95) contrast(1.06)',
    tint: 'radial-gradient(circle at 51% 50%, rgba(249, 115, 22, 0.22), rgba(32, 8, 8, 0.36))',
  },
  celestial_expanse: {
    filter: 'saturate(1.18) brightness(0.92) contrast(1.08)',
    tint: 'radial-gradient(circle at 50% 48%, rgba(168, 85, 247, 0.16), rgba(10, 10, 36, 0.38))',
  },
  twilight_fens: {
    filter: 'saturate(1.12) brightness(0.92) contrast(1.06)',
    tint: 'radial-gradient(circle at 50% 45%, rgba(45, 212, 191, 0.16), rgba(10, 22, 34, 0.38))',
  },
  clockwork_brasslands: {
    filter: 'saturate(1.14) brightness(0.95) contrast(1.06)',
    tint: 'radial-gradient(circle at 54% 48%, rgba(245, 158, 11, 0.14), rgba(32, 22, 10, 0.32))',
  },
  jade_peaks: {
    filter: 'saturate(1.14) brightness(0.97) contrast(1.04)',
    tint: 'radial-gradient(circle at 50% 42%, rgba(52, 211, 153, 0.14), rgba(10, 28, 22, 0.28))',
  },
  abyssal_trench: {
    filter: 'saturate(1.18) brightness(0.96) contrast(1.08)',
    tint: 'radial-gradient(circle at 50% 50%, rgba(34, 211, 238, 0.14), rgba(6, 18, 38, 0.36))',
  },
  prism_caverns: {
    filter: 'saturate(1.18) brightness(0.96) contrast(1.06)',
    tint: 'radial-gradient(circle at 50% 46%, rgba(232, 121, 249, 0.14), rgba(18, 12, 36, 0.32))',
  },
  ashen_steppes: {
    filter: 'saturate(1.14) brightness(0.92) contrast(1.08)',
    tint: 'radial-gradient(circle at 52% 48%, rgba(251, 113, 133, 0.16), rgba(20, 10, 18, 0.36))',
  },
  emerald_sky_isles: {
    filter: 'saturate(1.15) brightness(0.98) contrast(1.04)',
    tint: 'radial-gradient(circle at 50% 42%, rgba(74, 222, 128, 0.14), rgba(12, 30, 34, 0.26))',
  },
  aurora_glacier: {
    filter: 'hue-rotate(-14deg) saturate(1.22) brightness(1.12) contrast(1.04)',
    tint: 'radial-gradient(circle at 50% 42%, rgba(125, 211, 252, 0.24), rgba(14, 28, 56, 0.24))',
  },
  golden_pharaoh_reach: {
    filter: 'saturate(1.14) brightness(0.97) contrast(1.05)',
    tint: 'radial-gradient(circle at 52% 46%, rgba(251, 191, 36, 0.15), rgba(44, 24, 6, 0.28))',
  },
  voidstar_horizon: {
    filter: 'hue-rotate(36deg) saturate(1.30) brightness(0.66) contrast(1.22)',
    tint: 'radial-gradient(circle at 50% 48%, rgba(168, 85, 247, 0.20), rgba(6, 4, 22, 0.62))',
  },
  eternal_lexicon_zenith: {
    filter: 'saturate(1.18) brightness(0.94) contrast(1.08)',
    tint: 'radial-gradient(circle at 50% 46%, rgba(250, 204, 21, 0.18), rgba(14, 10, 34, 0.36))',
  },
  ...EXTRA_CONTINENT_ATMOSPHERE,
};

interface WorldMapScreenProps {
  save: GameSaveState;
  onEnterDungeon: (dungeonId: string) => void;
  onOpenParty: () => void;
  onChangeChallengeTier: (tier: ChallengeTier) => void;
}

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
  master: 'Master',
  legendary: 'Legendary',
};

interface ContinentMapArtworkProps {
  spec: ContinentMapVisualSpec;
  filter?: string;
  alt: string;
  grayscale?: boolean;
  applyClip?: boolean;
}

const ContinentMapArtwork: React.FC<ContinentMapArtworkProps> = ({
  spec,
  filter,
  alt,
  grayscale = false,
  applyClip = false,
}) => {
  const crop = spec.crop;
  const bleed = crop?.bleed ?? 1.08;
  const widthPct = crop ? crop.cols * 100 * bleed : 100;
  const heightPct = crop ? crop.cols * 100 * bleed : 100;
  const leftPct = crop ? 50 - ((crop.col + 0.5) / crop.cols) * widthPct + (spec.panX ?? 0) : 0;
  const topPct = crop ? 50 - ((crop.row + 0.5) / crop.rows) * heightPct + (spec.panY ?? 0) : 0;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      style={{
        clipPath: applyClip && spec.clipId ? `url(#${spec.clipId})` : undefined,
      }}
    >
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          filter: filter && filter !== 'none' ? filter : undefined,
          transform: spec.flipX ? 'scaleX(-1)' : undefined,
        }}
      >
        {crop ? (
          <img
            src={spec.src}
            alt={alt}
            aria-hidden={alt === '' ? true : undefined}
            referrerPolicy="no-referrer"
            className={`pointer-events-none select-none ${grayscale ? 'grayscale opacity-60' : ''}`}
            style={{
              position: 'absolute',
              maxWidth: 'none',
              width: `${widthPct}%`,
              height: `${heightPct}%`,
              left: `${leftPct}%`,
              top: `${topPct}%`,
              objectFit: 'cover',
            }}
          />
        ) : (
          <img
            src={spec.src}
            alt={alt}
            aria-hidden={alt === '' ? true : undefined}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover pointer-events-none select-none ${grayscale ? 'grayscale opacity-60' : ''}`}
            style={{
              transform: `scale(${spec.zoom ?? 1.04}) translate(${spec.panX ?? 0}%, ${spec.panY ?? 0}%)`,
            }}
          />
        )}
      </div>
    </div>
  );
};

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  save,
  onEnterDungeon,
  onOpenParty,
  onChangeChallengeTier,
}) => {
  const defaultDungeon =
    [...DUNGEONS]
      .reverse()
      .find((d) => isDungeonUnlocked(d, save) && !save.completedDungeonIds.includes(d.id)) ??
    DUNGEONS[0];

  const [activeContinentId, setActiveContinentId] = useState<string>(defaultDungeon.continentId);
  const [selectedDungeonId, setSelectedDungeonId] = useState<string>(defaultDungeon.id);
  const continentTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeTab = continentTabRefs.current[activeContinentId];
    activeTab?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeContinentId]);

  const activeContinent = getContinentConfig(activeContinentId) ?? CONTINENTS[0];
  const continentRealms = DUNGEONS.filter((d) => d.continentId === activeContinent.id);

  const selectedDungeon =
    continentRealms.find((d) => d.id === selectedDungeonId) ?? continentRealms[0];
  const selectedUnlocked = isDungeonUnlocked(selectedDungeon, save);
  const selectedCompleted = save.completedDungeonIds.includes(selectedDungeon.id);
  const selectedGlobalIndex = DUNGEONS.findIndex((d) => d.id === selectedDungeon.id);

  const handleSelectContinent = (continentId: string) => {
    setActiveContinentId(continentId);
    const realms = DUNGEONS.filter((d) => d.continentId === continentId);
    const preferred =
      realms.find((d) => isDungeonUnlocked(d, save) && !save.completedDungeonIds.includes(d.id)) ??
      realms[0];
    if (preferred) {
      setSelectedDungeonId(preferred.id);
    }
  };

  const handleStepRealm = (delta: number) => {
    const nextIdx = selectedGlobalIndex + delta;
    if (nextIdx < 0 || nextIdx >= DUNGEONS.length) return;
    const target = DUNGEONS[nextIdx];
    if (target.continentId !== activeContinent.id) {
      setActiveContinentId(target.continentId);
    }
    setSelectedDungeonId(target.id);
  };

  const activeTierId = save.settings.challengeTier ?? 'normal';
  const activeTier = CHALLENGE_TIERS[activeTierId] ?? CHALLENGE_TIERS.normal;
  const bossEncounter = selectedDungeon.encounters[selectedDungeon.encounters.length - 1];
  const bossTemplate = MONSTER_TEMPLATES[bossEncounter.monsterId];
  const scaledBossHp = Math.round(
    bossTemplate.baseHp * bossEncounter.hpMultiplier * activeTier.hpMultiplier
  );
  const scaledGold = Math.round(selectedDungeon.goldReward * activeTier.rewardMultiplier);
  const scaledXp = Math.round(selectedDungeon.xpReward * activeTier.rewardMultiplier);

  const continentIndex = CONTINENTS.findIndex((c) => c.id === activeContinent.id);
  const totalClearedCount = save.completedDungeonIds.length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pb-3 border-b border-[#2b3245]">
        <div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#fdf7e7]">
            World Atlas · {CONTINENTS.length} Continents
          </h1>
          <p className="text-slate-300 text-xs sm:text-base">
            {totalClearedCount}/{DUNGEONS.length} realms cleared across {CONTINENTS.length} continents
          </p>
        </div>
      </div>

      {/* Quick-Launch Selected Realm / Enter Dungeon Bar (Top for rapid access) */}
      <section
        className="rounded-2xl rpg-hud-plate p-3.5 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 sm:gap-5"
        aria-label="Selected Dungeon Details"
      >
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
          <div className="w-16 h-16 sm:w-32 sm:h-24 rounded-xl overflow-hidden bg-[#111521] border border-[#343f5a] shrink-0 relative">
            <img
              src={selectedDungeon.backgroundImage}
              alt={`${selectedDungeon.name} preview`}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${selectedUnlocked ? '' : 'grayscale opacity-50'}`}
            />
            {selectedDungeon.backdropTint && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ backgroundColor: selectedDungeon.backdropTint }}
              />
            )}
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold text-amber-300">
              <span>
                Realm {selectedGlobalIndex + 1}/{DUNGEONS.length}
              </span>
              <span className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={selectedGlobalIndex <= 0}
                  onClick={() => handleStepRealm(-1)}
                  aria-label="Previous realm"
                  className="p-1 rounded bg-[#252d42] border border-[#3a4563] text-amber-200 disabled:opacity-35 hover:bg-[#313b56] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={selectedGlobalIndex >= DUNGEONS.length - 1}
                  onClick={() => handleStepRealm(1)}
                  aria-label="Next realm"
                  className="p-1 rounded bg-[#252d42] border border-[#3a4563] text-amber-200 disabled:opacity-35 hover:bg-[#313b56] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </span>
              <span aria-hidden="true">·</span>
              <span>{DIFFICULTY_LABEL[selectedDungeon.difficulty]}</span>
              {selectedCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-300 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Cleared
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#fdf7e7] truncate">
              {selectedDungeon.name}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl line-clamp-1 sm:line-clamp-none">
              {selectedDungeon.description}
            </p>

            <div className="text-[11px] sm:text-xs font-mono-num text-slate-300">
              Boss: {bossTemplate.name} ({scaledBossHp} HP) · +{scaledGold} Gold · +{scaledXp} XP
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2.5 shrink-0 lg:min-w-[250px]">
          <div className="flex items-center justify-between sm:justify-start lg:flex-col lg:items-end gap-2 lg:gap-1">
            <div className="text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Difficulty</span>
            </div>
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#121724] border border-[#2f3850]"
              role="group"
              aria-label="Battle Difficulty Mode"
            >
              {(['normal', 'heroic', 'nightmare'] as const).map((tierId) => {
                const cfg = CHALLENGE_TIERS[tierId];
                const active = activeTierId === tierId;
                return (
                  <button
                    key={tierId}
                    type="button"
                    onClick={() => onChangeChallengeTier(tierId)}
                    title={cfg.tagline}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                      active
                        ? tierId === 'nightmare'
                          ? 'bg-rose-500 text-white'
                          : tierId === 'heroic'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:text-white hover:bg-[#1e263a]'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedUnlocked ? (
            <button
              type="button"
              onClick={() => onEnterDungeon(selectedDungeon.id)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl rpg-btn-gold active:scale-[0.98] font-bold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <Swords className="w-5 h-5" />
              <span>{selectedCompleted ? 'Replay Dungeon' : 'Enter Dungeon'}</span>
            </button>
          ) : (
            <div className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#252c3f] border border-[#38435e] text-slate-300 text-xs sm:text-sm font-semibold text-center min-h-[44px]">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Clear {DUNGEONS[selectedGlobalIndex - 1]?.name ?? 'previous realm'} to unlock
              </span>
            </div>
          )}

          <div className="hidden lg:inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Compass className="w-3.5 h-3.5" />
            <span>{activeTier.tagline}</span>
          </div>
        </div>
      </section>

      {/* 50-Continent Selector Strip */}
      <div className="space-y-2">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Continents"
        >
          {CONTINENTS.map((cont) => {
            const realms = DUNGEONS.filter((d) => d.continentId === cont.id);
            const clearedInCont = realms.filter((d) => save.completedDungeonIds.includes(d.id)).length;
            const unlockedInCont = realms.some((d) => isDungeonUnlocked(d, save));
            const isActive = cont.id === activeContinent.id;
            const thumbSrc = CONTINENT_MAP_IMAGES[cont.id] ?? realms[0]?.backgroundImage;
            const thumbSpec: ContinentMapVisualSpec | undefined =
              CONTINENT_MAP_VISUAL_SPECS[cont.id] ??
              (thumbSrc ? { src: thumbSrc, zoom: 1.04 } : undefined);

            return (
              <button
                key={cont.id}
                ref={(el) => {
                  continentTabRefs.current[cont.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectContinent(cont.id)}
                className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer shrink-0 flex items-center gap-2.5 ${
                  isActive
                    ? 'rpg-btn-gold shadow-md'
                    : unlockedInCont
                      ? 'rpg-btn-iron text-slate-100'
                      : 'bg-[#121620] border-[#262d3d] text-slate-400 hover:text-slate-200'
                }`}
              >
                {thumbSpec && (
                  <div
                    className="relative w-8 h-8 rounded-lg overflow-hidden border border-black/30 shrink-0"
                    style={{
                      background: `linear-gradient(180deg, ${cont.seaTopColor}, ${cont.seaBottomColor})`,
                    }}
                  >
                    <div
                      className="overflow-hidden"
                      style={{ position: 'absolute', top: 0, bottom: 0, left: '-38.89%', width: '177.78%' }}
                    >
                      <ContinentMapArtwork
                        spec={thumbSpec}
                        filter={CONTINENT_MAP_ATMOSPHERE[cont.id]?.filter}
                        alt=""
                        grayscale={!unlockedInCont && !isActive}
                        applyClip={false}
                      />
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap">
                    <span>
                      {cont.order}. {cont.name}
                    </span>
                    {!unlockedInCont && <Lock className="w-3 h-3 opacity-75" />}
                  </div>
                  <div
                    className={`text-[10px] font-mono-num ${
                      isActive ? 'text-slate-900 font-bold' : 'text-slate-400'
                    }`}
                  >
                    {clearedInCont}/{realms.length} Realms · {cont.difficultyLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Continent Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-lg font-bold text-amber-200">
              Continent {activeContinent.order}: {activeContinent.name}
            </span>
            {CONTINENT_MAP_VISUAL_SPECS[activeContinent.id]?.storyChapter && (() => {
              const chapter = CONTINENT_MAP_VISUAL_SPECS[activeContinent.id].storyChapter!;
              const isLight = chapter.mode === 'light';
              return (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide ${
                    isLight
                      ? 'bg-amber-950/75 border-amber-400/50 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.18)]'
                      : 'bg-indigo-950/85 border-indigo-400/50 text-indigo-200 shadow-[0_0_12px_rgba(129,140,248,0.22)]'
                  }`}
                >
                  {isLight ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-indigo-300" />}
                  {chapter.label}
                </span>
              );
            })()}
            <span className="text-slate-400 text-sm hidden sm:inline">
              — {activeContinent.description}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Jump to Continent"
              value={activeContinent.id}
              onChange={(e) => handleSelectContinent(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg rpg-btn-iron text-xs font-semibold text-amber-100 bg-[#181e2c] border border-[#3a4563] cursor-pointer max-w-[210px]"
            >
              {CONTINENTS.map((cont) => (
                <option key={cont.id} value={cont.id} className="bg-[#141925] text-slate-100">
                  {cont.order}. {cont.name} ({cont.difficultyLabel})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={continentIndex <= 0}
              onClick={() => continentIndex > 0 && handleSelectContinent(CONTINENTS[continentIndex - 1].id)}
              aria-label="Previous continent"
              className="p-1.5 rounded-lg bg-[#1c2231] border border-[#2f3850] text-slate-200 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={continentIndex >= CONTINENTS.length - 1}
              onClick={() =>
                continentIndex < CONTINENTS.length - 1 &&
                handleSelectContinent(CONTINENTS[continentIndex + 1].id)
              }
              aria-label="Next continent"
              className="p-1.5 rounded-lg bg-[#1c2231] border border-[#2f3850] text-slate-200 disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Painted Cartography Map for Active Continent (Smaller on mobile) */}
      <div className="w-full max-w-[350px] sm:max-w-[840px] mx-auto rounded-2xl overflow-hidden border-2 sm:border-4 border-[#6d502f] shadow-[0_14px_34px_rgba(0,0,0,0.62)] bg-[#141923]">
        <div className="relative w-full aspect-[16/9]">
          {/* Ocean / Sea Depth Gradient tailored to Active Continent */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                activeContinent.id === 'infernal_caldera'
                  ? 'radial-gradient(circle at 51% 50%, rgba(249, 115, 22, 0.72) 0%, rgba(185, 28, 28, 0.55) 22%, rgba(28, 13, 14, 0.96) 54%, #11090c 100%)'
                  : activeContinent.id === 'celestial_expanse'
                    ? 'radial-gradient(circle at 50% 49%, rgba(99, 102, 241, 0.35) 0%, rgba(49, 46, 129, 0.42) 34%, #0b0c22 72%, #050614 100%)'
                    : `radial-gradient(circle at 50% 45%, ${activeContinent.seaTopColor} 0%, ${activeContinent.seaBottomColor} 78%, #0a0e18 100%)`,
            }}
          />

          {/* Per-Continent Cartography Base Artwork (with bespoke landmass silhouette masks & crops) */}
          {(() => {
            const activeSpec: ContinentMapVisualSpec =
              CONTINENT_MAP_VISUAL_SPECS[activeContinent.id] ?? {
                src: CONTINENT_MAP_IMAGES[activeContinent.id] ?? WORLD_CONTINENT_MAP_IMAGE,
                zoom: 1.04,
              };
            return (
              <ContinentMapArtwork
                spec={activeSpec}
                filter={CONTINENT_MAP_ATMOSPHERE[activeContinent.id]?.filter}
                alt={`${activeContinent.name} cartography map`}
                applyClip={true}
              />
            );
          })()}

          {/* Per-Continent Biome Atmospheric Lighting Overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                CONTINENT_MAP_ATMOSPHERE[activeContinent.id]?.tint ??
                'radial-gradient(circle at 50% 50%, transparent, rgba(0,0,0,0.35))',
            }}
          />

          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <clipPath id="caldera-ring-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.08 0.50 C 0.07 0.28 0.18 0.12 0.36 0.10 C 0.52 0.08 0.69 0.10 0.82 0.20 C 0.93 0.29 0.95 0.51 0.89 0.69 C 0.83 0.86 0.66 0.94 0.48 0.93 C 0.29 0.92 0.13 0.82 0.10 0.66 L 0.25 0.60 C 0.27 0.72 0.37 0.79 0.50 0.80 C 0.63 0.80 0.74 0.72 0.77 0.58 C 0.79 0.42 0.71 0.26 0.55 0.23 C 0.39 0.20 0.26 0.29 0.23 0.44 Z M 0.35 0.49 C 0.35 0.38 0.44 0.33 0.53 0.35 C 0.61 0.37 0.63 0.48 0.60 0.58 C 0.57 0.66 0.45 0.68 0.38 0.61 Z" />
              </clipPath>
              <clipPath id="celestial-constellation-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.07 0.34 C 0.10 0.24 0.21 0.25 0.22 0.37 C 0.23 0.48 0.11 0.52 0.07 0.34 Z M 0.10 0.69 C 0.13 0.58 0.25 0.60 0.27 0.73 C 0.28 0.84 0.14 0.84 0.10 0.69 Z M 0.24 0.18 C 0.28 0.09 0.39 0.12 0.38 0.24 C 0.36 0.33 0.23 0.30 0.24 0.18 Z M 0.42 0.12 C 0.46 0.05 0.56 0.05 0.58 0.15 C 0.60 0.24 0.45 0.27 0.42 0.12 Z M 0.62 0.17 C 0.67 0.08 0.79 0.13 0.77 0.25 C 0.75 0.33 0.62 0.31 0.62 0.17 Z M 0.78 0.35 C 0.82 0.24 0.94 0.27 0.93 0.41 C 0.92 0.51 0.79 0.50 0.78 0.35 Z M 0.74 0.68 C 0.79 0.58 0.91 0.62 0.89 0.76 C 0.87 0.86 0.74 0.82 0.74 0.68 Z M 0.59 0.82 C 0.63 0.73 0.74 0.75 0.72 0.87 C 0.70 0.94 0.58 0.91 0.59 0.82 Z M 0.26 0.83 C 0.30 0.74 0.41 0.76 0.40 0.88 C 0.38 0.95 0.25 0.92 0.26 0.83 Z M 0.33 0.49 C 0.36 0.37 0.64 0.36 0.67 0.50 C 0.69 0.63 0.32 0.64 0.33 0.49 Z" />
              </clipPath>
              <clipPath id="twin-continents-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.06 0.26 C 0.09 0.12 0.24 0.08 0.38 0.14 C 0.47 0.18 0.48 0.36 0.44 0.54 C 0.40 0.72 0.43 0.88 0.28 0.91 C 0.12 0.93 0.05 0.77 0.06 0.54 Z M 0.54 0.12 C 0.68 0.07 0.86 0.10 0.92 0.26 C 0.97 0.44 0.93 0.76 0.82 0.88 C 0.68 0.95 0.53 0.84 0.52 0.65 C 0.50 0.44 0.48 0.20 0.54 0.12 Z" />
              </clipPath>
              <clipPath id="crescent-bay-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.06 0.34 C 0.09 0.14 0.28 0.07 0.52 0.08 C 0.76 0.09 0.92 0.20 0.94 0.44 C 0.95 0.68 0.86 0.88 0.70 0.89 C 0.58 0.89 0.65 0.68 0.54 0.60 C 0.43 0.52 0.36 0.68 0.26 0.82 C 0.12 0.88 0.05 0.62 0.06 0.34 Z M 0.36 0.76 C 0.42 0.68 0.56 0.69 0.58 0.80 C 0.60 0.90 0.44 0.94 0.36 0.86 Z" />
              </clipPath>
              <clipPath id="archipelago-chain-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.06 0.28 C 0.11 0.12 0.28 0.10 0.34 0.24 C 0.38 0.36 0.24 0.48 0.11 0.44 Z M 0.08 0.66 C 0.13 0.52 0.30 0.52 0.35 0.68 C 0.38 0.82 0.22 0.92 0.10 0.84 Z M 0.36 0.42 C 0.42 0.22 0.62 0.18 0.68 0.36 C 0.73 0.56 0.62 0.84 0.44 0.82 C 0.31 0.78 0.31 0.56 0.36 0.42 Z M 0.68 0.16 C 0.76 0.08 0.92 0.14 0.93 0.32 C 0.94 0.48 0.76 0.50 0.68 0.34 Z M 0.67 0.66 C 0.75 0.54 0.92 0.58 0.93 0.76 C 0.94 0.90 0.74 0.94 0.66 0.82 Z" />
              </clipPath>
              <clipPath id="dragon-spine-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.06 0.72 C 0.05 0.54 0.16 0.44 0.28 0.36 C 0.40 0.28 0.49 0.12 0.68 0.09 C 0.84 0.07 0.94 0.18 0.93 0.34 C 0.91 0.52 0.76 0.58 0.62 0.66 C 0.48 0.74 0.38 0.91 0.20 0.91 C 0.09 0.91 0.07 0.82 0.06 0.72 Z M 0.10 0.18 C 0.14 0.09 0.29 0.10 0.31 0.22 C 0.32 0.32 0.14 0.35 0.10 0.18 Z M 0.66 0.74 C 0.72 0.64 0.88 0.66 0.90 0.78 C 0.91 0.90 0.72 0.93 0.66 0.82 Z" />
              </clipPath>
              <clipPath id="fjord-peninsula-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.08 0.14 C 0.18 0.07 0.30 0.18 0.34 0.26 C 0.38 0.14 0.50 0.08 0.60 0.18 C 0.68 0.26 0.74 0.10 0.86 0.14 C 0.95 0.18 0.95 0.42 0.88 0.62 C 0.82 0.82 0.68 0.92 0.48 0.90 C 0.30 0.88 0.16 0.86 0.10 0.70 C 0.05 0.54 0.03 0.24 0.08 0.14 Z" />
              </clipPath>
              <clipPath id="crown-atoll-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.07 0.32 C 0.10 0.12 0.28 0.07 0.50 0.08 C 0.72 0.09 0.90 0.14 0.93 0.36 C 0.95 0.52 0.82 0.60 0.68 0.58 C 0.54 0.56 0.44 0.56 0.30 0.58 C 0.16 0.60 0.05 0.50 0.07 0.32 Z M 0.09 0.72 C 0.14 0.62 0.30 0.64 0.32 0.78 C 0.34 0.90 0.14 0.92 0.09 0.72 Z M 0.38 0.70 C 0.44 0.60 0.60 0.62 0.62 0.78 C 0.64 0.91 0.42 0.93 0.38 0.78 Z M 0.68 0.72 C 0.74 0.62 0.90 0.64 0.91 0.78 C 0.92 0.91 0.72 0.92 0.68 0.78 Z" />
              </clipPath>
            </defs>
          </svg>

          {/* Subtle Inner Brass/Ink Map Frame, Custom Landmass Overlays & Progression Trail Lines */}
          <svg
            viewBox="0 0 1000 560"
            className="relative z-[1] w-full h-full block select-none pointer-events-none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Caldera glowing magma shore outline for C8 */}
            {activeContinent.id === 'infernal_caldera' && (
              <g>
                <ellipse
                  cx="500"
                  cy="280"
                  rx="268"
                  ry="165"
                  fill="none"
                  stroke="rgba(251, 146, 60, 0.42)"
                  strokeWidth="3"
                  strokeDasharray="14 8"
                />
                <ellipse
                  cx="500"
                  cy="280"
                  rx="126"
                  ry="92"
                  fill="none"
                  stroke="rgba(249, 115, 22, 0.55)"
                  strokeWidth="2.5"
                />
                <path
                  d="M 245 278 Q 315 266 378 282 M 618 278 Q 690 264 765 274"
                  stroke="rgba(251, 191, 36, 0.65)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Celestial astrolabe orbital rings & star constellation lines for C9 */}
            {activeContinent.id === 'celestial_expanse' && (
              <g>
                <circle cx="500" cy="276" r="222" fill="none" stroke="rgba(250, 204, 21, 0.28)" strokeWidth="1.6" strokeDasharray="6 8" />
                <circle cx="500" cy="276" r="165" fill="none" stroke="rgba(167, 139, 250, 0.34)" strokeWidth="1.5" />
                <circle cx="500" cy="276" r="88" fill="none" stroke="rgba(250, 204, 21, 0.45)" strokeWidth="2" strokeDasharray="12 6" />
                <circle cx="115" cy="95" r="2" fill="#fef08a" opacity="0.8" />
                <circle cx="890" cy="82" r="2.2" fill="#bae6fd" opacity="0.85" />
                <circle cx="915" cy="480" r="2" fill="#fef08a" opacity="0.75" />
                <circle cx="85" cy="472" r="1.8" fill="#e9d5ff" opacity="0.8" />
                <circle cx="430" cy="45" r="1.6" fill="#ffffff" opacity="0.75" />
                <circle cx="590" cy="512" r="1.8" fill="#fef08a" opacity="0.7" />
              </g>
            )}

            <rect
              x="16"
              y="16"
              width="968"
              height="528"
              rx="8"
              fill="none"
              stroke="rgba(253, 230, 138, 0.36)"
              strokeWidth="2.5"
            />

            {/* Progression Lines Between Realms on This Continent */}
            {continentRealms.slice(0, -1).map((fromRealm, idx) => {
              const toRealm = continentRealms[idx + 1];
              const unlocked = isDungeonUnlocked(toRealm, save);
              const fromCleared = save.completedDungeonIds.includes(fromRealm.id);
              const dx = Math.abs(toRealm.mapCoord.x - fromRealm.mapCoord.x);
              const dy = Math.abs(toRealm.mapCoord.y - fromRealm.mapCoord.y);
              let midX = (fromRealm.mapCoord.x + toRealm.mapCoord.x) / 2;
              let midY = (fromRealm.mapCoord.y + toRealm.mapCoord.y) / 2;
              if (dy > dx) {
                midX += fromRealm.mapCoord.x > 500 ? 36 : -36;
              } else {
                midY += idx % 2 === 0 ? -24 : 24;
              }
              const d = `M ${fromRealm.mapCoord.x} ${fromRealm.mapCoord.y} Q ${midX} ${midY} ${toRealm.mapCoord.x} ${toRealm.mapCoord.y}`;

              return (
                <g key={`${fromRealm.id}_${toRealm.id}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(18, 12, 8, 0.72)"
                    strokeWidth={unlocked ? 8.5 : 5}
                    strokeLinecap="round"
                    strokeDasharray={unlocked ? undefined : '7 8'}
                  />
                  {unlocked ? (
                    <path
                      d={d}
                      fill="none"
                      stroke={fromCleared ? '#34d399' : '#fbbf24'}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray="10 6"
                    />
                  ) : (
                    <path
                      d={d}
                      fill="none"
                      stroke="rgba(226, 212, 183, 0.45)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="7 8"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive Realistic Realm Medallion Nodes for Active Continent */}
          {continentRealms.map((dungeon) => {
            const globalIdx = DUNGEONS.findIndex((d) => d.id === dungeon.id);
            const unlocked = isDungeonUnlocked(dungeon, save);
            const completed = save.completedDungeonIds.includes(dungeon.id);
            const isSelected = selectedDungeon.id === dungeon.id;

            return (
              <div
                key={dungeon.id}
                style={{
                  left: `${(dungeon.mapCoord.x / 1000) * 100}%`,
                  top: `${(dungeon.mapCoord.y / 560) * 100}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center ${
                  isSelected ? 'z-20' : 'z-10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedDungeonId(dungeon.id)}
                  aria-label={`Select ${dungeon.name} (Realm ${globalIdx + 1}, ${DIFFICULTY_LABEL[dungeon.difficulty]}${completed ? ', Cleared' : unlocked ? ', Unlocked' : ', Locked'})`}
                  className={`relative w-7 h-7 sm:w-14 sm:h-14 rounded-full flex items-center justify-center border-2 sm:border-[3px] transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 bg-[#171c29] ${
                    isSelected
                      ? 'scale-115 ring-2 sm:ring-4 ring-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.85)]'
                      : 'hover:scale-108 shadow-[0_6px_16px_rgba(0,0,0,0.65)]'
                  } ${
                    completed
                      ? 'border-emerald-400'
                      : unlocked
                        ? 'border-amber-400'
                        : 'border-[#736452]'
                  }`}
                >
                  <div className="w-full h-full rounded-full overflow-hidden relative">
                    <img
                      src={dungeon.backgroundImage}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale brightness-75 opacity-70'}`}
                    />
                    {dungeon.backdropTint && (
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{ backgroundColor: dungeon.backdropTint }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />
                    <div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{ boxShadow: 'inset 0 2px 5px rgba(255,228,168,0.28), inset 0 -3px 6px rgba(0,0,0,0.6)' }}
                    />
                  </div>

                  {completed && (
                    <span
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center border border-[#0e1522] sm:border-2 shadow"
                      aria-hidden="true"
                    >
                      <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    </span>
                  )}
                  {!unlocked && (
                    <span
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#241e18] text-amber-200 flex items-center justify-center border border-[#a89070] sm:border-2 shadow"
                      aria-hidden="true"
                    >
                      <Lock className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDungeonId(dungeon.id)}
                  className={`mt-0.5 sm:mt-1 px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-[11px] font-bold max-w-[110px] sm:max-w-[148px] truncate shadow-md border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1a130b]/95 text-amber-200 border-amber-400'
                      : 'bg-[#17120c]/88 text-[#fdf2d6] border-[#785c3b] hover:bg-[#2a1f14]'
                  }`}
                >
                  <span className="sm:hidden">
                    {isSelected ? `${globalIdx + 1}. ${dungeon.name}` : globalIdx + 1}
                  </span>
                  <span className="hidden sm:inline">
                    {globalIdx + 1}. {dungeon.name}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Party / Manage Party Bar (Placed below map) */}
      <section
        className="w-full max-w-[840px] mx-auto flex items-center justify-between gap-3 sm:gap-4 rpg-hud-plate rounded-xl p-3 sm:p-4"
        aria-label="Active Party Summary"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center -space-x-2 shrink-0">
            {save.activePartyIds.map((heroId) => {
              const tpl = getHeroTemplate(heroId);
              if (!tpl) return null;
              return (
                <div
                  key={heroId}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#121622] border-2 border-[#a88246]/65 overflow-hidden flex items-center justify-center shadow"
                  title={tpl.name}
                >
                  <HeroIllustration heroClass={tpl.heroClass} className="w-9 h-9 sm:w-10 sm:h-10" />
                </div>
              );
            })}
          </div>
          <div className="text-xs sm:text-sm min-w-0">
            <div className="font-semibold text-amber-100 truncate">
              Active Party ({save.activePartyIds.length}/3)
            </div>
            <div className="text-[11px] sm:text-xs text-slate-300 font-mono-num">
              Total ATK:{' '}
              {save.activePartyIds.reduce((sum, id) => {
                const h = save.heroes[id];
                return sum + (h ? computeHeroStats(h, save.inventory).attack : 0);
              }, 0)}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenParty}
          className="px-4 py-2.5 rounded-lg rpg-btn-iron text-xs sm:text-sm font-bold text-amber-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
        >
          Manage Party
        </button>
      </section>
    </div>
  );
};
