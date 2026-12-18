import React, { useState } from 'react';

interface ItemIllustrationProps {
  iconId: string;
  className?: string;
}

type QuadSlot = 'tl' | 'tr' | 'bl' | 'br';

const ITEM_SHEETS = {
  weapons: '/src/assets/images/ui_weapons_quad_1797519880300.jpg',
  arcane: '/src/assets/images/ui_arcane_weapons_quad_1797519880761.jpg',
  armor: '/src/assets/images/ui_armor_quad_1797519881487.jpg',
  relics: '/src/assets/images/ui_relics_hud_quad_1797519880554.jpg',
} as const;

interface ItemSpriteSpec {
  sheet: string;
  quad: QuadSlot;
  filter?: string;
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

const ITEM_SPRITES: Record<string, ItemSpriteSpec> = {
  // Primary Weapons
  sword: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'tl',
    filter: 'contrast(1.06) saturate(1.08)',
    badgeText: 'SWORD',
  },
  bow: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'tr',
    filter: 'contrast(1.05) saturate(1.08)',
    badgeText: 'BOW',
  },
  staff: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'bl',
    filter: 'contrast(1.06) saturate(1.1)',
    badgeText: 'STAFF',
  },
  wand: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'bl',
    filter: 'hue-rotate(38deg) brightness(1.06) saturate(1.15)',
    badgeText: 'WAND',
  },
  axe: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'br',
    filter: 'contrast(1.08) saturate(1.06)',
    badgeText: 'AXE',
  },
  hammer: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'br',
    filter: 'sepia(0.18) contrast(1.1) brightness(0.98)',
    badgeText: 'MAUL',
  },

  // Arcane & Specialty Weapons
  dagger: {
    sheet: ITEM_SHEETS.arcane,
    quad: 'tl',
    filter: 'contrast(1.08) saturate(1.08)',
    badgeText: 'DAGGER',
  },
  katana: {
    sheet: ITEM_SHEETS.arcane,
    quad: 'tr',
    filter: 'contrast(1.08) saturate(1.05)',
    badgeText: 'KATANA',
  },
  spear: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'tl',
    filter: 'hue-rotate(-14deg) contrast(1.08) saturate(1.12)',
    badgeText: 'LANCE',
  },
  crossbow: {
    sheet: ITEM_SHEETS.weapons,
    quad: 'tr',
    filter: 'sepia(0.22) contrast(1.08) saturate(1.12)',
    badgeText: 'ARBALEST',
  },
  scythe: {
    sheet: ITEM_SHEETS.arcane,
    quad: 'tr',
    filter: 'hue-rotate(215deg) saturate(1.18) contrast(1.08)',
    badgeText: 'SCYTHE',
  },
  tome: {
    sheet: ITEM_SHEETS.arcane,
    quad: 'bl',
    filter: 'contrast(1.06) saturate(1.1)',
    badgeText: 'TOME',
  },
  orb: {
    sheet: ITEM_SHEETS.arcane,
    quad: 'br',
    filter: 'contrast(1.06) saturate(1.12)',
    badgeText: 'ORB',
  },

  // Armor & Gear
  armor_leather: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tl',
    filter: 'sepia(0.55) brightness(0.88) saturate(1.25)',
    badgeText: 'LEATHER',
  },
  armor_iron: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tl',
    filter: 'saturate(0.65) contrast(1.08)',
    badgeText: 'MAIL',
  },
  armor_knight: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tl',
    filter: 'contrast(1.08) saturate(1.12)',
    badgeText: 'PLATE',
  },
  armor_obsidian: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tl',
    filter: 'hue-rotate(220deg) brightness(0.84) contrast(1.14) saturate(1.18)',
    badgeText: 'DREAD',
  },
  armor_celestial: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tl',
    filter: 'hue-rotate(178deg) brightness(1.08) saturate(1.22)',
    badgeText: 'AEGIS',
  },
  robe: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tr',
    filter: 'contrast(1.06) saturate(1.08)',
    badgeText: 'ROBE',
  },
  cloak: {
    sheet: ITEM_SHEETS.armor,
    quad: 'tr',
    filter: 'hue-rotate(-78deg) saturate(1.12) brightness(0.95)',
    badgeText: 'CLOAK',
  },
  helm: {
    sheet: ITEM_SHEETS.armor,
    quad: 'bl',
    filter: 'contrast(1.06) saturate(1.08)',
    badgeText: 'HELM',
  },
  gauntlet: {
    sheet: ITEM_SHEETS.armor,
    quad: 'br',
    filter: 'contrast(1.06) saturate(1.06)',
    badgeText: 'GAUNTLET',
  },
  boots: {
    sheet: ITEM_SHEETS.armor,
    quad: 'br',
    filter: 'sepia(0.24) contrast(1.08) saturate(1.1)',
    badgeText: 'GREAVES',
  },

  // Relics, HUD Emblems & Accessories
  crest: {
    sheet: ITEM_SHEETS.relics,
    quad: 'tl',
    filter: 'contrast(1.06) saturate(1.1)',
    badgeText: 'CREST',
  },
  shield: {
    sheet: ITEM_SHEETS.relics,
    quad: 'tl',
    filter: 'saturate(0.88) hue-rotate(-14deg) contrast(1.08)',
    badgeText: 'SHIELD',
  },
  gold: {
    sheet: ITEM_SHEETS.relics,
    quad: 'tr',
    filter: 'contrast(1.06) saturate(1.12)',
    badgeText: 'GOLD',
  },
  crown: {
    sheet: ITEM_SHEETS.relics,
    quad: 'bl',
    filter: 'contrast(1.06) saturate(1.1)',
    badgeText: 'CROWN',
  },
  ring: {
    sheet: ITEM_SHEETS.relics,
    quad: 'br',
    filter: 'contrast(1.06) saturate(1.12)',
    badgeText: 'RING',
  },
  amulet: {
    sheet: ITEM_SHEETS.relics,
    quad: 'br',
    filter: 'hue-rotate(15deg) contrast(1.06) saturate(1.1)',
    badgeText: 'AMULET',
  },
  charm: {
    sheet: ITEM_SHEETS.relics,
    quad: 'tr',
    filter: 'hue-rotate(28deg) saturate(1.15) contrast(1.06)',
    badgeText: 'CHARM',
  },
};

export const ItemIllustration: React.FC<ItemIllustrationProps> = ({
  iconId,
  className = 'w-12 h-12',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const spec = ITEM_SPRITES[iconId] ?? ITEM_SPRITES.crest;
  const quad = QUAD_STYLES[spec.quad];

  return (
    <div
      className={`relative aspect-square rounded-xl overflow-hidden bg-[#0e121b] border border-[#9e7844]/40 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)] select-none ${className}`}
      aria-hidden="true"
    >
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
            transform: 'scale(1.07)',
            transformOrigin: quad.origin,
            filter: spec.filter,
          }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#1e2436] to-[#0e121b] text-amber-200 font-display font-bold text-[9px] tracking-wider">
          {spec.badgeText}
        </div>
      )}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 62%, rgba(8, 10, 16, 0.55) 100%)',
        }}
      />
    </div>
  );
};
