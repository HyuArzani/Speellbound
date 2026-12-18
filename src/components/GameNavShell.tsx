import React from 'react';
import { Volume2, VolumeX, Map, Beer, ShoppingBag, Shield, BookOpen, Home } from 'lucide-react';
import { AppScreen } from '../game/types';
import { ItemIllustration } from './art/ItemIllustration';

interface GameNavShellProps {
  currentScreen: AppScreen;
  gold: number;
  muted: boolean;
  onNavigate: (screen: AppScreen) => void;
  onToggleMute: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
  { id: 'map', label: 'World Map', icon: <Map className="w-4 h-4" /> },
  { id: 'tavern', label: 'The Tavern', icon: <Beer className="w-4 h-4" /> },
  { id: 'shop', label: 'Shop', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'inventory', label: 'Party & Gear', icon: <Shield className="w-4 h-4" /> },
  { id: 'journal', label: 'Word Journal', icon: <BookOpen className="w-4 h-4" /> },
];

export const GameNavShell: React.FC<GameNavShellProps> = ({
  currentScreen,
  gold,
  muted,
  onNavigate,
  onToggleMute,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#0e1118] text-[#f5efe2] flex flex-col">
      <header className="border-b rpg-hud-bar px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => onNavigate('title')}
            className="flex items-center gap-2.5 text-left group cursor-pointer whitespace-nowrap shrink-0"
            title="Return to Main Menu"
          >
            <ItemIllustration iconId="crest" className="w-9 h-9" />
            <span className="font-display text-lg font-bold text-[#fdf7e7] group-hover:text-amber-300 transition-colors">
              Spellbound Dungeon
            </span>
          </button>

          {/* Zone 2: Town & Map Navigation */}
          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-0.5" aria-label="Town Navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'rpg-btn-gold font-bold'
                      : 'text-slate-200 hover:bg-[#23293a] hover:text-amber-200'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Gold & Sound */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg rpg-inset-well"
              aria-label={`Gold: ${gold}`}
            >
              <ItemIllustration iconId="gold" className="w-5 h-5" />
              <span className="font-mono-num font-bold text-amber-300 text-sm">{gold}</span>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="p-2 rounded-lg rpg-btn-iron cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('title')}
              aria-label="Main Menu"
              className="p-2 rounded-lg rpg-btn-iron cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
};
