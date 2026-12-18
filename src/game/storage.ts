import { createInitialSaveState } from './engine';
import { GameSaveState } from './types';

const STORAGE_KEY = 'spellbound_dungeon_save_v1';

export function hasSavedGame(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function loadSaveState(): GameSaveState {
  const fresh = createInitialSaveState();
  try {
    if (typeof window === 'undefined') return fresh;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    if (!parsed || typeof parsed !== 'object') return fresh;

    // Merge with fresh state so newly added hero templates or fields never break older saves
    const mergedHeroes = { ...fresh.heroes };
    if (parsed.heroes && typeof parsed.heroes === 'object') {
      for (const [id, heroVal] of Object.entries(parsed.heroes)) {
        if (mergedHeroes[id] && heroVal) {
          mergedHeroes[id] = {
            ...mergedHeroes[id],
            ...heroVal,
            equipment: {
              ...mergedHeroes[id].equipment,
              ...(heroVal.equipment ?? {}),
            },
          };
        }
      }
    }

    return {
      ...fresh,
      ...parsed,
      heroes: mergedHeroes,
      activePartyIds:
        Array.isArray(parsed.activePartyIds) && parsed.activePartyIds.length > 0
          ? parsed.activePartyIds.filter((id) => mergedHeroes[id]?.unlocked)
          : fresh.activePartyIds,
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
      completedDungeonIds: Array.isArray(parsed.completedDungeonIds)
        ? parsed.completedDungeonIds
        : [],
      learningRecords:
        parsed.learningRecords && typeof parsed.learningRecords === 'object'
          ? parsed.learningRecords
          : {},
      settings: {
        ...fresh.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return fresh;
  }
}

export function persistSaveState(save: GameSaveState): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearSaveState(): GameSaveState {
  const fresh = createInitialSaveState();
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    }
  } catch {
    // Ignore storage errors
  }
  return fresh;
}
