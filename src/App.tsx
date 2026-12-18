import { useCallback, useEffect, useState } from 'react';
import { BattleScreen } from './components/BattleScreen';
import { GameNavShell } from './components/GameNavShell';
import { InventoryScreen } from './components/InventoryScreen';
import { JournalScreen } from './components/JournalScreen';
import { ShopScreen } from './components/ShopScreen';
import { TavernScreen } from './components/TavernScreen';
import { TitleScreen } from './components/TitleScreen';
import { WorldMapScreen } from './components/WorldMapScreen';
import { soundEngine } from './game/audio';
import { DUNGEONS, getDungeonConfig } from './game/data';
import {
  applyDungeonDefeat,
  applyDungeonVictory,
  assignHeroToPartySlot,
  buyEquipment,
  equipItem,
  recruitHero,
  togglePartyMember,
  unequipSlot,
  unlockAllWithCheat,
} from './game/engine';
import { ENABLE_CHEAT_UNLOCK_ALL } from './game/flags';
import { clearSaveState, hasSavedGame, loadSaveState, persistSaveState } from './game/storage';
import { AppScreen, BattleState, ChallengeTier, EquipmentCategory, GameSaveState } from './game/types';

export default function App() {
  const [save, setSave] = useState<GameSaveState>(() => loadSaveState());
  const [saveExists, setSaveExists] = useState<boolean>(() => hasSavedGame());
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'battle';
      }
    }
    return 'title';
  });
  const [activeDungeonId, setActiveDungeonId] = useState<string>(DUNGEONS[0].id);

  // Sync audio mute state
  useEffect(() => {
    soundEngine.setMuted(save.settings.muted);
  }, [save.settings.muted]);

  // Persist save changes automatically
  useEffect(() => {
    persistSaveState(save);
  }, [save]);

  // Sync body dataset state outside battle screen
  useEffect(() => {
    if (screen === 'title') {
      document.body.dataset.state = 'title';
    } else if (screen !== 'battle') {
      document.body.dataset.state = 'playing';
    }
  }, [screen]);

  const handleToggleMute = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, muted: !prev.settings.muted },
    }));
  }, []);

  const handleUpdatePlayerName = useCallback((playerName: string) => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, playerName },
    }));
  }, []);

  const handleChangeChallengeTier = useCallback((challengeTier: ChallengeTier) => {
    soundEngine.playClick();
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, challengeTier },
    }));
  }, []);

  const handleToggleBattleSpeed = useCallback(() => {
    soundEngine.playClick();
    setSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        battleSpeed: prev.settings.battleSpeed === 2 ? 1 : 2,
      },
    }));
  }, []);

  const handleStartAdventure = useCallback(() => {
    soundEngine.playClick();
    setScreen('map');
  }, []);

  const handleNewGame = useCallback(() => {
    soundEngine.playClick();
    const fresh = clearSaveState();
    setSave(fresh);
    setSaveExists(true);
    setScreen('map');
  }, []);

  const handleCheatUnlockAll = useCallback(() => {
    if (!ENABLE_CHEAT_UNLOCK_ALL) return;
    soundEngine.playVictory();
    setSave((prev) => unlockAllWithCheat(prev));
    setSaveExists(true);
  }, []);

  const handleEnterDungeon = useCallback((dungeonId: string) => {
    soundEngine.playClick();
    setActiveDungeonId(dungeonId);
    setScreen('battle');
  }, []);

  const handleRecruitHero = useCallback((heroId: string) => {
    setSave((prev) => {
      const res = recruitHero(prev, heroId);
      if (res.success) {
        soundEngine.playPurchase();
      }
      return res.save;
    });
  }, []);

  const handleBuyItem = useCallback((itemId: string) => {
    setSave((prev) => {
      const res = buyEquipment(prev, itemId);
      if (res.success) {
        soundEngine.playPurchase();
      }
      return res.save;
    });
  }, []);

  const handleToggleParty = useCallback((heroId: string) => {
    soundEngine.playClick();
    setSave((prev) => togglePartyMember(prev, heroId));
  }, []);

  const handleAssignPartySlot = useCallback((slotIndex: number, heroId: string) => {
    soundEngine.playClick();
    setSave((prev) => assignHeroToPartySlot(prev, slotIndex, heroId));
  }, []);

  const handleEquipItem = useCallback((heroId: string, instanceId: string) => {
    soundEngine.playClick();
    setSave((prev) => equipItem(prev, heroId, instanceId).save);
  }, []);

  const handleUnequipSlot = useCallback((heroId: string, slot: EquipmentCategory) => {
    soundEngine.playClick();
    setSave((prev) => unequipSlot(prev, heroId, slot));
  }, []);

  const activeDungeon = getDungeonConfig(activeDungeonId) ?? DUNGEONS[0];

  const handleDungeonVictory = useCallback(
    (battle: BattleState) => {
      let rewardSnapshot = {
        goldEarned: activeDungeon.goldReward,
        bonusGold: 0,
        xpEarned: activeDungeon.xpReward,
        leveledUpHeroIds: [] as string[],
        newlyUnlockedDungeonName: null as string | null,
      };
      setSave((prev) => {
        const result = applyDungeonVictory(prev, activeDungeon, battle);
        rewardSnapshot = {
          goldEarned: result.goldEarned,
          bonusGold: result.bonusGold,
          xpEarned: result.xpEarned,
          leveledUpHeroIds: result.leveledUpHeroIds,
          newlyUnlockedDungeonName: result.newlyUnlockedDungeonName,
        };
        return result.save;
      });
      setSaveExists(true);
      return rewardSnapshot;
    },
    [activeDungeon]
  );

  const handleDungeonDefeat = useCallback((battle: BattleState) => {
    setSave((prev) => applyDungeonDefeat(prev, battle));
    setSaveExists(true);
  }, []);

  if (screen === 'title') {
    return (
      <TitleScreen
        hasSave={saveExists}
        muted={save.settings.muted}
        playerName={save.settings.playerName}
        cheatUnlockEnabled={ENABLE_CHEAT_UNLOCK_ALL}
        onCheatUnlockAll={handleCheatUnlockAll}
        onStartAdventure={handleStartAdventure}
        onNewGame={handleNewGame}
        onToggleMute={handleToggleMute}
        onUpdatePlayerName={handleUpdatePlayerName}
      />
    );
  }

  if (screen === 'battle') {
    return (
      <BattleScreen
        dungeon={activeDungeon}
        save={save}
        muted={save.settings.muted}
        battleSpeed={save.settings.battleSpeed ?? 1}
        onToggleMute={handleToggleMute}
        onToggleBattleSpeed={handleToggleBattleSpeed}
        onDungeonVictory={handleDungeonVictory}
        onDungeonDefeat={handleDungeonDefeat}
        onExitToMap={() => setScreen('map')}
      />
    );
  }

  return (
    <GameNavShell
      currentScreen={screen}
      gold={save.gold}
      muted={save.settings.muted}
      onNavigate={(next) => {
        soundEngine.playClick();
        setScreen(next);
      }}
      onToggleMute={handleToggleMute}
    >
      {screen === 'map' && (
        <WorldMapScreen
          save={save}
          onEnterDungeon={handleEnterDungeon}
          onOpenParty={() => setScreen('inventory')}
          onChangeChallengeTier={handleChangeChallengeTier}
        />
      )}
      {screen === 'tavern' && (
        <TavernScreen
          save={save}
          onRecruitHero={handleRecruitHero}
          onTogglePartyMember={handleToggleParty}
        />
      )}
      {screen === 'shop' && (
        <ShopScreen
          save={save}
          onBuyItem={handleBuyItem}
          onGoToInventory={() => setScreen('inventory')}
        />
      )}
      {screen === 'inventory' && (
        <InventoryScreen
          save={save}
          onAssignPartySlot={handleAssignPartySlot}
          onEquipItem={handleEquipItem}
          onUnequipSlot={handleUnequipSlot}
          onGoToShop={() => setScreen('shop')}
        />
      )}
      {screen === 'journal' && (
        <JournalScreen save={save} onGoToMap={() => setScreen('map')} />
      )}
    </GameNavShell>
  );
}
