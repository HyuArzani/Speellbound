import React, { useState } from 'react';
import { ShoppingBag, CheckCircle2 } from 'lucide-react';
import { ARMORY_BANNER_IMAGE, EQUIPMENT_CATALOG } from '../game/data';
import {
  EquipmentCategory,
  EquipmentItem,
  EquipmentRarity,
  GameSaveState,
} from '../game/types';
import { ItemIllustration } from './art/ItemIllustration';

interface ShopScreenProps {
  save: GameSaveState;
  onBuyItem: (itemId: string) => void;
  onGoToInventory: () => void;
}

const CATEGORY_TABS: { id: 'all' | EquipmentCategory; label: string }[] = [
  { id: 'all', label: 'All Gear' },
  { id: 'weapon', label: 'Weapons' },
  { id: 'armor', label: 'Armor' },
  { id: 'accessory', label: 'Accessories' },
];

const RARITY_TABS: { id: 'all' | EquipmentRarity; label: string }[] = [
  { id: 'all', label: 'All Tiers' },
  { id: 'common', label: 'Common' },
  { id: 'uncommon', label: 'Uncommon' },
  { id: 'rare', label: 'Rare' },
  { id: 'epic', label: 'Epic' },
  { id: 'legendary', label: 'Legendary' },
];

const RARITY_STYLE: Record<EquipmentRarity, string> = {
  common: 'text-slate-300',
  uncommon: 'text-emerald-300',
  rare: 'text-sky-300',
  epic: 'text-purple-300',
  legendary: 'text-amber-300',
};

function formatStatBadges(item: EquipmentItem): string[] {
  const list: string[] = [];
  if (item.stats.attackBonus) list.push(`+${item.stats.attackBonus} ATK`);
  if (item.stats.maxHpBonus) list.push(`+${item.stats.maxHpBonus} Max HP`);
  if (item.stats.damageReduction) list.push(`-${item.stats.damageReduction} Enemy DMG`);
  if (item.stats.goldBonusPct) list.push(`+${item.stats.goldBonusPct}% Gold`);
  return list;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  save,
  onBuyItem,
  onGoToInventory,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | EquipmentCategory>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | EquipmentRarity>('all');
  const [lastBought, setLastBought] = useState<string | null>(null);

  const visibleItems = EQUIPMENT_CATALOG.filter((item) => {
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchRarity = rarityFilter === 'all' || item.rarity === rarityFilter;
    return matchCategory && matchRarity;
  });

  const handleBuy = (item: EquipmentItem) => {
    if (save.gold < item.price) return;
    onBuyItem(item.id);
    setLastBought(item.name);
  };

  return (
    <div className="space-y-6">
      {/* Forge Armory Showcase Header */}
      <div className="relative rounded-2xl overflow-hidden border border-[#3d465f] bg-[#141926] shadow-xl">
        <img
          src={ARMORY_BANNER_IMAGE}
          alt="Royal blacksmith forge and armory counter"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 select-none pointer-events-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0e131e]/95 via-[#0e131e]/82 to-[#0e131e]/55 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#fdf7e7] mb-2 drop-shadow">
              Adventurer&apos;s Armory ({EQUIPMENT_CATALOG.length} Relics)
            </h1>
            <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
              Upgrade your heroes with swords, axes, lances, shields, armor, and legendary relics crafted in the royal forge. Purchased gear can be equipped immediately in Party &amp; Gear.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            {/* Category Filter */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl rpg-hud-plate backdrop-blur-sm">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    categoryFilter === tab.id
                      ? 'rpg-btn-gold font-bold'
                      : 'text-slate-200 hover:text-white hover:bg-[#23293a]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Rarity Filter */}
            <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl bg-[#111623]/95 border border-[#2d364d] backdrop-blur-sm">
              {RARITY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRarityFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    rarityFilter === tab.id
                      ? 'bg-[#334155] text-amber-200'
                      : 'text-slate-300 hover:text-white hover:bg-[#21283b]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {lastBought && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-3 text-emerald-100">
          <div className="flex items-center gap-2.5 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>
              Purchased <strong>{lastBought}</strong>! Equip it to boost your party&apos;s stats.
            </span>
          </div>
          <button
            type="button"
            onClick={onGoToInventory}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Equip in Party &amp; Gear
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleItems.map((item) => {
          const ownedCount = save.inventory.filter((inv) => inv.itemId === item.id).length;
          const canAfford = save.gold >= item.price;
          const statList = formatStatBadges(item);

          return (
            <article
              key={item.id}
              className="rounded-2xl rpg-hud-plate p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-4 mb-3">
                  <div className="w-16 h-16 rounded-xl rpg-inset-well flex items-center justify-center shrink-0 p-1">
                    <ItemIllustration iconId={item.iconId} className="w-full h-full" />
                  </div>
                  <div className="min-w-0">
                    <div className={`text-xs font-bold capitalize mb-0.5 ${RARITY_STYLE[item.rarity]}`}>
                      {item.rarity} · {item.category}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#fdf7e7] leading-snug">
                      {item.name}
                    </h2>
                    {ownedCount > 0 && (
                      <div className="text-xs text-emerald-300 font-medium mt-0.5">
                        Owned: {ownedCount}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-300 mb-3">{item.description}</p>

                <div className="text-xs font-mono-num font-semibold text-amber-200 mb-4">
                  {statList.join(' · ')}
                </div>
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => handleBuy(item)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                  canAfford
                    ? 'rpg-btn-gold cursor-pointer'
                    : 'bg-[#202636] border border-slate-700/60 text-slate-400 cursor-not-allowed'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Buy for {item.price} Gold</span>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
