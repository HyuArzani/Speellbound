import {
  CHALLENGE_TIERS,
  DUNGEONS,
  EQUIPMENT_CATALOG,
  HERO_TEMPLATES,
  MONSTER_TEMPLATES,
  getEquipmentItem,
  getHeroTemplate,
} from './data';
import {
  BattleHero,
  BattleMonster,
  BattleState,
  ChallengeTier,
  ComputedHeroStats,
  Difficulty,
  DungeonConfig,
  EquipmentCategory,
  GameSaveState,
  HeroSaveState,
  LearningRecord,
  SpellingQuestion,
} from './types';

export const MAX_ACTIVE_PARTY = 3;
export const XP_PER_LEVEL = 100;

export function createInitialSaveState(): GameSaveState {
  const heroes: Record<string, HeroSaveState> = {};
  for (const tpl of HERO_TEMPLATES) {
    heroes[tpl.id] = {
      id: tpl.id,
      unlocked: tpl.starterUnlocked,
      level: 1,
      xp: 0,
      equipment: {
        weapon: null,
        armor: null,
        accessory: null,
      },
    };
  }

  return {
    version: 1,
    gold: 60,
    heroes,
    activePartyIds: ['warrior', 'archer', 'mage'],
    inventory: [],
    completedDungeonIds: [],
    learningRecords: {},
    settings: {
      muted: false,
      playerName: 'Young Adventurer',
      challengeTier: 'normal',
      battleSpeed: 1,
    },
  };
}

export function computeHeroStats(
  heroSave: HeroSaveState,
  inventory: GameSaveState['inventory']
): ComputedHeroStats {
  const tpl = getHeroTemplate(heroSave.id);
  if (!tpl) {
    return { maxHp: 50, attack: 10, damageReduction: 0, goldBonusPct: 0 };
  }

  let maxHp = tpl.baseHp + (heroSave.level - 1) * tpl.hpPerLevel;
  let attack = tpl.baseAttack + (heroSave.level - 1) * tpl.attackPerLevel;

  const INNATE_DEFENSE: Partial<Record<typeof tpl.heroClass, number>> = {
    paladin: 3,
    monk: 2,
    druid: 2,
    dragoon: 3,
    valkyrie: 4,
    chronomancer: 4,
    warden: 6,
    cavalier: 4,
    frostweaver: 4,
    automaton: 9,
    sunknight: 7,
    moonkeeper: 6,
    archon: 8,
    dragon_knight: 10,
    star_oracle: 6,
    artificer: 11,
    wind_samurai: 7,
    frost_valkyr: 13,
    rune_smith: 12,
    thorn_warden: 9,
    sky_paladin: 16,
    crystal_mage: 12,
    iron_juggernaut: 22,
    lexicon_emperor: 20,
  };
  const INNATE_GOLD_PCT: Partial<Record<typeof tpl.heroClass, number>> = {
    rogue: 20,
    bard: 10,
    ranger: 15,
    sage: 20,
    alchemist: 25,
    shaman: 15,
    corsair: 35,
    astromancer: 25,
    archon: 30,
    shadow_ninja: 25,
    beast_tamer: 35,
    artificer: 25,
    sun_priestess: 25,
    tide_caller: 30,
    void_walker: 40,
    lute_maestro: 35,
    desert_nomad: 45,
    lexicon_emperor: 50,
  };

  let damageReduction = INNATE_DEFENSE[tpl.heroClass] ?? 0;
  let goldBonusPct = INNATE_GOLD_PCT[tpl.heroClass] ?? 0;

  const slotIds = [
    heroSave.equipment.weapon,
    heroSave.equipment.armor,
    heroSave.equipment.accessory,
  ];

  for (const instanceId of slotIds) {
    if (!instanceId) continue;
    const owned = inventory.find((i) => i.instanceId === instanceId);
    if (!owned) continue;
    const item = getEquipmentItem(owned.itemId);
    if (!item) continue;
    maxHp += item.stats.maxHpBonus ?? 0;
    attack += item.stats.attackBonus ?? 0;
    damageReduction += item.stats.damageReduction ?? 0;
    goldBonusPct += item.stats.goldBonusPct ?? 0;
  }

  return { maxHp, attack, damageReduction, goldBonusPct };
}

