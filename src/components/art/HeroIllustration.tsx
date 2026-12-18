import React, { useState } from 'react';
import { HeroClass } from '../../game/types';

interface HeroIllustrationProps {
  heroClass: HeroClass;
  incapacitated?: boolean;
  className?: string;
}

type QuadSlot = 'tl' | 'tr' | 'bl' | 'br';

const HERO_SHEETS = {
  vanguard: '/src/assets/images/heroes_vanguard_quad_1797518863109.jpg',
  skirmisher: '/src/assets/images/heroes_skirmisher_quad_1797518861708.jpg',
  mystic: '/src/assets/images/heroes_mystic_quad_1797518864089.jpg',
  legends: '/src/assets/images/heroes_legends_quad_1797520407877.jpg',
  champions: '/src/assets/images/heroes_champions_quad_1797520407966.jpg',
} as const;

interface HeroPortraitSpec {
  sheet: string;
  quad: QuadSlot;
  filter?: string;
  scale?: string;
  borderColor: string;
  glowBg: string;
  badgeText: string;
}

const QUAD_STYLES: Record<
  QuadSlot,
  { left: string; top: string; origin: string }
> = {
  tl: { left: '0%', top: '0%', origin: '25% 25%' },
  tr: { left: '-100%', top: '0%', origin: '75% 25%' },
  bl: { left: '0%', top: '-100%', origin: '25% 75%' },
  br: { left: '-100%', top: '-100%', origin: '75% 75%' },
};

