import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock, Sparkles, UserPlus, Users } from 'lucide-react';
import {
  HERO_TEMPLATES,
  TAVERN_HALL_IMAGE,
  TAVERN_SANCTUARY_IMAGE,
} from '../game/data';
import { computeHeroStats } from '../game/engine';
import { GameSaveState, HeroTemplate } from '../game/types';
import { HeroIllustration } from './art/HeroIllustration';
import { ItemIllustration } from './art/ItemIllustration';

interface TavernScreenProps {
  save: GameSaveState;
  onRecruitHero: (heroId: string) => void;
  onTogglePartyMember?: (heroId: string) => void;
}

type TavernWingId =
  | 'hearth'
  | 'banquet'
  | 'balcony'
  | 'courtyard'
  | 'sanctuary'
  | 'moonlit_annex'
  | 'crimson_hall'
  | 'astral_pavilion'
  | 'lexicon_throne';

interface TavernWingMeta {
  id: TavernWingId;
  label: string;
  tagline: string;
  backdropImage: string;
  imageFilter: string;
  ambientOverlay: string;
  heroIds: string[];
}

const TAVERN_WINGS: TavernWingMeta[] = [
  {
    id: 'hearth',
    label: 'Main Hearth Hall',
    tagline: 'Starter companions & early guild recruits (0–240g)',
    backdropImage: TAVERN_HALL_IMAGE,
    imageFilter: 'saturate(1.06) brightness(0.95)',
    ambientOverlay:
      'radial-gradient(circle at 80% 28%, rgba(251, 146, 60, 0.22), rgba(14, 10, 8, 0.34))',
    heroIds: ['warrior', 'archer', 'mage', 'cleric', 'rogue', 'paladin'],
  },
  {
    id: 'banquet',
    label: 'Guild Banquet Wing',
    tagline: 'Seasoned minstrels, scouts, druids & berserkers (290–660g)',
    backdropImage: TAVERN_HALL_IMAGE,
    imageFilter: 'sepia(0.18) hue-rotate(-10deg) saturate(1.16) brightness(0.90)',
    ambientOverlay:
      'radial-gradient(circle at 50% 40%, rgba(234, 88, 12, 0.18), rgba(20, 12, 16, 0.42))',
    heroIds: ['bard', 'ranger', 'monk', 'druid', 'berserker', 'alchemist'],
  },
  {
    id: 'balcony',
    label: 'Starlight Balcony',
    tagline: 'Veteran champions of Stormcrown & Sky Cities (780–1,550g)',
    backdropImage: TAVERN_HALL_IMAGE,
    imageFilter: 'hue-rotate(195deg) saturate(0.92) brightness(0.84) contrast(1.06)',
    ambientOverlay:
      'radial-gradient(circle at 50% 25%, rgba(99, 102, 241, 0.22), rgba(12, 14, 34, 0.50))',
    heroIds: ['valkyrie', 'spellblade', 'dragoon', 'warden', 'sage', 'chronomancer'],
  },
  {
    id: 'courtyard',
    label: 'Sunlit Courtyard',
    tagline: 'Elite cavaliers, elementalists, corsairs & blademasters (1,800–3,600g)',
    backdropImage: TAVERN_SANCTUARY_IMAGE,
    imageFilter: 'sepia(0.22) saturate(1.18) brightness(0.98)',
    ambientOverlay:
      'radial-gradient(circle at 52% 24%, rgba(251, 191, 36, 0.20), rgba(18, 22, 18, 0.36))',
    heroIds: ['cavalier', 'pyromancer', 'frostweaver', 'shaman', 'corsair', 'blademaster'],
  },
  {
    id: 'sanctuary',
    label: 'Celestial Sanctuary',
    tagline: 'Mythic archons & starlit guardians (4,200–8,500g)',
    backdropImage: TAVERN_SANCTUARY_IMAGE,
    imageFilter: 'hue-rotate(210deg) saturate(1.12) brightness(0.86) contrast(1.08)',
    ambientOverlay:
      'radial-gradient(circle at 50% 22%, rgba(56, 189, 248, 0.22), rgba(14, 12, 38, 0.52))',
    heroIds: ['astromancer', 'automaton', 'sunknight', 'stormcaller', 'moonkeeper', 'archon'],
  },
  {
    id: 'moonlit_annex',
    label: 'Moonlit Guild Annex',
    tagline: 'Shinobi, dragon knights, beast tamers & artificers (9,800–16,400g)',
    backdropImage: TAVERN_HALL_IMAGE,
    imageFilter: 'hue-rotate(165deg) saturate(1.08) brightness(0.84) contrast(1.08)',
    ambientOverlay:
      'radial-gradient(circle at 60% 26%, rgba(96, 165, 250, 0.22), rgba(10, 14, 34, 0.48))',
    heroIds: ['shadow_ninja', 'dragon_knight', 'beast_tamer', 'star_oracle', 'artificer'],
  },
  {
    id: 'crimson_hall',
    label: 'Crimson War Hall',
    tagline: 'Wind samurai, boreal shieldmaidens & runesmiths (18,500–28,500g)',
    backdropImage: TAVERN_HALL_IMAGE,
    imageFilter: 'sepia(0.32) hue-rotate(-20deg) saturate(1.32) brightness(0.88) contrast(1.10)',
    ambientOverlay:
      'radial-gradient(circle at 72% 30%, rgba(244, 63, 94, 0.24), rgba(24, 10, 14, 0.46))',
    heroIds: ['wind_samurai', 'frost_valkyr', 'sun_priestess', 'rune_smith', 'thorn_warden'],
  },
  {
    id: 'astral_pavilion',
    label: 'Astral Vanguard',
    tagline: 'Tidecallers, scarlet witches, riftwalkers & maestros (31,500–45,500g)',
    backdropImage: TAVERN_SANCTUARY_IMAGE,
    imageFilter: 'hue-rotate(245deg) saturate(1.22) brightness(0.86) contrast(1.10)',
    ambientOverlay:
      'radial-gradient(circle at 50% 25%, rgba(192, 132, 252, 0.24), rgba(14, 10, 36, 0.50))',
    heroIds: ['tide_caller', 'ember_witch', 'sky_paladin', 'void_walker', 'lute_maestro'],
  },
  {
    id: 'lexicon_throne',
    label: 'Grand Lexicon Throne',
    tagline: 'Sovereign legends of the 50 Continents (49,500–72,000g)',
    backdropImage: TAVERN_SANCTUARY_IMAGE,
    imageFilter: 'sepia(0.20) saturate(1.28) brightness(0.94) contrast(1.10)',
    ambientOverlay:
      'radial-gradient(circle at 50% 22%, rgba(250, 204, 21, 0.26), rgba(22, 14, 34, 0.42))',
    heroIds: ['crystal_mage', 'iron_juggernaut', 'desert_nomad', 'aurora_archer', 'lexicon_emperor'],
  },
];

