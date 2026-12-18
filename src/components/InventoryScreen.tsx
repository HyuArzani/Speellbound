import React, { useState } from 'react';
import { Shield, Check, X } from 'lucide-react';
import { HERO_TEMPLATES, getEquipmentItem, getHeroTemplate } from '../game/data';
import { computeHeroStats, getEquippedOwner } from '../game/engine';
import { EquipmentCategory, GameSaveState } from '../game/types';
import { HeroIllustration } from './art/HeroIllustration';
import { ItemIllustration } from './art/ItemIllustration';

interface InventoryScreenProps {
  save: GameSaveState;
  onTogglePartyMember: (heroId: string) => void;
  onEquipItem: (heroId: string, instanceId: string) => void;
  onUnequipSlot: (heroId: string, slot: EquipmentCategory) => void;
  onGoToShop: () => void;
}

const SLOTS: { key: EquipmentCategory; label: string }[] = [
  { key: 'weapon', label: 'Weapon' },
  { key: 'armor', label: 'Armor' },
  { key: 'accessory', label: 'Accessory' },
];

export const InventoryScreen: React.FC<InventoryScreenProps> = ({
  save,
  onTogglePartyMember,
  onEquipItem,
  onUnequipSlot,
  onGoToShop,
}) => {
  const unlockedHeroes = HERO_TEMPLATES.filter((t) => save.heroes[t.id]?.unlocked);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    save.activePartyIds[0] ?? unlockedHeroes[0]?.id ?? 'warrior'
  );

  const selectedTemplate = getHeroTemplate(selectedHeroId) ?? HERO_TEMPLATES[0];
  const selectedSave = save.heroes[selectedTemplate.id];
  const computed = computeHeroStats(selectedSave, save.inventory);
  const inParty = save.activePartyIds.includes(selectedTemplate.id);

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#2b3245]">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#fdf7e7] mb-2">
          Party &amp; Equipment
        </h1>
        <p className="text-slate-300 text-base max-w-2xl">
          Choose up to 3 heroes for your active dungeon party and equip weapons, armor, and charms to boost their battle stats.
        </p>
      </div>

      {/* Hero Selector Row */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Unlocked Heroes ({unlockedHeroes.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {unlockedHeroes.map((tpl) => {
            const isSelected = tpl.id === selectedTemplate.id;
            const isActive = save.activePartyIds.includes(tpl.id);
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedHeroId(tpl.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center ${
                  isSelected
                    ? 'rpg-hud-plate-boss'
                    : 'rpg-hud-plate hover:border-amber-400/55'
                }`}
              >
                <HeroIllustration heroClass={tpl.heroClass} className="w-16 h-16 mb-2" />
                <div className="font-bold text-sm text-[#fdf7e7] text-center truncate w-full">
                  {tpl.name}
                </div>
                <div className="text-[11px] text-slate-300">
                  {isActive ? 'In Party' : 'Reserve'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Hero Loadout + Inventory Bag */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Hero Sheet & Equipment Slots */}
        <section className="lg:col-span-5 rounded-2xl rpg-hud-plate p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl rpg-inset-well flex items-center justify-center">
                <HeroIllustration heroClass={selectedTemplate.heroClass} className="w-18 h-18" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#fdf7e7]">
                  {selectedTemplate.name}
                </h2>
                <div className="text-xs text-amber-300 font-semibold">
                  {selectedTemplate.title} · Level {selectedSave.level}
                </div>
                <div className="text-xs text-slate-400 mt-0.5 font-mono-num">
                  XP {selectedSave.xp} / 100
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onTogglePartyMember(selectedTemplate.id)}
              disabled={inParty && save.activePartyIds.length <= 1}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                inParty
                  ? 'bg-emerald-950/70 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-900/70'
                  : 'rpg-btn-gold'
              }`}
            >
              {inParty ? 'Active in Party' : 'Add to Party'}
            </button>
          </div>

          {/* Computed Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl rpg-inset-well p-3 text-center">
              <div className="text-[11px] text-slate-400">Max HP</div>
              <div className="font-mono-num text-lg font-bold text-emerald-300">
                {computed.maxHp}
              </div>
            </div>
            <div className="rounded-xl rpg-inset-well p-3 text-center">
              <div className="text-[11px] text-slate-400">Attack</div>
              <div className="font-mono-num text-lg font-bold text-amber-300">
                {computed.attack}
              </div>
            </div>
            <div className="rounded-xl rpg-inset-well p-3 text-center">
              <div className="text-[11px] text-slate-400">Defense</div>
              <div className="font-mono-num text-lg font-bold text-sky-300">
                {computed.damageReduction}
              </div>
            </div>
          </div>

          {/* Equipment Slots */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Equipped Gear
            </h3>
            {SLOTS.map((slot) => {
              const instanceId = selectedSave.equipment[slot.key];
              const owned = instanceId
                ? save.inventory.find((i) => i.instanceId === instanceId)
                : null;
              const item = owned ? getEquipmentItem(owned.itemId) : null;

              return (
                <div
                  key={slot.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl rpg-inset-well"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-[#141824] border border-[#2e3547] flex items-center justify-center shrink-0 p-0.5">
                      {item ? (
                        <ItemIllustration iconId={item.iconId} className="w-full h-full" />
                      ) : (
                        <Shield className="w-5 h-5 text-slate-600" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        {slot.label}
                      </div>
                      <div className="text-sm font-semibold text-[#fdf7e7] truncate">
                        {item ? item.name : 'Empty Slot'}
                      </div>
                    </div>
                  </div>

                  {item && (
                    <button
                      type="button"
                      onClick={() => onUnequipSlot(selectedTemplate.id, slot.key)}
                      aria-label={`Unequip ${item.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg rpg-btn-iron text-xs font-semibold cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Unequip</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Collected Equipment Bag */}
        <section className="lg:col-span-7 rounded-2xl rpg-hud-plate p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-xl font-bold text-[#fdf7e7]">
              Equipment Inventory ({save.inventory.length})
            </h2>
            <button
              type="button"
              onClick={onGoToShop}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
            >
              Visit Shop
            </button>
          </div>

          {save.inventory.length === 0 ? (
            <div className="py-12 px-6 text-center rounded-xl rpg-inset-well">
              <p className="text-slate-300 text-sm mb-4">
                Your equipment bag is empty! Earn gold in dungeons and visit the Shop to buy swords, armor, and lucky charms.
              </p>
              <button
                type="button"
                onClick={onGoToShop}
                className="px-5 py-2.5 rounded-xl rpg-btn-gold font-bold text-sm cursor-pointer"
              >
                Browse Equipment Shop
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {save.inventory.map((owned) => {
                const item = getEquipmentItem(owned.itemId);
                if (!item) return null;
                const ownerId = getEquippedOwner(save, owned.instanceId);
                const ownerName = ownerId ? getHeroTemplate(ownerId)?.name : null;
                const equippedOnSelected = ownerId === selectedTemplate.id;

                const statsSummary = [
                  item.stats.attackBonus ? `+${item.stats.attackBonus} ATK` : null,
                  item.stats.maxHpBonus ? `+${item.stats.maxHpBonus} HP` : null,
                  item.stats.damageReduction ? `-${item.stats.damageReduction} DMG` : null,
                  item.stats.goldBonusPct ? `+${item.stats.goldBonusPct}% Gold` : null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <div
                    key={owned.instanceId}
                    className="p-3.5 rounded-xl rpg-inset-well flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-[#141824] flex items-center justify-center shrink-0 p-0.5">
                        <ItemIllustration iconId={item.iconId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#fdf7e7] truncate">
                          {item.name}
                        </div>
                        <div className="text-xs font-mono-num text-amber-300">
                          {statsSummary}
                        </div>
                        {ownerName && (
                          <div className="text-[11px] text-emerald-300 mt-0.5">
                            Equipped: {ownerName}
                          </div>
                        )}
                      </div>
                    </div>

                    {equippedOnSelected ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-500/35 text-emerald-300 text-xs font-bold shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Equipped</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEquipItem(selectedTemplate.id, owned.instanceId)}
                        className="px-3 py-1.5 rounded-lg rpg-btn-gold text-xs font-bold cursor-pointer shrink-0"
                      >
                        Equip
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