const HERO_PORTRAITS: Record<HeroClass, HeroPortraitSpec> = {
  warrior: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'tl',
    filter: 'contrast(1.04) saturate(1.05)',
    borderColor: 'rgba(148, 163, 184, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.16), transparent 72%)',
    badgeText: 'KNIGHT',
  },
  archer: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'tr',
    filter: 'contrast(1.04) saturate(1.06)',
    borderColor: 'rgba(52, 211, 153, 0.5)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.18), transparent 72%)',
    badgeText: 'ARCHER',
  },
  mage: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'bl',
    filter: 'contrast(1.05) saturate(1.08)',
    borderColor: 'rgba(99, 102, 241, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(99, 102, 241, 0.2), transparent 72%)',
    badgeText: 'MAGE',
  },
  cleric: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'br',
    filter: 'contrast(1.04) saturate(1.05)',
    borderColor: 'rgba(251, 191, 36, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.18), transparent 72%)',
    badgeText: 'CLERIC',
  },
  rogue: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'tl',
    filter: 'contrast(1.06) saturate(1.02)',
    borderColor: 'rgba(168, 85, 247, 0.5)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(147, 51, 234, 0.18), transparent 72%)',
    badgeText: 'ROGUE',
  },
  paladin: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'tl',
    filter: 'brightness(1.06) saturate(1.12) sepia(0.1)',
    borderColor: 'rgba(250, 204, 21, 0.6)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.22), transparent 72%)',
    badgeText: 'PALADIN',
  },
  bard: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'br',
    filter: 'hue-rotate(-14deg) saturate(1.14) contrast(1.04)',
    borderColor: 'rgba(244, 114, 182, 0.52)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(236, 72, 153, 0.18), transparent 72%)',
    badgeText: 'BARD',
  },
  ranger: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'tr',
    filter: 'sepia(0.14) saturate(1.12) contrast(1.06)',
    borderColor: 'rgba(163, 230, 53, 0.48)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(132, 204, 22, 0.16), transparent 72%)',
    badgeText: 'RANGER',
  },
  monk: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'br',
    filter: 'contrast(1.05) saturate(1.08)',
    borderColor: 'rgba(249, 115, 22, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(249, 115, 22, 0.2), transparent 72%)',
    badgeText: 'MONK',
  },
  druid: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'tr',
    filter: 'hue-rotate(18deg) saturate(1.14) brightness(0.98)',
    borderColor: 'rgba(34, 197, 94, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(34, 197, 94, 0.2), transparent 72%)',
    badgeText: 'DRUID',
  },
  berserker: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'tr',
    filter: 'contrast(1.06) saturate(1.08)',
    borderColor: 'rgba(239, 68, 68, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(220, 38, 38, 0.2), transparent 72%)',
    badgeText: 'BERSERKER',
  },
  alchemist: {
    sheet: HERO_SHEETS.mystic,
    quad: 'tr',
    filter: 'hue-rotate(-48deg) saturate(1.06) contrast(1.04)',
    borderColor: 'rgba(45, 212, 191, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(20, 184, 166, 0.2), transparent 72%)',
    badgeText: 'ALCHEMIST',
  },
  valkyrie: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'bl',
    filter: 'contrast(1.05) saturate(1.05)',
    borderColor: 'rgba(125, 211, 252, 0.6)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.2), transparent 72%)',
    badgeText: 'VALKYRIE',
  },
  spellblade: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'tl',
    filter: 'hue-rotate(190deg) saturate(1.15) brightness(1.04)',
    borderColor: 'rgba(56, 189, 248, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.2), transparent 72%)',
    badgeText: 'SPELLBLADE',
  },
  dragoon: {
    sheet: HERO_SHEETS.mystic,
    quad: 'br',
    filter: 'contrast(1.06) saturate(1.08)',
    borderColor: 'rgba(248, 113, 113, 0.6)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(239, 68, 68, 0.22), transparent 72%)',
    badgeText: 'DRAGOON',
  },
  warden: {
    sheet: HERO_SHEETS.mystic,
    quad: 'bl',
    filter: 'saturate(0.85) contrast(1.08) brightness(0.96)',
    borderColor: 'rgba(148, 163, 184, 0.6)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(100, 116, 139, 0.22), transparent 72%)',
    badgeText: 'WARDEN',
  },
  sage: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'bl',
    filter: 'hue-rotate(28deg) saturate(1.08) brightness(1.04)',
    borderColor: 'rgba(192, 132, 252, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(168, 85, 247, 0.2), transparent 72%)',
    badgeText: 'SAGE',
  },
  chronomancer: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'bl',
    filter: 'sepia(0.18) hue-rotate(-10deg) saturate(1.18)',
    borderColor: 'rgba(250, 204, 21, 0.62)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.22), transparent 72%)',
    badgeText: 'CHRONO',
  },
  cavalier: {
    sheet: HERO_SHEETS.mystic,
    quad: 'tl',
    filter: 'hue-rotate(-12deg) saturate(1.08) contrast(1.05)',
    borderColor: 'rgba(251, 146, 60, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(234, 88, 12, 0.2), transparent 72%)',
    badgeText: 'CAVALIER',
  },
  pyromancer: {
    sheet: HERO_SHEETS.mystic,
    quad: 'br',
    filter: 'brightness(1.08) saturate(1.2)',
    borderColor: 'rgba(251, 146, 60, 0.65)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(249, 115, 22, 0.26), transparent 72%)',
    badgeText: 'PYRO',
  },
  frostweaver: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'bl',
    filter: 'hue-rotate(15deg) saturate(1.15) brightness(1.05)',
    borderColor: 'rgba(56, 189, 248, 0.62)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(14, 165, 233, 0.24), transparent 72%)',
    badgeText: 'FROST',
  },
  shaman: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'br',
    filter: 'hue-rotate(90deg) saturate(1.12)',
    borderColor: 'rgba(52, 211, 153, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.22), transparent 72%)',
    badgeText: 'SHAMAN',
  },
  corsair: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'tl',
    filter: 'sepia(0.18) saturate(1.15) contrast(1.06)',
    borderColor: 'rgba(251, 191, 36, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.2), transparent 72%)',
    badgeText: 'CORSAIR',
  },
  blademaster: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'tr',
    filter: 'hue-rotate(195deg) saturate(1.1) contrast(1.08)',
    borderColor: 'rgba(129, 140, 248, 0.55)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(99, 102, 241, 0.22), transparent 72%)',
    badgeText: 'BLADE',
  },
  astromancer: {
    sheet: HERO_SHEETS.mystic,
    quad: 'tr',
    filter: 'contrast(1.05) saturate(1.08)',
    borderColor: 'rgba(167, 139, 250, 0.62)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(139, 92, 246, 0.24), transparent 72%)',
    badgeText: 'ASTRO',
  },
  automaton: {
    sheet: HERO_SHEETS.mystic,
    quad: 'bl',
    filter: 'contrast(1.06) saturate(1.08)',
    borderColor: 'rgba(245, 158, 11, 0.6)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.22), transparent 72%)',
    badgeText: 'AEGIS',
  },
  sunknight: {
    sheet: HERO_SHEETS.mystic,
    quad: 'tl',
    filter: 'contrast(1.05) saturate(1.12)',
    borderColor: 'rgba(251, 191, 36, 0.65)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.24), transparent 72%)',
    badgeText: 'SOLAR',
  },
  stormcaller: {
    sheet: HERO_SHEETS.mystic,
    quad: 'tr',
    filter: 'hue-rotate(-38deg) saturate(1.16) brightness(1.05)',
    borderColor: 'rgba(96, 165, 250, 0.62)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.24), transparent 72%)',
    badgeText: 'STORM',
  },
  moonkeeper: {
    sheet: HERO_SHEETS.vanguard,
    quad: 'br',
    filter: 'hue-rotate(175deg) saturate(1.06) brightness(0.98)',
    borderColor: 'rgba(165, 180, 252, 0.6)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(129, 140, 248, 0.22), transparent 72%)',
    badgeText: 'LUNAR',
  },
  archon: {
    sheet: HERO_SHEETS.skirmisher,
    quad: 'bl',
    filter: 'sepia(0.24) saturate(1.28) brightness(1.06)',
    borderColor: 'rgba(253, 224, 71, 0.72)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.28), transparent 72%)',
    badgeText: 'ARCHON',
  },
  // === 20 NEW HERO CLASSES ===
  shadow_ninja: {
    sheet: HERO_SHEETS.legends,
    quad: 'tl',
    filter: 'contrast(1.06) saturate(1.06)',
    borderColor: 'rgba(129, 140, 248, 0.62)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(79, 70, 229, 0.24), transparent 72%)',
    badgeText: 'SHINOBI',
  },
  dragon_knight: {
    sheet: HERO_SHEETS.legends,
    quad: 'tr',
    filter: 'contrast(1.06) saturate(1.1)',
    borderColor: 'rgba(248, 113, 113, 0.68)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(239, 68, 68, 0.26), transparent 72%)',
    badgeText: 'WYRM',
  },
  beast_tamer: {
    sheet: HERO_SHEETS.legends,
    quad: 'bl',
    filter: 'contrast(1.04) saturate(1.08)',
    borderColor: 'rgba(52, 211, 153, 0.62)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.22), transparent 72%)',
    badgeText: 'FALCON',
  },
  star_oracle: {
    sheet: HERO_SHEETS.legends,
    quad: 'br',
    filter: 'contrast(1.05) saturate(1.1)',
    borderColor: 'rgba(250, 204, 21, 0.68)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.24), transparent 72%)',
    badgeText: 'ORACLE',
  },
  artificer: {
    sheet: HERO_SHEETS.champions,
    quad: 'tl',
    scale: 'scale(1.12)',
    filter: 'contrast(1.05) saturate(1.08)',
    borderColor: 'rgba(56, 189, 248, 0.64)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(14, 165, 233, 0.22), transparent 72%)',
    badgeText: 'TINKER',
  },
  wind_samurai: {
    sheet: HERO_SHEETS.champions,
    quad: 'tr',
    scale: 'scale(1.12)',
    filter: 'contrast(1.06) saturate(1.08)',
    borderColor: 'rgba(74, 222, 128, 0.64)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(34, 197, 94, 0.22), transparent 72%)',
    badgeText: 'SAMURAI',
  },
  frost_valkyr: {
    sheet: HERO_SHEETS.champions,
    quad: 'bl',
    scale: 'scale(1.12)',
    filter: 'contrast(1.06) saturate(1.06)',
    borderColor: 'rgba(125, 211, 252, 0.68)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.24), transparent 72%)',
    badgeText: 'VALKYR',
  },
  sun_priestess: {
    sheet: HERO_SHEETS.champions,
    quad: 'br',
    scale: 'scale(1.12)',
    filter: 'contrast(1.04) saturate(1.1)',
    borderColor: 'rgba(253, 224, 71, 0.72)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.26), transparent 72%)',
    badgeText: 'SUN',
  },
  rune_smith: {
    sheet: HERO_SHEETS.champions,
    quad: 'tl',
    scale: 'scale(1.12)',
    filter: 'sepia(0.16) hue-rotate(-14deg) saturate(1.16)',
    borderColor: 'rgba(249, 115, 22, 0.64)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(234, 88, 12, 0.24), transparent 72%)',
    badgeText: 'RUNE',
  },
  thorn_warden: {
    sheet: HERO_SHEETS.legends,
    quad: 'bl',
    filter: 'hue-rotate(24deg) saturate(1.16) contrast(1.05)',
    borderColor: 'rgba(34, 197, 94, 0.65)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(22, 163, 74, 0.24), transparent 72%)',
    badgeText: 'THORN',
  },
  tide_caller: {
    sheet: HERO_SHEETS.legends,
    quad: 'br',
    filter: 'hue-rotate(-24deg) saturate(1.15) brightness(1.03)',
    borderColor: 'rgba(34, 211, 238, 0.66)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(6, 182, 212, 0.24), transparent 72%)',
    badgeText: 'TIDE',
  },
  ember_witch: {
    sheet: HERO_SHEETS.legends,
    quad: 'br',
    filter: 'hue-rotate(115deg) saturate(1.22) contrast(1.06)',
    borderColor: 'rgba(251, 113, 133, 0.66)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(225, 29, 72, 0.24), transparent 72%)',
    badgeText: 'EMBER',
  },
  sky_paladin: {
    sheet: HERO_SHEETS.legends,
    quad: 'tr',
    filter: 'hue-rotate(195deg) saturate(1.14) brightness(1.06)',
    borderColor: 'rgba(96, 165, 250, 0.72)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.26), transparent 72%)',
    badgeText: 'SKY',
  },
  void_walker: {
    sheet: HERO_SHEETS.legends,
    quad: 'tl',
    filter: 'hue-rotate(42deg) saturate(1.18) brightness(0.96)',
    borderColor: 'rgba(192, 132, 252, 0.68)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(147, 51, 234, 0.26), transparent 72%)',
    badgeText: 'VOID',
  },
  lute_maestro: {
    sheet: HERO_SHEETS.champions,
    quad: 'tr',
    scale: 'scale(1.12)',
    filter: 'hue-rotate(140deg) saturate(1.16)',
    borderColor: 'rgba(244, 114, 182, 0.66)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(236, 72, 153, 0.24), transparent 72%)',
    badgeText: 'MAESTRO',
  },
  crystal_mage: {
    sheet: HERO_SHEETS.champions,
    quad: 'br',
    scale: 'scale(1.12)',
    filter: 'hue-rotate(185deg) saturate(1.18) brightness(1.02)',
    borderColor: 'rgba(232, 121, 249, 0.68)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(217, 70, 239, 0.24), transparent 72%)',
    badgeText: 'PRISM',
  },
  iron_juggernaut: {
    sheet: HERO_SHEETS.legends,
    quad: 'tr',
    filter: 'saturate(0.65) contrast(1.14) brightness(0.96)',
    borderColor: 'rgba(148, 163, 184, 0.72)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(100, 116, 139, 0.26), transparent 72%)',
    badgeText: 'TITAN',
  },
  desert_nomad: {
    sheet: HERO_SHEETS.champions,
    quad: 'bl',
    scale: 'scale(1.12)',
    filter: 'sepia(0.32) hue-rotate(-14deg) saturate(1.24)',
    borderColor: 'rgba(245, 158, 11, 0.68)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(217, 119, 6, 0.24), transparent 72%)',
    badgeText: 'DUNE',
  },
  aurora_archer: {
    sheet: HERO_SHEETS.legends,
    quad: 'bl',
    filter: 'hue-rotate(110deg) saturate(1.18) brightness(1.04)',
    borderColor: 'rgba(56, 189, 248, 0.7)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(14, 165, 233, 0.26), transparent 72%)',
    badgeText: 'AURORA',
  },
  lexicon_emperor: {
    sheet: HERO_SHEETS.champions,
    quad: 'br',
    scale: 'scale(1.12)',
    filter: 'sepia(0.18) saturate(1.28) brightness(1.08)',
    borderColor: 'rgba(253, 224, 71, 0.84)',
    glowBg: 'radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.34), transparent 72%)',
    badgeText: 'EMPEROR',
  },
};

