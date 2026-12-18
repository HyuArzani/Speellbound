import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Gem,
  Plus,
  Search,
  Shield,
  Sword,
  X,
} from 'lucide-react';
import { HERO_TEMPLATES, getEquipmentItem, getHeroTemplate } from '../game/data';
import { MAX_ACTIVE_PARTY, computeHeroStats, getEquippedOwner } from '../game/engine';
import { EquipmentCategory, GameSaveState } from '../game/types';
import { HeroIllustration } from './art/HeroIllustration';
import { ItemIllustration } from './art/ItemIllustration';

interface InventoryScreenProps {
  save: GameSaveState;
  onAssignPartySlot: (slotIndex: number, heroId: string) => void;
  onEquipItem: (heroId: string, instanceId: string) => void;
  onUnequipSlot: (heroId: string, slot: EquipmentCategory) => void;
  onGoToShop: () => void;
}

const SLOTS: { key: EquipmentCategory; label: string }[] = [
  { key: 'weapon', label: 'Weapon' },
  { key: 'armor', label: 'Armor' },
  { key: 'accessory', label: 'Accessory' },
];

function renderSlotPlaceholderIcon(slot: EquipmentCategory) {
  if (slot === 'weapon') return <Sword className="w-5 h-5 text-amber-400/70" />;
  if (slot === 'armor') return <Shield className="w-5 h-5 text-sky-400/70" />;
  return <Gem className="w-5 h-5 text-emerald-400/70" />;
}