interface TavernSpot {
  xPct: number;
  yPct: number;
}

// 6 well-spaced positions per room matching bar/hearth/tables
const WING_SLOT_COORDS: TavernSpot[] = [
  { xPct: 16, yPct: 44 },
  { xPct: 26, yPct: 80 },
  { xPct: 47, yPct: 44 },
  { xPct: 57, yPct: 80 },
  { xPct: 86, yPct: 80 },
  { xPct: 81, yPct: 44 },
];

export const TavernScreen: React.FC<TavernScreenProps> = ({
  save,
  onRecruitHero,
  onTogglePartyMember,
}) => {
  const [activeWingId, setActiveWingId] = useState<TavernWingId>('hearth');
  const [selectedHero, setSelectedHero] = useState<HeroTemplate | null>(null);
  const [justRecruitedName, setJustRecruitedName] = useState<string | null>(null);

  const activeWingIndex = TAVERN_WINGS.findIndex((w) => w.id === activeWingId);
  const activeWing = TAVERN_WINGS[activeWingIndex >= 0 ? activeWingIndex : 0];
  const wingHeroes = activeWing.heroIds
    .map((id) => HERO_TEMPLATES.find((h) => h.id === id))
    .filter((h): h is HeroTemplate => Boolean(h));

  const handleConfirmRecruit = () => {
    if (!selectedHero) return;
    if (save.gold < selectedHero.recruitCost) return;
    onRecruitHero(selectedHero.id);
    setJustRecruitedName(selectedHero.name);
    setSelectedHero(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#2b3245]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#fdf7e7] mb-1.5">
            The Lantern Tavern
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Explore {TAVERN_WINGS.length} tavern halls to meet {HERO_TEMPLATES.length} heroes. Click any adventurer with a gold price tag to inspect their skills and recruit them!
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl rpg-hud-plate text-sm font-semibold text-amber-200 shrink-0">
          <Users className="w-4 h-4 text-amber-400" />
          <span>
            Recruited: {Object.values(save.heroes).filter((h) => h.unlocked).length} / {HERO_TEMPLATES.length}
          </span>
        </div>
      </div>

      {/* Tavern Hall Selector Dropdown */}
      <div className="flex flex-col items-center justify-center gap-2 text-center">
        <div className="flex items-center justify-center gap-2 w-full max-w-md">
          <button
            type="button"
            disabled={activeWingIndex <= 0}
            onClick={() =>
              activeWingIndex > 0 && setActiveWingId(TAVERN_WINGS[activeWingIndex - 1].id)
            }
            aria-label="Previous tavern hall"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#1c2231] border border-[#2f3850] text-slate-200 disabled:opacity-35 hover:bg-[#252d42] cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            aria-label="Tavern Halls"
            value={activeWing.id}
            onChange={(e) => setActiveWingId(e.target.value as TavernWingId)}
            className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl rpg-hud-plate text-xs sm:text-sm font-bold text-amber-100 bg-[#181e2c] border border-[#4a3b26] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {TAVERN_WINGS.map((wing, idx) => {
              const recruitedInWing = wing.heroIds.filter((id) => save.heroes[id]?.unlocked).length;
              return (
                <option key={wing.id} value={wing.id} className="bg-[#141925] text-slate-100">
                  {idx + 1}. {wing.label} ({recruitedInWing}/{wing.heroIds.length})
                </option>
              );
            })}
          </select>

          <button
            type="button"
            disabled={activeWingIndex >= TAVERN_WINGS.length - 1}
            onClick={() =>
              activeWingIndex < TAVERN_WINGS.length - 1 &&
              setActiveWingId(TAVERN_WINGS[activeWingIndex + 1].id)
            }
            aria-label="Next tavern hall"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#1c2231] border border-[#2f3850] text-slate-200 disabled:opacity-35 hover:bg-[#252d42] cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs sm:text-sm text-slate-300">{activeWing.tagline}</div>
      </div>

      {justRecruitedName && (
        <div className="p-4 rounded-xl bg-emerald-950/75 border border-emerald-400/45 flex items-center gap-3 text-emerald-100">
          <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
          <span className="text-sm font-medium">
            Welcome to the guild! <strong>{justRecruitedName}</strong> joined your roster.
          </span>
        </div>
      )}

      {/* Interactive Painted 3/4 Perspective Fantasy Tavern Interior */}
      <div className="relative w-full max-w-[920px] mx-auto rounded-2xl overflow-x-auto overflow-y-hidden border-4 border-[#634427] shadow-[0_20px_44px_rgba(0,0,0,0.65)] bg-[#221710]">
        <div className="relative w-full min-w-[680px] aspect-[16/10]">
          <img
            src={activeWing.backdropImage}
            alt={`${activeWing.label} fantasy tavern interior`}
            referrerPolicy="no-referrer"
            style={{ filter: activeWing.imageFilter }}
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />

          {/* Warm Hearth / Celestial Atmosphere Scrim */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: activeWing.ambientOverlay }}
          />
          <div
            className="absolute inset-0 pointer-events-none border-[6px] border-[#291a0f]/55 rounded-xl"
            aria-hidden="true"
          />

          {/* Interactive Heroes Placed Naturally Inside This Tavern Wing */}
          {wingHeroes.map((tpl, index) => {
            const heroSave = save.heroes[tpl.id];
            const unlocked = Boolean(heroSave?.unlocked);
            const inParty = save.activePartyIds.includes(tpl.id);
            const canAfford = save.gold >= tpl.recruitCost;
            const spot = WING_SLOT_COORDS[index] ?? { xPct: 50, yPct: 50 };

            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedHero(tpl)}
                style={{
                  left: `${spot.xPct}%`,
                  top: `${spot.yPct}%`,
                }}
                aria-label={
                  unlocked
                    ? `Inspect ${tpl.name} (${inParty ? 'In Active Party' : 'Recruited'})`
                    : `Inspect ${tpl.name} — Recruit for ${tpl.recruitCost} Gold`
                }
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 rounded-2xl p-1 transition-transform duration-150 hover:scale-108 z-10"
              >
                {!unlocked ? (
                  <div
                    className={`mb-0.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border shadow-[0_6px_14px_rgba(0,0,0,0.65)] text-xs font-extrabold whitespace-nowrap transition-all ${
                      canAfford
                        ? 'rpg-btn-gold text-[#1d1204]'
                        : 'rpg-hud-plate border-slate-500/70 text-slate-200'
                    }`}
                  >
                    <ItemIllustration iconId="gold" className="w-4 h-4 rounded-sm" />
                    <span className="font-mono-num">{tpl.recruitCost}</span>
                  </div>
                ) : (
                  <div
                    className={`mb-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold whitespace-nowrap shadow-[0_4px_10px_rgba(0,0,0,0.6)] ${
                      inParty
                        ? 'bg-gradient-to-b from-emerald-800 to-emerald-950 border-emerald-400/65 text-emerald-100'
                        : 'rpg-hud-plate border-sky-400/55 text-sky-100'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{inParty ? 'In Party' : 'Guild'}</span>
                  </div>
                )}

                <div className="relative flex flex-col items-center">
                  <div
                    className="w-12 sm:w-16 h-3 bg-black/55 rounded-full blur-[2px] absolute -bottom-1 pointer-events-none"
                    aria-hidden="true"
                  />
                  <HeroIllustration
                    heroClass={tpl.heroClass}
                    className="relative w-12 h-12 sm:w-20 sm:h-20 drop-shadow-[0_10px_14px_rgba(0,0,0,0.72)]"
                  />
                </div>

                <span className="mt-0.5 px-2 py-0.5 rounded-md rpg-hud-plate text-[#fdf3d7] text-[9px] sm:text-xs font-bold whitespace-nowrap border-[#9d7544]/75 shadow-[0_6px_12px_rgba(0,0,0,0.7)]">
                  {tpl.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Legend Strip below Tavern */}
      <div className="rpg-inset-well rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-300">
        <div>
          Switch tavern halls above to discover all {HERO_TEMPLATES.length} adventurers, inspect their abilities, and pay gold to recruit them.
        </div>
        <div className="inline-flex items-center gap-1.5 font-mono-num text-amber-300 font-semibold">
          <ItemIllustration iconId="gold" className="w-4 h-4 rounded-sm" />
          <span>Your Gold: {save.gold}</span>
        </div>
      </div>

      {/* Character Purchase / Inspection Modal */}
      {selectedHero && (
        <div
          className="fixed inset-0 z-50 bg-[#0b0e15]/82 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tavern-hero-modal-title"
        >
          {(() => {
            const heroSave = save.heroes[selectedHero.id];
            const unlocked = Boolean(heroSave?.unlocked);
            const inParty = save.activePartyIds.includes(selectedHero.id);
            const canAfford = save.gold >= selectedHero.recruitCost;
            const stats = heroSave
              ? computeHeroStats(heroSave, save.inventory)
              : {
                  maxHp: selectedHero.baseHp,
                  attack: selectedHero.baseAttack,
                  damageReduction: 0,
                  goldBonusPct: 0,
                };

            return (
              <div className="w-full max-w-md rounded-2xl rpg-hud-plate p-6 shadow-2xl text-[#fdf7e7]">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 rounded-2xl rpg-inset-well flex items-center justify-center shrink-0">
                    <HeroIllustration heroClass={selectedHero.heroClass} className="w-18 h-18" />
                  </div>
                  <div>
                    <h2 id="tavern-hero-modal-title" className="font-display text-2xl font-bold">
                      {selectedHero.name}
                    </h2>
                    <div className="text-xs font-semibold text-amber-300">
                      {selectedHero.title} · Level {heroSave?.level ?? 1}
                    </div>
                    <div className="font-mono-num text-xs text-slate-300 mt-1">
                      HP {stats.maxHp} · ATK {stats.attack}
                      {stats.damageReduction > 0 && ` · DEF ${stats.damageReduction}`}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed mb-3">
                  {selectedHero.description}
                </p>

                <div className="p-3.5 rounded-xl rpg-inset-well text-xs text-amber-100 mb-5">
                  <strong className="text-amber-300">Special Trait:</strong> {selectedHero.specialAbility}
                </div>

                {!unlocked ? (
                  <>
                    <div className="p-3.5 rounded-xl rpg-inset-well space-y-2 mb-5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Recruitment Price</span>
                        <span className="inline-flex items-center gap-1.5 font-mono-num font-bold text-amber-300">
                          <ItemIllustration iconId="gold" className="w-5 h-5" />
                          {selectedHero.recruitCost} Gold
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Your Gold</span>
                        <span
                          className={`font-mono-num font-bold ${
                            canAfford ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {save.gold} Gold
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={handleConfirmRecruit}
                        className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-colors ${
                          canAfford
                            ? 'rpg-btn-gold cursor-pointer'
                            : 'bg-[#252c3f] text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? <UserPlus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        <span>
                          {canAfford
                            ? `Pay ${selectedHero.recruitCost} Gold & Recruit`
                            : `Need ${selectedHero.recruitCost - save.gold} More Gold`}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedHero(null)}
                        className="px-4 py-3 rounded-xl rpg-btn-iron font-semibold text-sm cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    {onTogglePartyMember && (
                      <button
                        type="button"
                        disabled={inParty && save.activePartyIds.length <= 1}
                        onClick={() => {
                          onTogglePartyMember(selectedHero.id);
                          setSelectedHero(null);
                        }}
                        className={`flex-1 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer ${
                          inParty
                            ? 'bg-emerald-950/75 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-900/75'
                            : 'rpg-btn-gold'
                        }`}
                      >
                        {inParty ? 'Remove from Active Party' : 'Add to Active Party'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedHero(null)}
                      className="px-5 py-3 rounded-xl rpg-btn-iron font-semibold text-sm cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