export const HeroIllustration: React.FC<HeroIllustrationProps> = ({
  heroClass,
  incapacitated = false,
  className = 'w-24 h-24',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const spec = HERO_PORTRAITS[heroClass] ?? HERO_PORTRAITS.warrior;
  const quad = QUAD_STYLES[spec.quad];

  return (
    <div
      className={`relative aspect-square rounded-2xl overflow-hidden bg-[#0d111a] border-2 shadow-lg select-none ${className} ${
        incapacitated ? 'opacity-45 grayscale brightness-75' : ''
      }`}
      style={{ borderColor: spec.borderColor }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{ background: spec.glowBg }}
      />

      {!imgFailed ? (
        <img
          src={spec.sheet}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute max-w-none w-[200%] h-[200%] object-cover pointer-events-none select-none"
          style={{
            left: quad.left,
            top: quad.top,
            transform: spec.scale ?? 'scale(1.06)',
            transformOrigin: quad.origin,
            filter: spec.filter,
          }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#1a2234] to-[#0d111a] text-amber-200 font-display font-bold text-xs tracking-wider">
          {spec.badgeText}
        </div>
      )}

      <div
        className="absolute inset-0 pointer-events-none z-[2]"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 56%, rgba(8, 11, 18, 0.72) 100%)',
        }}
      />
    </div>
  );
};