function formatStatsLine(stats: {
  attackBonus?: number;
  maxHpBonus?: number;
  damageReduction?: number;
  goldBonusPct?: number;
}): string {
  return [
    stats.attackBonus ? `+${stats.attackBonus} ATK` : null,
    stats.maxHpBonus ? `+${stats.maxHpBonus} HP` : null,
    stats.damageReduction ? `-${stats.damageReduction} DMG` : null,
    stats.goldBonusPct ? `+${stats.goldBonusPct}% Gold` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export const InventoryScreen: React.FC<InventoryScreenProps> = ({
  save,
  onAssignPartySlot,
  onEquipItem,
  onUnequipSlot,
  onGoToShop,
}) => {
  const [activeSlotPicker, setActiveSlotPicker] = useState<number | null>(null);
  const [activeGearPicker, setActiveGearPicker] = useState<{
    heroId: string;
    slot: EquipmentCategory;
  } | null>(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [gearSearch, setGearSearch] = useState('');

  const unlockedHeroes = useMemo(
    () => HERO_TEMPLATES.filter((t) => save.heroes[t.id]?.unlocked),
    [save.heroes]
  );

  // Close open pickers with Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSlotPicker(null);
        setActiveGearPicker(null);
      }
    };
    if (activeSlotPicker !== null || activeGearPicker !== null) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [activeSlotPicker, activeGearPicker]);

  const ownedCountByCategory = useMemo(() => {
    const counts: Record<EquipmentCategory, number> = {
      weapon: 0,
      armor: 0,
      accessory: 0,
    };
    for (const owned of save.inventory) {
      const item = getEquipmentItem(owned.itemId);
      if (item) counts[item.category] += 1;
    }
    return counts;
  }, [save.inventory]);

  const partyTotals = useMemo(() => {
    let totalHp = 0;
    let totalAttack = 0;
    let totalDefense = 0;
    for (const heroId of save.activePartyIds) {
      const h = save.heroes[heroId];
      if (!h) continue;
      const stats = computeHeroStats(h, save.inventory);
      totalHp += stats.maxHp;
      totalAttack += stats.attack;
      totalDefense += stats.damageReduction;
    }
    return { totalHp, totalAttack, totalDefense };
  }, [save.activePartyIds, save.heroes, save.inventory]);

  const filteredHeroes = useMemo(() => {
    const query = heroSearch.trim().toLowerCase();
    if (!query) return unlockedHeroes;
    return unlockedHeroes.filter(
      (h) =>
        h.name.toLowerCase().includes(query) ||
        h.title.toLowerCase().includes(query) ||
        h.specialAbility.toLowerCase().includes(query)
    );
  }, [unlockedHeroes, heroSearch]);

  const gearPickerHero = activeGearPicker
    ? getHeroTemplate(activeGearPicker.heroId) ?? null
    : null;
  const gearPickerHeroSave = activeGearPicker
    ? save.heroes[activeGearPicker.heroId] ?? null
    : null;

  const matchingOwnedGear = useMemo(() => {
    if (!activeGearPicker) return [];
    const query = gearSearch.trim().toLowerCase();

    return save.inventory
      .map((owned) => {
        const item = getEquipmentItem(owned.itemId);
        return item ? { owned, item } : null;
      })
      .filter((entry): entry is NonNullable<typeof entry> => {
        if (!entry) return false;
        if (entry.item.category !== activeGearPicker.slot) return false;
        if (!query) return true;
        return (
          entry.item.name.toLowerCase().includes(query) ||
          entry.item.rarity.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const aEquipped =
          gearPickerHeroSave?.equipment[activeGearPicker.slot] === a.owned.instanceId ? 1 : 0;
        const bEquipped =
          gearPickerHeroSave?.equipment[activeGearPicker.slot] === b.owned.instanceId ? 1 : 0;
        if (aEquipped !== bEquipped) return bEquipped - aEquipped;
        return b.item.price - a.item.price;
      });
  }, [activeGearPicker, gearSearch, save.inventory, gearPickerHeroSave]);

  const openHeroPicker = (slotIndex: number) => {
    setHeroSearch('');
    setActiveSlotPicker(slotIndex);
  };

  const openGearPicker = (heroId: string, slot: EquipmentCategory) => {
    setGearSearch('');
    setActiveGearPicker({ heroId, slot });
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      {/* Header & Clean Party Summary */}
      <div className="pb-4 border-b border-[#2b3245] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#fdf7e7] mb-1.5">
            Party &amp; Equipment
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-300 font-mono-num">
            <span>
              {save.activePartyIds.length} / {MAX_ACTIVE_PARTY} Active Slots
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-emerald-300 font-semibold">
              Party HP {partyTotals.totalHp}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-amber-300 font-semibold">
              Party ATK {partyTotals.totalAttack}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>{unlockedHeroes.length} Heroes Unlocked</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToShop}
          className="self-start sm:self-auto px-4 py-2.5 min-h-[44px] rounded-xl rpg-btn-gold text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
        >
          Visit Gear Shop
        </button>
      </div>

      {/* Current Active Party (3 Clear Slots) */}
      <section aria-labelledby="active-party-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
          <h2
            id="active-party-heading"
            className="text-xs font-bold uppercase tracking-wider text-slate-300"
          >
            Current Active Party
          </h2>
          <span className="text-xs text-slate-400">
            Tap Change to swap hero · Tap any gear slot to equip
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {Array.from({ length: MAX_ACTIVE_PARTY }).map((_, slotIdx) => {
            const heroId = save.activePartyIds[slotIdx];
            const tpl = heroId ? getHeroTemplate(heroId) : undefined;
            const heroSave = heroId ? save.heroes[heroId] : undefined;

            if (!tpl || !heroSave) {
              return (
                <div
                  key={`empty-slot-${slotIdx}`}
                  className="rounded-2xl rpg-hud-plate p-5 flex flex-col items-center justify-center text-center min-h-[280px] gap-4"
                >
                  <div className="w-14 h-14 rounded-2xl rpg-inset-well flex items-center justify-center">
                    <Plus className="w-6 h-6 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                      Party Slot {slotIdx + 1}
                    </div>
                    <div className="text-base font-bold text-[#fdf7e7] mt-1">
                      Open Party Slot
                    </div>
                    <p className="text-xs text-slate-400 mt-1 max-w-[22ch]">
                      Assign an unlocked hero to join your dungeon party.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openHeroPicker(slotIdx)}
                    aria-label={`Add hero to Slot ${slotIdx + 1}`}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl rpg-btn-gold text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Choose Hero
                  </button>
                </div>
              );
            }

            const computed = computeHeroStats(heroSave, save.inventory);

            return (
              <article
                key={`${tpl.id}-slot-${slotIdx}`}
                data-testid={`party-slot-${slotIdx}`}
                className="rounded-2xl rpg-hud-plate p-4 sm:p-5 flex flex-col gap-4"
              >
                {/* Slot Header + Change Hero CTA */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2b3245]">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Slot {slotIdx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => openHeroPicker(slotIdx)}
                    aria-label={`Change hero in Slot ${slotIdx + 1}`}
                    className="px-3.5 py-2 min-h-[40px] rounded-xl rpg-btn-iron text-xs font-bold text-[#fdf7e7] hover:border-amber-400/60 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Change
                  </button>
                </div>

                {/* Active Hero Portrait & Info */}
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl rpg-inset-well flex items-center justify-center shrink-0 p-1">
                    <HeroIllustration heroClass={tpl.heroClass} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#fdf7e7] truncate">
                      {tpl.name}
                    </h3>
                    <div className="text-xs text-amber-300 font-semibold truncate">
                      {tpl.title} · Lv {heroSave.level}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                      {tpl.specialAbility}
                    </p>
                  </div>
                </div>

                {/* Computed Hero Stats */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl rpg-inset-well px-2.5 py-2 text-center">
                    <div className="text-[11px] text-slate-400">HP</div>
                    <div className="font-mono-num text-base font-bold text-emerald-300">
                      {computed.maxHp}
                    </div>
                  </div>
                  <div className="rounded-xl rpg-inset-well px-2.5 py-2 text-center">
                    <div className="text-[11px] text-slate-400">ATK</div>
                    <div className="font-mono-num text-base font-bold text-amber-300">
                      {computed.attack}
                    </div>
                  </div>
                  <div className="rounded-xl rpg-inset-well px-2.5 py-2 text-center">
                    <div className="text-[11px] text-slate-400">DEF</div>
                    <div className="font-mono-num text-base font-bold text-sky-300">
                      {computed.damageReduction}
                    </div>
                  </div>
                </div>

                {/* Interactive Weapon / Armor / Accessory Slots */}
                <div className="space-y-2 pt-1">
                  {SLOTS.map((slot) => {
                    const instanceId = heroSave.equipment[slot.key];
                    const owned = instanceId
                      ? save.inventory.find((i) => i.instanceId === instanceId)
                      : null;
                    const item = owned ? getEquipmentItem(owned.itemId) : null;
                    const ownedForSlot = ownedCountByCategory[slot.key];
                    const statLine = item ? formatStatsLine(item.stats) : '';

                    return (
                      <button
                        key={slot.key}
                        type="button"
                        onClick={() => openGearPicker(tpl.id, slot.key)}
                        aria-label={`Select ${slot.label} for ${tpl.name}`}
                        className="w-full min-h-[56px] p-2.5 rounded-xl rpg-inset-well border border-transparent hover:border-amber-400/55 transition-colors flex items-center justify-between gap-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[#141824] border border-[#2e3547] flex items-center justify-center shrink-0 p-0.5">
                            {item ? (
                              <ItemIllustration iconId={item.iconId} className="w-full h-full" />
                            ) : (
                              renderSlotPlaceholderIcon(slot.key)
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {slot.label}
                            </div>
                            <div className="text-sm font-semibold text-[#fdf7e7] truncate">
                              {item ? item.name : `Empty ${slot.label}`}
                            </div>
                            <div className="text-[11px] font-mono-num text-amber-300/90 truncate">
                              {item
                                ? statLine
                                : ownedForSlot > 0
                                  ? `${ownedForSlot} ${
                                      slot.key === 'weapon'
                                        ? ownedForSlot === 1 ? 'weapon' : 'weapons'
                                        : slot.key === 'armor'
                                          ? 'armor'
                                          : ownedForSlot === 1 ? 'accessory' : 'accessories'
                                    } available`
                                  : `No ${slot.label.toLowerCase()} owned`}
                            </div>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 shrink-0">
                          <span>{item ? 'Swap' : 'Equip'}</span>
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Modal 1: Unlocked Character Selector (when pressing Change) */}
      {activeSlotPicker !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveSlotPicker(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hero-picker-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-3xl max-h-[88dvh] rounded-t-3xl sm:rounded-2xl rpg-hud-plate flex flex-col overflow-hidden"
          >
            <div className="p-4 sm:p-5 border-b border-[#2b3245] flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2
                  id="hero-picker-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#fdf7e7]"
                >
                  Choose Hero for Slot {activeSlotPicker + 1}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  {unlockedHeroes.length} unlocked{' '}
                  {unlockedHeroes.length === 1 ? 'hero' : 'heroes'} available
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlotPicker(null)}
                aria-label="Close hero selection"
                className="min-w-[44px] min-h-[44px] rounded-xl rpg-btn-iron flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {unlockedHeroes.length > 6 && (
              <div className="px-4 sm:px-5 pt-3 shrink-0">
                <label className="relative block">
                  <span className="sr-only">Search unlocked heroes</span>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search unlocked heroes..."
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl rpg-inset-well text-sm text-[#fdf7e7] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
                  />
                </label>
              </div>
            )}

            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredHeroes.map((tpl) => {
                const heroSave = save.heroes[tpl.id];
                const stats = computeHeroStats(heroSave, save.inventory);
                const slotPosition = save.activePartyIds.indexOf(tpl.id);
                const isCurrentSlot = slotPosition === activeSlotPicker;
                const isInOtherSlot = slotPosition !== -1 && slotPosition !== activeSlotPicker;

                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      onAssignPartySlot(activeSlotPicker, tpl.id);
                      setActiveSlotPicker(null);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer min-h-[76px] ${
                      isCurrentSlot
                        ? 'rpg-hud-plate-boss border-amber-400/60'
                        : 'rpg-inset-well border-[#2e3547] hover:border-amber-400/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-13 h-13 rounded-xl bg-[#141824] border border-[#2e3547] flex items-center justify-center shrink-0 p-0.5">
                        <HeroIllustration heroClass={tpl.heroClass} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#fdf7e7] truncate">
                          {tpl.name}
                        </div>
                        <div className="text-[11px] text-amber-300 font-semibold truncate">
                          {tpl.title} · Lv {heroSave.level}
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-300 mt-0.5 whitespace-nowrap">
                          HP {stats.maxHp} · ATK {stats.attack} · DEF {stats.damageReduction}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                        isCurrentSlot
                          ? 'bg-emerald-950/80 border border-emerald-400/40 text-emerald-200'
                          : isInOtherSlot
                            ? 'rpg-btn-iron text-amber-200'
                            : 'rpg-btn-gold'
                      }`}
                    >
                      {isCurrentSlot
                        ? 'Current'
                        : isInOtherSlot
                          ? `Swap (Slot ${slotPosition + 1})`
                          : 'Select'}
                    </span>
                  </button>
                );
              })}

              {filteredHeroes.length === 0 && (
                <div className="col-span-full py-10 text-center text-sm text-slate-400">
                  No unlocked heroes match &ldquo;{heroSearch}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Owned Gear Picker (filtered by Weapon / Armor / Accessory) */}
      {activeGearPicker !== null && gearPickerHero && gearPickerHeroSave && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveGearPicker(null)}
        >
          {(() => {
            const slotMeta =
              SLOTS.find((s) => s.key === activeGearPicker.slot) ?? SLOTS[0];
            const currentInstanceId =
              gearPickerHeroSave.equipment[activeGearPicker.slot];
            const currentOwned = currentInstanceId
              ? save.inventory.find((i) => i.instanceId === currentInstanceId)
              : null;
            const currentItem = currentOwned
              ? getEquipmentItem(currentOwned.itemId)
              : null;

            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="gear-picker-title"
                onClick={(e) => e.stopPropagation()}
                className="w-full sm:max-w-2xl max-h-[88dvh] rounded-t-3xl sm:rounded-2xl rpg-hud-plate flex flex-col overflow-hidden"
              >
                <div className="p-4 sm:p-5 border-b border-[#2b3245] flex items-center justify-between gap-3 shrink-0">
                  <div>
                    <h2
                      id="gear-picker-title"
                      className="font-display text-xl sm:text-2xl font-bold text-[#fdf7e7]"
                    >
                      Select {slotMeta.label} for {gearPickerHero.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300">
                      Showing owned {slotMeta.label.toLowerCase()} gear ({matchingOwnedGear.length})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGearPicker(null)}
                    aria-label="Close equipment selection"
                    className="min-w-[44px] min-h-[44px] rounded-xl rpg-btn-iron flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Currently Equipped Banner + Unequip */}
                {currentItem && (
                  <div className="mx-4 sm:mx-5 mt-3 p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/35 flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#141824] flex items-center justify-center shrink-0 p-0.5">
                        <ItemIllustration iconId={currentItem.iconId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                          Currently Equipped
                        </div>
                        <div className="text-sm font-bold text-[#fdf7e7] truncate">
                          {currentItem.name}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUnequipSlot(gearPickerHero.id, activeGearPicker.slot);
                        setActiveGearPicker(null);
                      }}
                      className="px-3 py-2 min-h-[40px] rounded-lg rpg-btn-iron text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Unequip
                    </button>
                  </div>
                )}

                {ownedCountByCategory[activeGearPicker.slot] > 6 && (
                  <div className="px-4 sm:px-5 pt-3 shrink-0">
                    <label className="relative block">
                      <span className="sr-only">
                        Search owned {slotMeta.label.toLowerCase()}
                      </span>
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={gearSearch}
                        onChange={(e) => setGearSearch(e.target.value)}
                        placeholder={`Search owned ${slotMeta.label.toLowerCase()}...`}
                        className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl rpg-inset-well text-sm text-[#fdf7e7] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
                      />
                    </label>
                  </div>
                )}

                <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5">
                  {ownedCountByCategory[activeGearPicker.slot] === 0 ? (
                    <div className="py-10 px-6 text-center rounded-xl rpg-inset-well">
                      <p className="text-sm text-slate-300 mb-4">
                        You don&apos;t own any {slotMeta.label.toLowerCase()} yet. Visit the Shop to buy gear for your heroes.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGearPicker(null);
                          onGoToShop();
                        }}
                        className="px-5 py-2.5 min-h-[44px] rounded-xl rpg-btn-gold text-sm font-bold cursor-pointer"
                      >
                        Visit Shop
                      </button>
                    </div>
                  ) : matchingOwnedGear.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-400">
                      No {slotMeta.label.toLowerCase()} matches &ldquo;{gearSearch}&rdquo;.
                    </div>
                  ) : (
                    matchingOwnedGear.map(({ owned, item }) => {
                      const ownerId = getEquippedOwner(save, owned.instanceId);
                      const ownerName = ownerId ? getHeroTemplate(ownerId)?.name : null;
                      const isEquippedHere = ownerId === gearPickerHero.id;
                      const statsSummary = formatStatsLine(item.stats);

                      return (
                        <div
                          key={owned.instanceId}
                          className="p-3 rounded-xl rpg-inset-well flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-lg bg-[#141824] border border-[#2e3547] flex items-center justify-center shrink-0 p-0.5">
                              <ItemIllustration iconId={item.iconId} className="w-full h-full" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#fdf7e7] truncate">
                                {item.name}
                              </div>
                              <div className="text-xs font-mono-num text-amber-300">
                                {statsSummary}
                              </div>
                              <div className="text-[11px] text-slate-400 capitalize mt-0.5">
                                {item.rarity}
                                {ownerName && !isEquippedHere ? (
                                  <span className="text-emerald-300">
                                    {' '}
                                    · Equipped on {ownerName}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          {isEquippedHere ? (
                            <span className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-950/75 border border-emerald-500/35 text-emerald-300 text-xs font-bold shrink-0">
                              <Check className="w-3.5 h-3.5" />
                              <span>Equipped</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onEquipItem(gearPickerHero.id, owned.instanceId);
                                setActiveGearPicker(null);
                              }}
                              className="px-3.5 py-2 min-h-[40px] rounded-lg rpg-btn-gold text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {ownerName ? 'Swap & Equip' : 'Equip'}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
