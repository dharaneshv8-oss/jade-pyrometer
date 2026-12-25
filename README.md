# G1694: Jade Pyrometer

An original 2D indie adventure platformer built with **HTML5, CSS3, JavaScript, and Phaser 3**. Explore an ancient jade kingdom across 5 handcrafted stages, collect glowing jade crystals and secret relics, solve key and rune-pillar puzzles, outmaneuver mystical guardians, and awaken the **Jade Pyrometer**.

---

## Features

- **Animated Main Menu**: Live parallax jade forest backdrop, floating crystals, particle fireflies, Play, Continue, Level Selection, How to Play, Sound On/Off, and Settings.
- **Responsive Platforming**: Smooth movement, coyote time, jump buffering, variable jump height, double jump, particle bursts, and forgiving hitboxes.
- **5 Playable Stages**:
  1. **Jade Forest** — Master movement, double jumping, checkpoints, and forest slimes.
  2. **Crystal Cave** — Traverse moving rune platforms, crumbling crystal bridges, crystal beetles, and cave bats.
  3. **Ancient Ruins** — Hunt for Jade Keys, activate twin Rune Pillars, unlock temple gates, and battle Ruin Sentinels.
  4. **Guardian Temple** — Dodge oscillating energy orbs and Temple Guardian projectiles while unlocking sealed sanctums.
  5. **Jade Core** — Brave floating islands above the abyss, power the final arcane conduits, and activate the **Jade Pyrometer**.
- **Complete Audio & Visuals**: Procedural pixel-art sprites, tiles, parallax layers, Web Audio API fantasy music per biome, and crisp SFX with volume/mute controls.
- **Persistent Progress**: Unlocks, best scores, crystal counts, secret relics, and settings automatically save to `localStorage`.
- **Desktop & Mobile Ready**: Full keyboard controls plus responsive on-screen touch controls.

---

## How to Run

### Option 1: Open Directly in a Browser
Because Phaser 3 (`lib/phaser.min.js`) and all sprites/audio are bundled locally with zero external dependencies, you can simply double-click `index.html` to play in Chrome, Edge, or Firefox.

### Option 2: Run via Local HTTP Server (Recommended)
- **Windows PowerShell** (no extra runtime needed):
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\start-server.ps1
  ```
  Then open `http://localhost:8194` in your browser.
- **VS Code**: Right-click `index.html` → **Open with Live Server**.
- **Node / Python** (if installed):
  ```bash
  npx serve .
  # or
  python -m http.server 8080
  ```

## Run the Level Data Checks

Open `tests/level-data.test.html` directly in a browser to check stage IDs, map bounds, platform dimensions, moving-object ranges, puzzle references, and stage completion targets. The checks use the game's level data and require no package installation.

## Run the Gameplay Smoke Checks

Start the local HTTP server, then open `http://localhost:8194/tests/game-smoke.test.html`. The browser-based smoke checks boot the Phaser game, initialize all five stages, verify their collectibles and goals, and exercise pause/resume. No package installation is required.

Additional browser unit test suites:
- `tests/score-system.test.html` — Crystal combo multipliers, window expiration, and stage timer formatting.
- `tests/event-bus.test.html` — `EventBus` publish/subscribe, `once`, unsubscribe, and error isolation.

---

## Controls

| Action | Keyboard | Mobile / Touch |
|---|---|---|
| Move Left / Right | `A` / `D` or `←` / `→` | On-screen `◀` / `▶` |
| Jump & Double Jump | `SPACE`, `W`, or `↑` | On-screen `▲` |
| Interact (Switches, Doors, Tablets, Pyrometer) | `E` | On-screen `E` |
| Pause / Resume | `ESC` or `P` | Top-right `⏸` button |
| Quick Mute / Unmute | `M` | Top-right `🔊` button |
| Quick Restart Stage | `R` | Pause menu `Restart` |

---

## Deployment

This project is a static site with zero build step and includes `vercel.json` with cache headers for `lib/phaser.min.js`. Connect the repository directly to **Vercel** (or any static host) with no build command and `.` as the output directory.

---

## Project Structure

```text
jade pyrometer/
├── index.html                      # Entry HTML, HUD, and UI screens
├── start-server.ps1                # Zero-dependency Windows HTTP server
├── README.md                       # Documentation
├── css/
│   └── style.css                   # Jade theme styling & responsive touch layout
├── lib/
│   └── phaser.min.js               # Local Phaser 3.80.1 engine
└── src/
    ├── main.js                     # Phaser.Game bootstrap
    ├── config/
    │   └── gameConfig.js           # Physics, scoring, and palette constants
    ├── data/
    │   └── levels.js               # Tile-based definitions for all 5 stages
    ├── entities/
    │   ├── Player.js               # Adventurer movement, double jump, health/lives
    │   ├── Enemy.js                # Slimes, beetles, bats, sentinels, guardians
    │   └── InteractiveObjects.js   # Moving & falling platform helpers
    ├── scenes/
    │   ├── BootScene.js            # Texture/animation generation & UI init
    │   ├── MenuScene.js            # Animated Main Menu backdrop
    │   └── GameScene.js            # Core platformer gameplay loop
    ├── systems/
    │   ├── AudioSystem.js          # Web Audio API music & SFX synthesizer
    │   ├── EventBus.js             # Scene-to-UI event channel
    │   ├── LevelBuilder.js         # Terrain, hazards, pickups, and stage props
    │   ├── SaveManager.js          # localStorage save & settings manager
    │   └── TextureGenerator.js     # Procedural pixel-art sprite & tile generator
    └── ui/
        ├── HUD.js                  # In-game HUD & toast lore banner
        ├── MenuController.js       # Menus, modals, level select, end screens
        └── TouchControls.js        # Mobile touch button handler
```

The browser checks live in `tests/level-data.test.html` and `tests/game-smoke.test.html`.

---

## How to Modify or Add Levels

1. Open `src/data/levels.js`.
2. Each level uses `32x32` tile coordinates (`tx`, `ty`) for platforms, moving platforms, falling bridges, spikes, crystals, enemies, keys, switches, doors, checkpoints, and tablets.
3. Add or edit entries in `window.G1694.LEVELS`.
4. To tweak physics (speed, gravity, jump height) or scoring, edit `src/config/gameConfig.js`.
5. To customize pixel art or add new enemy types, update `src/systems/TextureGenerator.js` and `src/entities/Enemy.js`.
