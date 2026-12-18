import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTINENTS,
  DUNGEONS,
  EQUIPMENT_CATALOG,
  HERO_TEMPLATES,
  MONSTER_TEMPLATES,
} from './data';
import {
  advanceBattleTimer,
  applyDungeonVictory,
  buyEquipment,
  computeHeroStats,
  createInitialSaveState,
  equipItem,
  initBattleState,
  isDungeonUnlocked,
  recruitHero,
  resolveSpellingAnswer,
} from './engine';
import { WORD_BANK } from './words';

test('initial save state unlocks starter party and Whispering Forest only', () => {
  const save = createInitialSaveState();
  assert.deepEqual(save.activePartyIds, ['warrior', 'archer', 'mage']);
  assert.equal(save.heroes.warrior.unlocked, true);
  assert.equal(save.heroes.cleric.unlocked, false);
  assert.equal(save.heroes.chronomancer.unlocked, false);
  assert.equal(isDungeonUnlocked(DUNGEONS[0], save), true);
  assert.equal(isDungeonUnlocked(DUNGEONS[1], save), false);
});

test('shop purchase and equipping modifies computed hero stats', () => {
  let save = createInitialSaveState();
  save.gold = 200;

  const baseWarrior = computeHeroStats(save.heroes.warrior, save.inventory);
  const buySword = buyEquipment(save, 'wpn_oak_sword', 'inst_sword_1');
  assert.equal(buySword.success, true);
  save = buySword.save;
  assert.equal(save.gold, 155);

  const equipRes = equipItem(save, 'warrior', 'inst_sword_1');
  assert.equal(equipRes.success, true);
  save = equipRes.save;

  const boostedWarrior = computeHeroStats(save.heroes.warrior, save.inventory);
  assert.equal(boostedWarrior.attack, baseWarrior.attack + 5);
});

test('tavern recruitment unlocks hero and deducts gold', () => {
  let save = createInitialSaveState();
  save.gold = 150;

  const res = recruitHero(save, 'cleric');
  assert.equal(res.success, true);
  assert.equal(res.save.heroes.cleric.unlocked, true);
  assert.equal(res.save.gold, 40);
});

test('correct spelling answer damages monster and can win encounter', () => {
  const save = createInitialSaveState();
  const dungeon = DUNGEONS[0];
  let battle = initBattleState(dungeon, save, 0);
  const question = WORD_BANK[0];
  const initialMonsterHp = battle.monster.currentHp;

  const res = resolveSpellingAnswer(battle, question.incorrectIndex, question);
  assert.equal(res.isCorrect, true);
  assert.ok(res.totalPartyDamage > 0);
  assert.equal(res.battle.monster.currentHp, Math.max(0, initialMonsterHp - res.totalPartyDamage));

  // Finish monster
  battle = {
    ...res.battle,
    encounterIndex: dungeon.encounters.length - 1,
    monster: { ...res.battle.monster, currentHp: 5 },
  };
  const winRes = resolveSpellingAnswer(battle, question.incorrectIndex, question);
  assert.equal(winRes.battle.status, 'dungeon_won');

  const victory = applyDungeonVictory(save, dungeon, winRes.battle, 1000);
  assert.ok(victory.goldEarned >= dungeon.goldReward);
  assert.equal(isDungeonUnlocked(DUNGEONS[1], victory.save), true);
  assert.equal(victory.save.learningRecords[question.id].correctCount, 2);
});

test('wrong spelling answer triggers punishment attack and review state', () => {
  const save = createInitialSaveState();
  const dungeon = DUNGEONS[0];
  const battle = initBattleState(dungeon, save, 0);
  const question = WORD_BANK[0];
  const wrongIdx = question.incorrectIndex === 0 ? 1 : 0;

  const res = resolveSpellingAnswer(battle, wrongIdx, question, () => 0);
  assert.equal(res.isCorrect, false);
  assert.ok(res.punishDamage > 0);
  assert.equal(res.punishedHeroId, 'warrior');
  assert.equal(res.battle.status, 'reviewing_mistake');
  assert.ok(res.battle.heroes[0].currentHp < res.battle.heroes[0].maxHp);
});

test('monster timer attack damages heroes and triggers defeat when all reach 0 HP', () => {
  const save = createInitialSaveState();
  const dungeon = DUNGEONS[0];
  let battle = initBattleState(dungeon, save, 0);

  // Set all heroes to 1 HP so a timer attack downs one hero, and eventually all 3
  battle = {
    ...battle,
    heroes: battle.heroes.map((h) => ({ ...h, currentHp: 1 })),
  };

  for (let i = 0; i < 3; i++) {
    const tick = advanceBattleTimer(battle, battle.monster.attackIntervalMs, () => 0);
    assert.equal(tick.didAttack, true);
    battle = tick.battle;
  }

  assert.equal(battle.status, 'defeat');
  assert.equal(battle.heroes.every((h) => h.incapacitated && h.currentHp === 0), true);
});

test('expanded 50 continents, 600 realms, 50 heroes, and 112 gear items are consistent and scale cleanly', () => {
  assert.equal(CONTINENTS.length, 50);
  assert.equal(DUNGEONS.length, 600);
  assert.equal(HERO_TEMPLATES.length, 50);
  assert.equal(EQUIPMENT_CATALOG.length, 112);
  assert.ok(Object.keys(MONSTER_TEMPLATES).length >= 1700);

  for (const cont of CONTINENTS) {
    const realms = DUNGEONS.filter((d) => d.continentId === cont.id);
    assert.equal(realms.length, 12, `Expected 12 realms in ${cont.id}`);
  }

  const continentIds = new Set(CONTINENTS.map((c) => c.id));
  const dungeonIds = new Set(DUNGEONS.map((d) => d.id));
  assert.equal(dungeonIds.size, 600);

  const usedMonsterIds = new Set<string>();
  for (const dungeon of DUNGEONS) {
    assert.ok(continentIds.has(dungeon.continentId), `Unknown continent ${dungeon.continentId}`);
    if (dungeon.unlockRequirementId) {
      assert.ok(dungeonIds.has(dungeon.unlockRequirementId), `Missing req ${dungeon.unlockRequirementId}`);
    }
    for (const enc of dungeon.encounters) {
      assert.ok(MONSTER_TEMPLATES[enc.monsterId], `Missing monster ${enc.monsterId}`);
      usedMonsterIds.add(enc.monsterId);
    }
  }
  assert.ok(usedMonsterIds.size >= 1700, `Expected >= 1700 unique monsters, got ${usedMonsterIds.size}`);

  const save = createInitialSaveState();
  const finalRealm = DUNGEONS[DUNGEONS.length - 1];

  const normalBattle = initBattleState(finalRealm, save, 0, undefined, 'normal');
  const nightmareBattle = initBattleState(finalRealm, save, 0, undefined, 'nightmare');

  assert.ok(nightmareBattle.monster.maxHp > normalBattle.monster.maxHp);
  assert.ok(nightmareBattle.monster.attackIntervalMs < normalBattle.monster.attackIntervalMs);

  const normalReward = applyDungeonVictory(save, finalRealm, normalBattle, 1000);
  const nightmareReward = applyDungeonVictory(save, finalRealm, nightmareBattle, 1000);
  assert.ok(nightmareReward.goldEarned > normalReward.goldEarned);
  assert.ok(nightmareReward.xpEarned > normalReward.xpEarned);
});
