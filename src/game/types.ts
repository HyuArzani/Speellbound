export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master' | 'legendary';

export type ChallengeTier = 'normal' | 'heroic' | 'nightmare';

export type HeroClass =
  | 'warrior'
  | 'archer'
  | 'mage'
  | 'cleric'
  | 'rogue'
  | 'paladin'
  | 'bard'
  | 'ranger'
  | 'monk'
  | 'druid'
  | 'berserker'
  | 'alchemist'
  | 'valkyrie'
  | 'spellblade'
  | 'dragoon'
  | 'warden'
  | 'sage'
  | 'chronomancer'
  | 'cavalier'
  | 'pyromancer'
  | 'frostweaver'
  | 'shaman'
  | 'corsair'
  | 'blademaster'
  | 'astromancer'
  | 'automaton'
  | 'sunknight'
  | 'stormcaller'
  | 'moonkeeper'
  | 'archon'
  | 'shadow_ninja'
  | 'dragon_knight'
  | 'beast_tamer'
  | 'star_oracle'
  | 'artificer'
  | 'wind_samurai'
  | 'frost_valkyr'
  | 'sun_priestess'
  | 'rune_smith'
  | 'thorn_warden'
  | 'tide_caller'
  | 'ember_witch'
  | 'sky_paladin'
  | 'void_walker'
  | 'lute_maestro'
  | 'crystal_mage'
  | 'iron_juggernaut'
  | 'desert_nomad'
  | 'aurora_archer'
  | 'lexicon_emperor';

export type EquipmentCategory = 'weapon' | 'armor' | 'accessory';

export type EquipmentRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type MapBadgeIcon =
  | 'forest'
  | 'cave'
  | 'marsh'
  | 'ruins'
  | 'frost'
  | 'castle'
  | 'storm'
  | 'dragon'
  | 'astral'
  | 'coral'
  | 'volcano'
  | 'pyramid';

export type MonsterVisualId =
  | 'slime'
  | 'spriggan'
  | 'treant_boss'
  | 'goblin'
  | 'bat'
  | 'warlord_boss'
  | 'toad'
  | 'hydra'
  | 'swamp_boss'
  | 'golem'
  | 'wraith'
  | 'guardian_boss'
  | 'yeti'
  | 'roc'
  | 'frost_boss'
  | 'knight'
  | 'gargoyle'
  | 'archon_boss'
  | 'elemental'
  | 'wyvern'
  | 'tempest_boss'
  | 'drake'
  | 'hound'
  | 'wyrm_boss'
  | 'astral_sentinel'
  | 'chimera'
  | 'chronos_boss'
  | 'mushroom'
  | 'scorpion'
  | 'kraken'
  | 'phoenix'
  | 'cerberus'
  | 'mimic'
  | 'lich'
  | 'titan'
  | 'djinn'
  | 'spider'
  | 'behemoth'
  | 'seraph'
  | 'wolf'
  | 'basilisk'
  | 'minotaur'
  | 'manticore'
  | 'banshee'
  | 'ice_wyrm'
  | 'sandworm'
  | 'griffin'
  | 'hydra_king'
  | 'pumpkin_knight'
  | 'clockwork_owl'
  | 'star_leviathan'
  | 'clockwork_spider'
  | 'brass_tarantula'
  | 'arcane_arachnid'
  | 'void_weaver'
  | 'rhino_behemoth'
  | 'magma_rhino'
  | 'iron_behemoth'
  | 'glacier_rhino'
  | 'coral_naga'
  | 'abyssal_naga'
  | 'jade_naga'
  | 'venom_naga'
  | 'shadow_panther'
  | 'astral_panther'
  | 'ember_panther'
  | 'frost_lynx'
  | 'angler_leviathan'
  | 'abyssal_eel'
  | 'void_serpent'
  | 'crimson_sea_dragon'
  | 'frost_mammoth'
  | 'tusked_behemoth'
  | 'polar_mastodon'
  | 'aurora_mammoth'
  | 'magma_colossus'
  | 'volcanic_titan'
  | 'cinder_giant'
  | 'obsidian_colossus'
  | 'spectral_reaper'
  | 'plague_wraith'
  | 'lantern_phantom'
  | 'crimson_reaper'
  | 'emerald_prism'
  | 'sapphire_golem'
  | 'amethyst_monolith'
  | 'ruby_construct'
  | 'royal_scarab'
  | 'emerald_beetle'
  | 'obsidian_scarab'
  | 'solar_khepri'
  | 'thunderbird'
  | 'storm_phoenix'
  | 'aurora_falcon'
  | 'skyfire_eagle'
  | 'void_sphinx'
  | 'cosmic_lion'
  | 'eclipse_sphinx'
  | 'astral_chimera'
  | 'oni_warlord'
  | 'jade_oni'
  | 'iron_shogun'
  | 'ember_oni'
  | 'spore_king'
  | 'amber_myconid'
  | 'frost_myconid'
  | 'twilight_fungus'
  | 'solar_phoenix'
  | 'celestial_firebird'
  | 'prism_phoenix'
  | 'blue_nova_bird'
  | 'mech_kraken'
  | 'deep_automaton'
  | 'gold_nautilus'
  | 'steam_leviathan'
  | 'star_titan';

