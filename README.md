# Spellbound Dungeon

A mobile-first 2D fantasy spelling RPG built with React, TypeScript, Vite, and Tailwind CSS. Lead a party of heroes across **50 continents** and **600 realms**, recruit **50 adventurers** in the Tavern, equip **112 relics**, and defeat **1,800 monster variants** by spotting and removing the one extra letter in each word before enemy attack timers strike.

---

## Previews

### World Atlas & Continent Selector
Quick-launch selected realms at the top, switch continents with the centered `< dropdown >` selector, and manage your active party below the map.

![World Atlas Preview](./docs/previews/world-map.png)

### Battle Arena (Desktop & Mobile-First)
Unobstructed top battle stage with monster HP and attack timer placed directly above the spelling tiles for fast one-handed mobile play.

| Desktop Battle | Mobile Battle |
| :---: | :---: |
| ![Desktop Battle Preview](./docs/previews/battle-arena.png) | ![Mobile Battle Preview](./docs/previews/mobile-battle.png) |

### The Lantern Tavern
Browse all 9 tavern halls via the hall selector dropdown, inspect character traits, and spend gold to recruit new heroes.

![The Lantern Tavern Preview](./docs/previews/tavern.png)

---

## Key Features

- **Real-Time Spelling Combat**: Tap the single extra letter in each word (or type/use keyboard shortcuts) to unleash full-party attacks; wrong taps trigger a review pause and monster counterattack.
- **50 Continents & 600 Realms**: Explore 50 continents with 12 realms each (`Normal`, `Heroic`, and `Nightmare` difficulty modes) and Light/Dark story variants.
- **50 Recruitable Heroes**: Unlock adventurers across 9 Tavern halls (`Main Hearth Hall` through `Grand Lexicon Throne`) and customize a 3-hero active party.
- **112 Weapons, Armor & Accessories**: Buy and equip gear across 5 rarity tiers (`Common` to `Legendary`) in the Armory Shop to boost ATK, Max HP, damage reduction, and gold rewards.
- **1,800 Monster Variants & 780 Curated Words**: Progressive vocabulary pool (`Easy`, `Medium`, `Hard`) with randomized extra-letter positions and Word Journal mastery tracking.
- **Mobile-First Layout**: Bottom thumb-bar navigation (`World Map`, `Tavern`, `Shop`, `Party`, `Journal`), compact mobile battle portraits, and persistent `localStorage` save state with synthesized Web Audio sound effects.

---

## Controls

| Action | Mouse / Touch | Keyboard |
| :--- | :--- | :--- |
| Remove extra letter & attack | Tap letter tile | Type letter or `1`–`9` |
| Toggle battle speed (`1x` / `2x`) | Tap speed button | `S` |
| Toggle audio mute | Tap speaker icon | `M` |
| Pause / resume battle | Tap pause button | `P` |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Bundler**: Vite
- **Tests**: Node built-in test runner (`node:test`) via `tsx`
- **Persistence & Audio**: Browser `localStorage` + Web Audio API synth sound engine

---

## Project Structure

```text
src/
├── assets/images/        # Hand-painted backdrops, heroes, monsters, items, and continent maps
├── components/           # BattleScreen, WorldMapScreen, TavernScreen, ShopScreen, Party, Journal
└── game/
    ├── engine.ts         # Combat math, timer ticks, party stats, shop & tavern rules
    ├── words.ts          # 780-word spelling pool, extra-letter randomization & validation
    ├── data.ts           # Base continents, realms, heroes, monsters, and 112-item catalog
    ├── expansions.ts     # Continents 10–50, map visual specs, and expanded rosters
    └── *.test.ts         # Unit tests for game rules and spelling challenge integrity
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Run pure logic & spelling pool unit tests
npx tsx --test src/game/engine.test.ts src/game/words.test.ts

# Build for production
npm run build
```