export function isDungeonUnlocked(dungeon: DungeonConfig, save: GameSaveState): boolean {
  if (!dungeon.unlockRequirementId) return true;
  return save.completedDungeonIds.includes(dungeon.unlockRequirementId);
}

export function recruitHero(
  save: GameSaveState,
  heroId: string
): { success: boolean; save: GameSaveState; error?: string } {
  const tpl = getHeroTemplate(heroId);
  const heroState = save.heroes[heroId];
  if (!tpl || !heroState) {
    return { success: false, save, error: 'Hero not found.' };
  }
  if (heroState.unlocked) {
    return { success: false, save, error: 'Hero is already recruited.' };
  }
  if (save.gold < tpl.recruitCost) {
    return { success: false, save, error: 'Not enough gold.' };
  }

  const nextPartyIds =
    save.activePartyIds.length < MAX_ACTIVE_PARTY
      ? [...save.activePartyIds, heroId]
      : save.activePartyIds;

  return {
    success: true,
    save: {
      ...save,
      gold: save.gold - tpl.recruitCost,
      activePartyIds: nextPartyIds,
      heroes: {
        ...save.heroes,
        [heroId]: {
          ...heroState,
          unlocked: true,
        },
      },
    },
  };
}

export function buyEquipment(
  save: GameSaveState,
  itemId: string,
  instanceId: string = `eq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
): { success: boolean; save: GameSaveState; error?: string } {
  const item = EQUIPMENT_CATALOG.find((e) => e.id === itemId);
  if (!item) {
    return { success: false, save, error: 'Item not found.' };
  }
  if (save.gold < item.price) {
    return { success: false, save, error: 'Not enough gold.' };
  }

  return {
    success: true,
    save: {
      ...save,
      gold: save.gold - item.price,
      inventory: [...save.inventory, { instanceId, itemId }],
    },
  };
}

export function getEquippedOwner(
  save: GameSaveState,
  instanceId: string
): string | null {
  for (const hero of Object.values(save.heroes)) {
    if (
      hero.equipment.weapon === instanceId ||
      hero.equipment.armor === instanceId ||
      hero.equipment.accessory === instanceId
    ) {
      return hero.id;
    }
  }
  return null;
}

export function equipItem(
  save: GameSaveState,
  heroId: string,
  instanceId: string
): { success: boolean; save: GameSaveState; error?: string } {
  const hero = save.heroes[heroId];
  if (!hero || !hero.unlocked) {
    return { success: false, save, error: 'Hero is not unlocked.' };
  }
  const owned = save.inventory.find((i) => i.instanceId === instanceId);
  if (!owned) {
    return { success: false, save, error: 'Item not in inventory.' };
  }
  const item = getEquipmentItem(owned.itemId);
  if (!item) {
    return { success: false, save, error: 'Unknown item.' };
  }

  // Unequip from any previous owner first so items aren't duplicated across heroes
  const updatedHeroes: Record<string, HeroSaveState> = {};
  for (const [id, h] of Object.entries(save.heroes)) {
    updatedHeroes[id] = {
      ...h,
      equipment: {
        weapon: h.equipment.weapon === instanceId ? null : h.equipment.weapon,
        armor: h.equipment.armor === instanceId ? null : h.equipment.armor,
        accessory: h.equipment.accessory === instanceId ? null : h.equipment.accessory,
      },
    };
  }

  updatedHeroes[heroId] = {
    ...updatedHeroes[heroId],
    equipment: {
      ...updatedHeroes[heroId].equipment,
      [item.category]: instanceId,
    },
  };

  return {
    success: true,
    save: {
      ...save,
      heroes: updatedHeroes,
    },
  };
}

export function unequipSlot(
  save: GameSaveState,
  heroId: string,
  slot: EquipmentCategory
): GameSaveState {
  const hero = save.heroes[heroId];
  if (!hero) return save;
  return {
    ...save,
    heroes: {
      ...save.heroes,
      [heroId]: {
        ...hero,
        equipment: {
          ...hero.equipment,
          [slot]: null,
        },
      },
    },
  };
}

export function togglePartyMember(save: GameSaveState, heroId: string): GameSaveState {
  const hero = save.heroes[heroId];
  if (!hero || !hero.unlocked) return save;

  const isInParty = save.activePartyIds.includes(heroId);
  if (isInParty) {
    if (save.activePartyIds.length <= 1) return save; // Keep at least 1 hero
    return {
      ...save,
      activePartyIds: save.activePartyIds.filter((id) => id !== heroId),
    };
  }

  if (save.activePartyIds.length >= MAX_ACTIVE_PARTY) {
    // Replace the last slot so switching feels seamless
    return {
      ...save,
      activePartyIds: [...save.activePartyIds.slice(0, MAX_ACTIVE_PARTY - 1), heroId],
    };
  }

  return {
    ...save,
    activePartyIds: [...save.activePartyIds, heroId],
  };
}

export function assignHeroToPartySlot(
  save: GameSaveState,
  slotIndex: number,
  heroId: string
): GameSaveState {
  const hero = save.heroes[heroId];
  if (!hero || !hero.unlocked) return save;
  if (slotIndex < 0 || slotIndex >= MAX_ACTIVE_PARTY) return save;

  const nextParty = [...save.activePartyIds];
  const existingIndex = nextParty.indexOf(heroId);

  if (existingIndex === slotIndex) {
    return save;
  }

  if (slotIndex < nextParty.length) {
    if (existingIndex !== -1) {
      const displacedHeroId = nextParty[slotIndex];
      nextParty[slotIndex] = heroId;
      nextParty[existingIndex] = displacedHeroId;
    } else {
      nextParty[slotIndex] = heroId;
    }
  } else {
    if (existingIndex !== -1) {
      nextParty.splice(existingIndex, 1);
    }
    nextParty.push(heroId);
  }

  return {
    ...save,
    activePartyIds: nextParty,
  };
}

export function buildBattleHeroes(save: GameSaveState): BattleHero[] {
  const ids = save.activePartyIds.filter((id) => save.heroes[id]?.unlocked);
  const partyIds = ids.length > 0 ? ids : ['warrior'];

  return partyIds.map((id) => {
    const heroSave = save.heroes[id];
    const tpl = getHeroTemplate(id)!;
    const stats = computeHeroStats(heroSave, save.inventory);
    return {
      id: tpl.id,
      name: tpl.name,
      heroClass: tpl.heroClass,
      level: heroSave.level,
      currentHp: stats.maxHp,
      maxHp: stats.maxHp,
      attack: stats.attack,
      damageReduction: stats.damageReduction,
      goldBonusPct: stats.goldBonusPct,
      incapacitated: false,
    };
  });
}

export function buildBattleMonster(
  dungeon: DungeonConfig,
  encounterIndex: number,
  challengeTier: ChallengeTier = 'normal'
): BattleMonster {
  const enc = dungeon.encounters[encounterIndex] ?? dungeon.encounters[0];
  const tpl = MONSTER_TEMPLATES[enc.monsterId];
  const tier = CHALLENGE_TIERS[challengeTier] ?? CHALLENGE_TIERS.normal;
  const maxHp = Math.round(tpl.baseHp * enc.hpMultiplier * tier.hpMultiplier);
  const attackDamage = Math.round(tpl.baseAttack * enc.attackMultiplier * tier.attackMultiplier);
  const attackIntervalMs = Math.max(
    2200,
    Math.round(tpl.attackIntervalMs * enc.intervalMultiplier * tier.intervalMultiplier)
  );

  return {
    templateId: tpl.id,
    name: tpl.name,
    visualId: tpl.visualId,
    currentHp: maxHp,
    maxHp,
    attackDamage,
    attackIntervalMs,
    elapsedTimerMs: 0,
    isBoss: tpl.isBoss,
  };
}

export function initBattleState(
  dungeon: DungeonConfig,
  save: GameSaveState,
  encounterIndex = 0,
  carryOverHeroes?: BattleHero[],
  challengeTier: ChallengeTier = save.settings?.challengeTier ?? 'normal'
): BattleState {
  const heroes = carryOverHeroes
    ? carryOverHeroes.map((h) => ({ ...h }))
    : buildBattleHeroes(save);

  return {
    dungeonId: dungeon.id,
    challengeTier,
    encounterIndex,
    totalEncounters: dungeon.encounters.length,
    heroes,
    monster: buildBattleMonster(dungeon, encounterIndex, challengeTier),
    status: 'active',
    wordsSolved: 0,
    wordsCorrect: 0,
    wordsMissed: 0,
    history: [],
    lastMistake: null,
  };
}

export function getEncounterDifficulty(
  dungeon: DungeonConfig,
  encounterIndex: number
): Difficulty {
  const enc = dungeon.encounters[encounterIndex];
  return enc?.difficultyOverride ?? dungeon.difficulty;
}

export function resolveSpellingAnswer(
  battle: BattleState,
  chosenIndex: number,
  question: SpellingQuestion,
  rng: () => number = Math.random
): {
  battle: BattleState;
  isCorrect: boolean;
  totalPartyDamage: number;
  healedHeroId: string | null;
  healAmount: number;
  punishedHeroId: string | null;
  punishDamage: number;
} {
  if (battle.status !== 'active') {
    return {
      battle,
      isCorrect: false,
      totalPartyDamage: 0,
      healedHeroId: null,
      healAmount: 0,
      punishedHeroId: null,
      punishDamage: 0,
    };
  }

  const isCorrect = chosenIndex === question.incorrectIndex;
  const outcome = { question, correct: isCorrect, chosenIndex };

  if (isCorrect) {
    const livingHeroes = battle.heroes.filter((h) => !h.incapacitated && h.currentHp > 0);
    const totalPartyDamage = livingHeroes.reduce((sum, h) => sum + h.attack, 0);

    // Healer special abilities: sum passive healing across living healer heroes
    const HEAL_BY_CLASS: Partial<Record<(typeof livingHeroes)[number]['heroClass'], number>> = {
      cleric: 12,
      bard: 6,
      monk: 6,
      alchemist: 8,
      druid: 10,
      sage: 16,
      frostweaver: 12,
      shaman: 20,
      astromancer: 14,
      sunknight: 18,
      moonkeeper: 26,
      archon: 22,
      star_oracle: 32,
      sun_priestess: 40,
      thorn_warden: 38,
      tide_caller: 44,
      lute_maestro: 46,
      aurora_archer: 36,
      lexicon_emperor: 55,
    };
    const potentialHeal = livingHeroes.reduce(
      (sum, h) => sum + (HEAL_BY_CLASS[h.heroClass] ?? 0),
      0
    );

    let healedHeroId: string | null = null;
    let healAmount = 0;
    let nextHeroes = battle.heroes.map((h) => ({ ...h }));

    if (potentialHeal > 0) {
      const injured = nextHeroes
        .filter((h) => !h.incapacitated && h.currentHp < h.maxHp)
        .sort((a, b) => a.currentHp / a.maxHp - b.currentHp / b.maxHp);
      if (injured.length > 0) {
        const target = injured[0];
        healAmount = Math.min(potentialHeal, target.maxHp - target.currentHp);
        healedHeroId = target.id;
        nextHeroes = nextHeroes.map((h) =>
          h.id === target.id ? { ...h, currentHp: h.currentHp + healAmount } : h
        );
      }
    }

    const nextMonsterHp = Math.max(0, battle.monster.currentHp - totalPartyDamage);
    const monsterDefeated = nextMonsterHp === 0;
    const isFinalEncounter = battle.encounterIndex + 1 >= battle.totalEncounters;

    const nextStatus: BattleState['status'] = monsterDefeated
      ? isFinalEncounter
        ? 'dungeon_won'
        : 'encounter_won'
      : 'active';

    return {
      battle: {
        ...battle,
        heroes: nextHeroes,
        monster: {
          ...battle.monster,
          currentHp: nextMonsterHp,
        },
        status: nextStatus,
        wordsSolved: battle.wordsSolved + 1,
        wordsCorrect: battle.wordsCorrect + 1,
        history: [...battle.history, outcome],
        lastMistake: null,
      },
      isCorrect: true,
      totalPartyDamage,
      healedHeroId,
      healAmount,
      punishedHeroId: null,
      punishDamage: 0,
    };
  }

  // Wrong letter selected -> Monster immediately delivers a punishment strike!
  const livingHeroes = battle.heroes.filter((h) => !h.incapacitated && h.currentHp > 0);
  if (livingHeroes.length === 0) {
    return {
      battle: { ...battle, status: 'defeat' },
      isCorrect: false,
      totalPartyDamage: 0,
      healedHeroId: null,
      healAmount: 0,
      punishedHeroId: null,
      punishDamage: 0,
    };
  }

  const target = livingHeroes[Math.floor(rng() * livingHeroes.length)];
  const rawPunish = Math.max(4, Math.round(battle.monster.attackDamage * 0.85));
  const punishDamage = Math.max(2, rawPunish - target.damageReduction);

  const nextHeroes = battle.heroes.map((h) => {
    if (h.id !== target.id) return h;
    const nextHp = Math.max(0, h.currentHp - punishDamage);
    return {
      ...h,
      currentHp: nextHp,
      incapacitated: nextHp === 0,
    };
  });

  const allDown = nextHeroes.every((h) => h.incapacitated || h.currentHp <= 0);

  return {
    battle: {
      ...battle,
      heroes: nextHeroes,
      status: allDown ? 'defeat' : 'reviewing_mistake',
      wordsSolved: battle.wordsSolved + 1,
      wordsMissed: battle.wordsMissed + 1,
      history: [...battle.history, outcome],
      lastMistake: outcome,
    },
    isCorrect: false,
    totalPartyDamage: 0,
    healedHeroId: null,
    healAmount: 0,
    punishedHeroId: target.id,
    punishDamage,
  };
}

export function applyMonsterTimerAttack(
  battle: BattleState,
  rng: () => number = Math.random
): {
  battle: BattleState;
  targetHeroId: string | null;
  damage: number;
} {
  if (battle.status !== 'active') {
    return { battle, targetHeroId: null, damage: 0 };
  }

  const livingHeroes = battle.heroes.filter((h) => !h.incapacitated && h.currentHp > 0);
  if (livingHeroes.length === 0) {
    return {
      battle: { ...battle, status: 'defeat' },
      targetHeroId: null,
      damage: 0,
    };
  }

  const target = livingHeroes[Math.floor(rng() * livingHeroes.length)];
  const damage = Math.max(2, battle.monster.attackDamage - target.damageReduction);

  const nextHeroes = battle.heroes.map((h) => {
    if (h.id !== target.id) return h;
    const nextHp = Math.max(0, h.currentHp - damage);
    return {
      ...h,
      currentHp: nextHp,
      incapacitated: nextHp === 0,
    };
  });

  const allDown = nextHeroes.every((h) => h.incapacitated || h.currentHp <= 0);

  return {
    battle: {
      ...battle,
      heroes: nextHeroes,
      monster: {
        ...battle.monster,
        elapsedTimerMs: 0,
      },
      status: allDown ? 'defeat' : 'active',
    },
    targetHeroId: target.id,
    damage,
  };
}

export function advanceBattleTimer(
  battle: BattleState,
  deltaMs: number,
  rng: () => number = Math.random
): {
  battle: BattleState;
  didAttack: boolean;
  targetHeroId: string | null;
  damage: number;
} {
  if (battle.status !== 'active') {
    return { battle, didAttack: false, targetHeroId: null, damage: 0 };
  }

  const nextElapsed = battle.monster.elapsedTimerMs + deltaMs;
  if (nextElapsed >= battle.monster.attackIntervalMs) {
    const attackResult = applyMonsterTimerAttack(battle, rng);
    return {
      battle: attackResult.battle,
      didAttack: true,
      targetHeroId: attackResult.targetHeroId,
      damage: attackResult.damage,
    };
  }

  return {
    battle: {
      ...battle,
      monster: {
        ...battle.monster,
        elapsedTimerMs: nextElapsed,
      },
    },
    didAttack: false,
    targetHeroId: null,
    damage: 0,
  };
}

export function recordWordOutcomes(
  existingRecords: Record<string, LearningRecord>,
  outcomes: BattleState['history'],
  now: number = Date.now()
): Record<string, LearningRecord> {
  const next = { ...existingRecords };
  for (const entry of outcomes) {
    const prev = next[entry.question.id];
    next[entry.question.id] = {
      questionId: entry.question.id,
      correctWord: entry.question.correctWord,
      difficulty: entry.question.difficulty,
      definition: entry.question.definition,
      exampleSentence: entry.question.exampleSentence,
      correctCount: (prev?.correctCount ?? 0) + (entry.correct ? 1 : 0),
      incorrectCount: (prev?.incorrectCount ?? 0) + (entry.correct ? 0 : 1),
      lastSeenAt: now,
    };
  }
  return next;
}

export function applyDungeonVictory(
  save: GameSaveState,
  dungeon: DungeonConfig,
  battle: BattleState,
  now: number = Date.now()
): {
  save: GameSaveState;
  goldEarned: number;
  bonusGold: number;
  xpEarned: number;
  leveledUpHeroIds: string[];
  newlyUnlockedDungeonName: string | null;
} {
  const tier = CHALLENGE_TIERS[battle.challengeTier] ?? CHALLENGE_TIERS.normal;
  const partyBonusPct = battle.heroes.reduce((sum, h) => sum + h.goldBonusPct, 0);
  const baseGold = Math.round(dungeon.goldReward * tier.rewardMultiplier);
  const bonusGold = Math.round((baseGold * partyBonusPct) / 100);
  const goldEarned = baseGold + bonusGold;
  const xpEarned = Math.round(dungeon.xpReward * tier.rewardMultiplier);

  const updatedHeroes: Record<string, HeroSaveState> = { ...save.heroes };
  const leveledUpHeroIds: string[] = [];

  for (const heroId of save.activePartyIds) {
    const hero = updatedHeroes[heroId];
    if (!hero || !hero.unlocked) continue;
    let totalXp = hero.xp + xpEarned;
    let level = hero.level;
    while (totalXp >= XP_PER_LEVEL) {
      totalXp -= XP_PER_LEVEL;
      level += 1;
      if (!leveledUpHeroIds.includes(heroId)) {
        leveledUpHeroIds.push(heroId);
      }
    }
    updatedHeroes[heroId] = {
      ...hero,
      level,
      xp: totalXp,
    };
  }

  const completed = save.completedDungeonIds.includes(dungeon.id)
    ? save.completedDungeonIds
    : [...save.completedDungeonIds, dungeon.id];

  const nextSave: GameSaveState = {
    ...save,
    gold: save.gold + goldEarned,
    heroes: updatedHeroes,
    completedDungeonIds: completed,
    learningRecords: recordWordOutcomes(save.learningRecords, battle.history, now),
  };

  const newlyUnlocked = DUNGEONS.find(
    (d) =>
      d.unlockRequirementId === dungeon.id &&
      !save.completedDungeonIds.includes(dungeon.id)
  );

  return {
    save: nextSave,
    goldEarned,
    bonusGold,
    xpEarned,
    leveledUpHeroIds,
    newlyUnlockedDungeonName: newlyUnlocked ? newlyUnlocked.name : null,
  };
}

export function applyDungeonDefeat(
  save: GameSaveState,
  battle: BattleState,
  now: number = Date.now()
): GameSaveState {
  return {
    ...save,
    learningRecords: recordWordOutcomes(save.learningRecords, battle.history, now),
  };
}

export function unlockAllWithCheat(save: GameSaveState): GameSaveState {
  const unlockedHeroes: Record<string, HeroSaveState> = { ...save.heroes };
  for (const tpl of HERO_TEMPLATES) {
    const existing = unlockedHeroes[tpl.id];
    unlockedHeroes[tpl.id] = existing
      ? { ...existing, unlocked: true }
      : {
          id: tpl.id,
          unlocked: true,
          level: 1,
          xp: 0,
          equipment: { weapon: null, armor: null, accessory: null },
        };
  }

  const ownedItemIds = new Set(save.inventory.map((owned) => owned.itemId));
  const nextInventory = [...save.inventory];
  for (const item of EQUIPMENT_CATALOG) {
    if (!ownedItemIds.has(item.id)) {
      nextInventory.push({
        instanceId: `cheat_${item.id}`,
        itemId: item.id,
      });
    }
  }

  return {
    ...save,
    gold: Math.max(save.gold, 9999999),
    heroes: unlockedHeroes,
    inventory: nextInventory,
    completedDungeonIds: DUNGEONS.map((d) => d.id),
  };
}