export interface SpellingQuestion {
  id: string;
  correctWord: string;
  displayWord: string;
  incorrectLetter: string;
  incorrectIndex: number;
  difficulty: Difficulty;
  definition: string;
  exampleSentence: string;
}

export interface EquipmentStats {
  attackBonus?: number;
  maxHpBonus?: number;
  damageReduction?: number;
  goldBonusPct?: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: EquipmentCategory;
  rarity: EquipmentRarity;
  price: number;
  description: string;
  iconId: string;
  stats: EquipmentStats;
  preferredClasses?: HeroClass[];
}

export interface OwnedEquipment {
  instanceId: string;
  itemId: string;
}

export interface HeroEquipmentSlots {
  weapon: string | null; // instanceId
  armor: string | null;
  accessory: string | null;
}

export interface HeroTemplate {
  id: string;
  name: string;
  heroClass: HeroClass;
  title: string;
  description: string;
  specialAbility: string;
  baseHp: number;
  baseAttack: number;
  hpPerLevel: number;
  attackPerLevel: number;
  recruitCost: number;
  starterUnlocked: boolean;
}

export interface HeroSaveState {
  id: string;
  unlocked: boolean;
  level: number;
  xp: number;
  equipment: HeroEquipmentSlots;
}

export interface ComputedHeroStats {
  maxHp: number;
  attack: number;
  damageReduction: number;
  goldBonusPct: number;
}

export interface MonsterTemplate {
  id: string;
  name: string;
  visualId: MonsterVisualId;
  baseHp: number;
  baseAttack: number;
  attackIntervalMs: number;
  isBoss: boolean;
  flavorText: string;
}

export interface EncounterConfig {
  monsterId: string;
  difficultyOverride?: Difficulty;
  hpMultiplier: number;
  attackMultiplier: number;
  intervalMultiplier: number;
}

export interface ContinentConfig {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  description: string;
  difficultyLabel: string;
  seaTopColor: string;
  seaBottomColor: string;
  landLightColor: string;
  landMidColor: string;
  landEdgeColor: string;
  accentColor: string;
  coastPath: string;
}

export interface DungeonConfig {
  id: string;
  continentId: string;
  name: string;
  subtitle: string;
  difficulty: Difficulty;
  recommendedLevel: number;
  description: string;
  backgroundImage: string;
  backdropTint?: string;
  accentColor: string;
  goldReward: number;
  xpReward: number;
  unlockRequirementId: string | null;
  mapCoord: {
    x: number;
    y: number;
    badgeIcon: MapBadgeIcon;
  };
  encounters: EncounterConfig[];
}

export interface LearningRecord {
  questionId: string;
  correctWord: string;
  difficulty: Difficulty;
  definition: string;
  exampleSentence: string;
  correctCount: number;
  incorrectCount: number;
  lastSeenAt: number;
}

export interface GameSettings {
  muted: boolean;
  playerName: string;
  challengeTier: ChallengeTier;
  battleSpeed: 1 | 2;
}

export interface GameSaveState {
  version: number;
  gold: number;
  heroes: Record<string, HeroSaveState>;
  activePartyIds: string[];
  inventory: OwnedEquipment[];
  completedDungeonIds: string[];
  learningRecords: Record<string, LearningRecord>;
  settings: GameSettings;
}

export interface BattleHero {
  id: string;
  name: string;
  heroClass: HeroClass;
  level: number;
  currentHp: number;
  maxHp: number;
  attack: number;
  damageReduction: number;
  goldBonusPct: number;
  incapacitated: boolean;
}

export interface BattleMonster {
  templateId: string;
  name: string;
  visualId: MonsterVisualId;
  currentHp: number;
  maxHp: number;
  attackDamage: number;
  attackIntervalMs: number;
  elapsedTimerMs: number;
  isBoss: boolean;
}

export interface BattleEventFeedback {
  id: number;
  type: 'party_attack' | 'monster_punish' | 'monster_timer' | 'heal';
  targetId: string;
  amount: number;
  label?: string;
}

export interface BattleWordOutcome {
  question: SpellingQuestion;
  correct: boolean;
  chosenIndex: number;
}

export interface BattleState {
  dungeonId: string;
  challengeTier: ChallengeTier;
  encounterIndex: number;
  totalEncounters: number;
  heroes: BattleHero[];
  monster: BattleMonster;
  status: 'active' | 'reviewing_mistake' | 'encounter_won' | 'dungeon_won' | 'defeat';
  wordsSolved: number;
  wordsCorrect: number;
  wordsMissed: number;
  history: BattleWordOutcome[];
  lastMistake: BattleWordOutcome | null;
}

export type AppScreen =
  | 'title'
  | 'map'
  | 'battle'
  | 'tavern'
  | 'shop'
  | 'inventory'
  | 'journal';
