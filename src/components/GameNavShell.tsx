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

const NAV_ITEMS: { id: AppScreen; label: string; mobileLabel: string; icon: React.ReactNode; mobileIcon: React.ReactNode }[] = [
  {
    id: 'map',
    label: 'World Map',
    mobileLabel: 'World Map',
    icon: <Map className="w-4 h-4" />,
    mobileIcon: <Map className="w-5 h-5" />,
  },
  {
    id: 'tavern',
    label: 'The Tavern',
    mobileLabel: 'Tavern',
    icon: <Beer className="w-4 h-4" />,
    mobileIcon: <Beer className="w-5 h-5" />,
  },
  {
    id: 'shop',
    label: 'Shop',
    mobileLabel: 'Shop',
    icon: <ShoppingBag className="w-4 h-4" />,
    mobileIcon: <ShoppingBag className="w-5 h-5" />,
  },
  {
    id: 'inventory',
    label: 'Party & Gear',
    mobileLabel: 'Party',
    icon: <Shield className="w-4 h-4" />,
    mobileIcon: <Shield className="w-5 h-5" />,
  },
  {
    id: 'journal',
    label: 'Word Journal',
    mobileLabel: 'Journal',
    icon: <BookOpen className="w-4 h-4" />,
    mobileIcon: <BookOpen className="w-5 h-5" />,
  },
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
      <header className="border-b rpg-hud-bar px-3 sm:px-8 py-2.5 sm:py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => onNavigate('title')}
            className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer whitespace-nowrap shrink-0 min-w-0"
            title="Return to Main Menu"
          >
            <ItemIllustration iconId="crest" className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <span className="font-display text-base sm:text-lg font-bold text-[#fdf7e7] group-hover:text-amber-300 transition-colors truncate">
              Spellbound Dungeon
            </span>
          </button>

          {/* Zone 2: Desktop Town & Map Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 py-0.5" aria-label="Town Navigation">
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
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg rpg-inset-well"
              aria-label={`Gold: ${gold}`}
            >
              <ItemIllustration iconId="gold" className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-mono-num font-bold text-amber-300 text-xs sm:text-sm">{gold}</span>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="p-2 rounded-lg rpg-btn-iron cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('title')}
              aria-label="Main Menu"
              className="p-2 rounded-lg rpg-btn-iron cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-8 pt-4 pb-24 sm:py-8 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 rpg-hud-bar border-t border-[#5a4a33]/85 shadow-[0_-6px_20px_rgba(0,0,0,0.65)] pb-[env(safe-area-inset-bottom)]"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {NAV_ITEMS.map((item) => {
            const active = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-lg mx-0.5 px-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-amber-300 bg-[#2a2216]/85 border border-amber-400/40'
                    : 'text-slate-300 hover:text-amber-200'
                }`}
              >
                {item.mobileIcon}
                <span className="text-[10px] font-semibold leading-tight tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
