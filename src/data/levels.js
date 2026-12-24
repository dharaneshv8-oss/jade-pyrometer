/**
 * Levels Data - 5 complete, handcrafted stages for G1694: Jade Pyrometer.
 * Coordinates use 32x32 tile units (tx, ty) for clean, verified platforming geometry.
 */
window.G1694 = window.G1694 || {};

window.G1694.LEVELS = [
  // =========================================================================
  // LEVEL 1: JADE FOREST - Learn movement, double jump, crystals, and enemies
  // =========================================================================
  {
    id: 1,
    name: "1. Jade Forest",
    shortTitle: "Jade Forest",
    subtitle: "Learn movement, double jumping, and gather ancient jade crystals.",
    biome: "forest",
    music: "forest",
    widthTiles: 106,
    heightTiles: 20,
    spawn: { tx: 3, ty: 15 },
    platforms: [
      // Starting meadow
      { tx: 0, ty: 17, w: 22, h: 3 },
      { tx: 9, ty: 14, w: 4, h: 1 },
      { tx: 15, ty: 12, w: 4, h: 1 },
      // First small gap (3 tiles wide)
      { tx: 25, ty: 17, w: 18, h: 3 },
      { tx: 29, ty: 14, w: 5, h: 1 },
      // Secret high canopy path above the grove (requires double jump from ty:14 -> ty:10 -> ty:7)
      { tx: 34, ty: 10, w: 4, h: 1 },
      { tx: 40, ty: 7, w: 6, h: 1 },
      // Mid-level terrace & slime valley
      { tx: 46, ty: 16, w: 16, h: 4 },
      { tx: 52, ty: 13, w: 4, h: 1 },
      // Stepping stones over forest chasm
      { tx: 65, ty: 15, w: 4, h: 1 },
      { tx: 72, ty: 13, w: 5, h: 1 },
      { tx: 80, ty: 15, w: 5, h: 1 },
      // Final shrine plateau
      { tx: 88, ty: 17, w: 18, h: 3 },
      { tx: 92, ty: 14, w: 4, h: 1 }
    ],
    movingPlatforms: [],
    fallingPlatforms: [],
    spikes: [
      { tx: 36, ty: 17, count: 2 },
      { tx: 56, ty: 16, count: 2 }
    ],
    crystals: [
      { tx: 6, ty: 16 }, { tx: 7, ty: 16 },
      { tx: 10, ty: 13 }, { tx: 11, ty: 13 },
      { tx: 16, ty: 11 }, { tx: 17, ty: 11 },
      { tx: 23, ty: 14 }, { tx: 24, ty: 14 }, // Over first gap
      { tx: 30, ty: 13 }, { tx: 32, ty: 13 },
      { tx: 35, ty: 9 }, { tx: 41, ty: 6 }, { tx: 42, ty: 6 }, // Canopy bonus
      { tx: 53, ty: 12 }, { tx: 54, ty: 12 },
      { tx: 66, ty: 14 }, { tx: 74, ty: 12 },
      { tx: 93, ty: 13 }
    ],
    relic: { tx: 44, ty: 6 },
    hearts: [{ tx: 75, ty: 12 }],
    keys: [],
    doors: [],
    switches: [],
    checkpoints: [{ tx: 48, ty: 16 }],
    tablets: [
      {
        tx: 5,
        ty: 17,
        title: "Scroll of the Jade Explorer",
        text: "Use A/D or Arrow keys to move. Press SPACE twice in mid-air to perform a Jade Double Jump!"
      },
      {
        tx: 47,
        ty: 16,
        title: "Sanctuary Lantern",
        text: "Touch Jade Lanterns to bind your spirit checkpoint. Stomp forest slimes from above to dispel them."
      }
    ],
    enemies: [
      { type: "slime", tx: 28, ty: 16, minTx: 26, maxTx: 34 },
      { type: "slime", tx: 51, ty: 15, minTx: 49, maxTx: 55 },
      { type: "slime", tx: 93, ty: 16, minTx: 90, maxTx: 98 }
    ],
    orbs: [],
    exit: { tx: 101, ty: 17 }
  },

  // =========================================================================
  // LEVEL 2: CRYSTAL CAVE - Moving platforms, falling bridges, bats & beetles
  // =========================================================================
  {
    id: 2,
    name: "2. Crystal Cave",
    shortTitle: "Crystal Cave",
    subtitle: "Cross subterranean chasms on drifting stones and unstable crystal bridges.",
    biome: "cave",
    music: "cave",
    widthTiles: 120,
    heightTiles: 22,
    spawn: { tx: 3, ty: 16 },
    platforms: [
      // Cavern entrance
      { tx: 0, ty: 18, w: 18, h: 4 },
      { tx: 10, ty: 15, w: 5, h: 1 },
      // Cavern ceiling overhang for atmosphere
      { tx: 0, ty: 0, w: 120, h: 2 },
      // Mid cave islands
      { tx: 26, ty: 16, w: 12, h: 6 },
      { tx: 44, ty: 14, w: 6, h: 1 },
      // Lower secret alcove under falling bridge
      { tx: 53, ty: 19, w: 8, h: 3 },
      { tx: 60, ty: 17, w: 2, h: 1 },
      // Central cavern checkpoint plateau
      { tx: 64, ty: 16, w: 16, h: 6 },
      { tx: 69, ty: 12, w: 5, h: 1 },
      // Deep crystal gorge platforms
      { tx: 89, ty: 15, w: 7, h: 7 },
      // Final cavern exit ledge
      { tx: 103, ty: 17, w: 17, h: 5 },
      { tx: 107, ty: 14, w: 4, h: 1 }
    ],
    movingPlatforms: [
      // Bridges gap from tx:18 to tx:26
      { tx: 19, ty: 17, rangeTx: 4, rangeTy: 0, speed: 1.4, phase: 0 },
      // Vertical lift near central cavern
      { tx: 81, ty: 16, rangeTx: 0, rangeTy: -4, speed: 1.5, phase: 1.1 }
    ],
    fallingPlatforms: [
      // Unstable crystal bridge from tx:39 to tx:43
      { tx: 39, ty: 15, count: 4 },
      // Bridge from tx:52 to tx:61 over secret alcove
      { tx: 52, ty: 14, count: 3 },
      { tx: 57, ty: 14, count: 4 },
      // Final gorge crossing
      { tx: 97, ty: 16, count: 4 }
    ],
    spikes: [
      { tx: 30, ty: 16, count: 2 },
      { tx: 75, ty: 16, count: 2 }
    ],
    crystals: [
      { tx: 7, ty: 17 }, { tx: 8, ty: 17 },
      { tx: 11, ty: 14 }, { tx: 13, ty: 14 },
      { tx: 21, ty: 15 }, { tx: 23, ty: 15 },
      { tx: 28, ty: 15 }, { tx: 34, ty: 15 },
      { tx: 40, ty: 14 }, { tx: 42, ty: 14 },
      { tx: 46, ty: 13 }, { tx: 47, ty: 13 },
      // Secret alcove crystals
      { tx: 55, ty: 18 }, { tx: 56, ty: 18 }, { tx: 57, ty: 18 },
      { tx: 70, ty: 11 }, { tx: 72, ty: 11 },
      { tx: 82, ty: 12 }, { tx: 82, ty: 14 },
      { tx: 98, ty: 15 }, { tx: 100, ty: 15 },
      { tx: 108, ty: 13 }
    ],
    relic: { tx: 59, ty: 18 },
    hearts: [{ tx: 71, ty: 11 }],
    keys: [],
    doors: [],
    switches: [],
    checkpoints: [
      { tx: 27, ty: 16 },
      { tx: 66, ty: 16 }
    ],
    tablets: [
      {
        tx: 5,
        ty: 18,
        title: "Subterranean Warning",
        text: "Cracked cyan bridges shatter shortly after you step on them. Keep moving and watch below for hidden ledges!"
      }
    ],
    enemies: [
      { type: "beetle", tx: 33, ty: 15, minTx: 32, maxTx: 37 },
      { type: "bat", tx: 46, ty: 10, minTx: 42, maxTx: 52 },
      { type: "beetle", tx: 70, ty: 15, minTx: 67, maxTx: 74 },
      { type: "bat", tx: 92, ty: 11, minTx: 88, maxTx: 97 }
    ],
    orbs: [],
    exit: { tx: 115, ty: 17 }
  },

  // =========================================================================
  // LEVEL 3: ANCIENT RUINS - Keys, Rune Switch puzzle, Locked Doors, Sentinels
  // =========================================================================
  {
    id: 3,
    name: "3. Ancient Ruins",
    shortTitle: "Ancient Ruins",
    subtitle: "Unlock sealed temple doors using the Jade Key and ancient Rune Pillars.",
    biome: "ruins",
    music: "ruins",
    widthTiles: 132,
    heightTiles: 22,
    spawn: { tx: 3, ty: 16 },
    platforms: [
      // Courtyard start
      { tx: 0, ty: 18, w: 26, h: 4 },
      { tx: 10, ty: 15, w: 4, h: 1 },
      { tx: 16, ty: 12, w: 5, h: 1 },
      // Key pedestal high ruin
      { tx: 22, ty: 9, w: 6, h: 1 },
      // Door 1 chamber (ceiling wall prevents jumping over door at tx:36)
      { tx: 29, ty: 18, w: 18, h: 4 },
      { tx: 35, ty: 8, w: 3, h: 8 }, // Stone arch above Door 1 (bottom at ty:16 -> door fills ty:16..18)
      // Ruin bridge & Sentinel hall
      { tx: 50, ty: 17, w: 22, h: 5 },
      { tx: 56, ty: 13, w: 5, h: 1 },
      // Twin Rune Pillar puzzle wing
      { tx: 75, ty: 16, w: 26, h: 6 },
      { tx: 78, ty: 12, w: 5, h: 1 }, // Rune Switch A ledge
      { tx: 88, ty: 10, w: 5, h: 1 }, // Secret upper vault
      { tx: 94, ty: 13, w: 4, h: 1 }, // Rune Switch B ledge
      // Vault Door 2 wall (ceiling above door at tx:106)
      { tx: 103, ty: 17, w: 29, h: 5 },
      { tx: 105, ty: 7, w: 3, h: 8 },
      { tx: 112, ty: 14, w: 5, h: 1 }
    ],
    movingPlatforms: [
      { tx: 46, ty: 17, rangeTx: 2, rangeTy: -1, speed: 1.2, phase: 0 }
    ],
    fallingPlatforms: [
      { tx: 26, ty: 18, count: 3 },
      { tx: 72, ty: 16, count: 3 }
    ],
    spikes: [
      { tx: 62, ty: 17, count: 2 },
      { tx: 84, ty: 16, count: 2 }
    ],
    crystals: [
      { tx: 7, ty: 17 }, { tx: 8, ty: 17 },
      { tx: 11, ty: 14 }, { tx: 12, ty: 14 },
      { tx: 17, ty: 11 }, { tx: 19, ty: 11 },
      { tx: 23, ty: 8 }, { tx: 24, ty: 8 },
      { tx: 32, ty: 17 }, { tx: 33, ty: 17 },
      { tx: 40, ty: 17 }, { tx: 42, ty: 17 },
      { tx: 57, ty: 12 }, { tx: 59, ty: 12 },
      { tx: 79, ty: 11 }, { tx: 80, ty: 11 },
      { tx: 89, ty: 9 }, { tx: 90, ty: 9 }, { tx: 91, ty: 9 },
      { tx: 95, ty: 12 },
      { tx: 113, ty: 13 }, { tx: 115, ty: 13 },
      { tx: 120, ty: 16 }, { tx: 122, ty: 16 }
    ],
    relic: { tx: 92, ty: 9 },
    hearts: [{ tx: 41, ty: 17 }],
    keys: [
      { id: "ruin_key_1", tx: 26, ty: 8 }
    ],
    doors: [
      { id: "gate_1", tx: 36, ty: 18, requiresKey: true, requiresSwitches: [] },
      { id: "gate_2", tx: 106, ty: 17, requiresKey: false, requiresSwitches: ["rune_a", "rune_b"] }
    ],
    switches: [
      { id: "rune_a", tx: 80, ty: 12, targetDoor: "gate_2" },
      { id: "rune_b", tx: 96, ty: 13, targetDoor: "gate_2" }
    ],
    checkpoints: [
      { tx: 51, ty: 17 },
      { tx: 109, ty: 17 }
    ],
    tablets: [
      {
        tx: 5,
        ty: 18,
        title: "Inscribed Archway",
        text: "Ancient doors seal the Ruins. Climb the upper pillars to claim the Jade Key, then press [E] at the door."
      },
      {
        tx: 76,
        ty: 16,
        title: "Twin Rune Seal",
        text: "Activate BOTH Rune Pillars ([E]) perched on the ruin ledges to unseal the Sanctuary Gate ahead."
      }
    ],
    enemies: [
      { type: "sentinel", tx: 32, ty: 17, minTx: 30, maxTx: 34 },
      { type: "sentinel", tx: 55, ty: 16, minTx: 52, maxTx: 60 },
      { type: "bat", tx: 66, ty: 12, minTx: 61, maxTx: 71 },
      { type: "sentinel", tx: 90, ty: 15, minTx: 87, maxTx: 99 },
      { type: "sentinel", tx: 117, ty: 16, minTx: 112, maxTx: 123 }
    ],
    orbs: [],
    exit: { tx: 127, ty: 17 }
  },

  // =========================================================================
  // LEVEL 4: GUARDIAN TEMPLE - Temple Guardians, Energy Orbs, Keys & Switches
  // =========================================================================
  {
    id: 4,
    name: "4. Guardian Temple",
    shortTitle: "Guardian Temple",
    subtitle: "Outmaneuver armored Temple Guardians and arcane energy orbs.",
    biome: "temple",
    music: "temple",
    widthTiles: 142,
    heightTiles: 24,
    spawn: { tx: 3, ty: 18 },
    platforms: [
      // Grand foyer
      { tx: 0, ty: 20, w: 20, h: 4 },
      { tx: 11, ty: 16, w: 4, h: 1 },
      // Orb gauntlet
      { tx: 23, ty: 19, w: 12, h: 5 },
      { tx: 38, ty: 17, w: 10, h: 7 },
      // Upper Guardian Balcony with Key
      { tx: 36, ty: 13, w: 9, h: 1 },
      // Checkpoint & Locked Sanctum Gate 1
      { tx: 51, ty: 18, w: 20, h: 6 },
      { tx: 60, ty: 8, w: 3, h: 8 }, // Wall above door at tx:61
      // Hidden heart alcove
      { tx: 64, ty: 14, w: 4, h: 1 },
      // Moving chasm & crumbling bridge
      { tx: 82, ty: 17, w: 14, h: 7 },
      { tx: 86, ty: 13, w: 5, h: 1 }, // Switch ledge
      // Upper Guardian Hall & Relic Vault
      { tx: 103, ty: 16, w: 16, h: 8 },
      { tx: 106, ty: 12, w: 5, h: 1 }, // Relic platform
      // Final Sealed Sanctum
      { tx: 122, ty: 18, w: 20, h: 6 },
      { tx: 124, ty: 8, w: 3, h: 8 } // Wall above door at tx:125
    ],
    movingPlatforms: [
      { tx: 72, ty: 18, rangeTx: 6, rangeTy: -1, speed: 1.5, phase: 0 },
      { tx: 96, ty: 17, rangeTx: 4, rangeTy: -1, speed: 1.6, phase: 1.5 }
    ],
    fallingPlatforms: [
      { tx: 20, ty: 19, count: 3 },
      { tx: 35, ty: 18, count: 3 },
      { tx: 119, ty: 17, count: 3 }
    ],
    spikes: [
      { tx: 28, ty: 19, count: 2 },
      { tx: 55, ty: 18, count: 2 },
      { tx: 90, ty: 17, count: 2 }
    ],
    crystals: [
      { tx: 7, ty: 19 }, { tx: 8, ty: 19 },
      { tx: 12, ty: 15 }, { tx: 13, ty: 15 },
      { tx: 25, ty: 18 }, { tx: 32, ty: 18 },
      { tx: 38, ty: 12 }, { tx: 40, ty: 12 },
      { tx: 53, ty: 17 }, { tx: 58, ty: 17 },
      { tx: 65, ty: 13 }, { tx: 66, ty: 13 },
      { tx: 75, ty: 15 }, { tx: 78, ty: 15 },
      { tx: 87, ty: 12 }, { tx: 89, ty: 12 },
      { tx: 98, ty: 14 }, { tx: 100, ty: 14 },
      { tx: 107, ty: 11 }, { tx: 108, ty: 11 }, { tx: 109, ty: 11 },
      { tx: 113, ty: 15 }, { tx: 115, ty: 15 },
      { tx: 129, ty: 17 }, { tx: 131, ty: 17 }, { tx: 133, ty: 17 }
    ],
    relic: { tx: 110, ty: 11 },
    hearts: [
      { tx: 67, ty: 13 },
      { tx: 104, ty: 15 }
    ],
    keys: [
      { id: "temple_key", tx: 43, ty: 12 }
    ],
    doors: [
      { id: "temple_door_1", tx: 61, ty: 18, requiresKey: true, requiresSwitches: [] },
      { id: "temple_door_2", tx: 125, ty: 18, requiresKey: false, requiresSwitches: ["temple_rune_1"] }
    ],
    switches: [
      { id: "temple_rune_1", tx: 88, ty: 13, targetDoor: "temple_door_2" }
    ],
    checkpoints: [
      { tx: 52, ty: 18 },
      { tx: 105, ty: 16 }
    ],
    tablets: [
      {
        tx: 5,
        ty: 20,
        title: "Hall of Guardians",
        text: "Temple Guardians channel jade bolts from afar. Leap over their shots and strike from above!"
      }
    ],
    enemies: [
      { type: "guardian", tx: 42, ty: 16, minTx: 39, maxTx: 47 },
      { type: "sentinel", tx: 40, ty: 11, minTx: 37, maxTx: 43 },
      { type: "guardian", tx: 66, ty: 17, minTx: 64, maxTx: 70 },
      { type: "bat", tx: 78, ty: 12, minTx: 73, maxTx: 82 },
      { type: "guardian", tx: 112, ty: 15, minTx: 107, maxTx: 117 },
      { type: "sentinel", tx: 131, ty: 17, minTx: 128, maxTx: 135 }
    ],
    orbs: [
      { tx: 29, ty: 16, rangeTx: 0, rangeTy: -4, speed: 2.2, phase: 0 },
      { tx: 85, ty: 15, rangeTx: 7, rangeTy: 0, speed: 2.0, phase: 0.7 },
      { tx: 114, ty: 13, rangeTx: 0, rangeTy: -3, speed: 2.3, phase: 1.4 }
    ],
    exit: { tx: 137, ty: 18 }
  },

  // =========================================================================
  // LEVEL 5: JADE CORE - Ascend the floating sanctum & activate the Jade Pyrometer
  // =========================================================================
  {
    id: 5,
    name: "5. Jade Core",
    shortTitle: "Jade Core",
    subtitle: "Brave the arcane core and awaken the legendary Jade Pyrometer!",
    biome: "core",
    music: "core",
    widthTiles: 150,
    heightTiles: 24,
    spawn: { tx: 3, ty: 18 },
    platforms: [
      // Core Threshold
      { tx: 0, ty: 20, w: 18, h: 4 },
      { tx: 11, ty: 17, w: 4, h: 1 },
      // Suspended Islands 1
      { tx: 22, ty: 18, w: 8, h: 2 },
      { tx: 34, ty: 15, w: 10, h: 2 },
      // Conduit Switch Alpha Ledge
      { tx: 37, ty: 11, w: 6, h: 1 },
      // Checkpoint 1 Sanctuary
      { tx: 52, ty: 17, w: 16, h: 7 },
      { tx: 57, ty: 13, w: 5, h: 1 },
      // Arcane Chasm Run
      { tx: 76, ty: 16, w: 10, h: 2 },
      // Conduit Switch Beta & Secret Relic Vault
      { tx: 90, ty: 14, w: 14, h: 2 },
      { tx: 94, ty: 10, w: 6, h: 1 }, // Relic perched high
      // Checkpoint 2 & Final Seal Gate
      { tx: 109, ty: 17, w: 14, h: 7 },
      { tx: 119, ty: 7, w: 3, h: 8 }, // Wall above Final Seal Gate at tx:120
      // THE JADE PYROMETER SANCTUM
      { tx: 124, ty: 17, w: 26, h: 7 },
      { tx: 134, ty: 14, w: 8, h: 3 } // Raised dais for the Jade Pyrometer
    ],
    movingPlatforms: [
      { tx: 44, ty: 15, rangeTx: 5, rangeTy: 1, speed: 1.6, phase: 0 },
      { tx: 68, ty: 17, rangeTx: 5, rangeTy: -1, speed: 1.7, phase: 0.9 },
      { tx: 104, ty: 15, rangeTx: 3, rangeTy: 1, speed: 1.5, phase: 2.0 }
    ],
    fallingPlatforms: [
      { tx: 18, ty: 19, count: 3 },
      { tx: 30, ty: 17, count: 3 },
      { tx: 86, ty: 15, count: 3 }
    ],
    spikes: [
      { tx: 25, ty: 18, count: 2 },
      { tx: 59, ty: 17, count: 2 },
      { tx: 95, ty: 14, count: 2 }
    ],
    crystals: [
      { tx: 7, ty: 19 }, { tx: 9, ty: 19 },
      { tx: 12, ty: 16 }, { tx: 13, ty: 16 },
      { tx: 23, ty: 17 }, { tx: 28, ty: 17 },
      { tx: 35, ty: 14 }, { tx: 42, ty: 14 },
      { tx: 38, ty: 10 }, { tx: 39, ty: 10 },
      { tx: 47, ty: 13 }, { tx: 49, ty: 13 },
      { tx: 58, ty: 12 }, { tx: 60, ty: 12 },
      { tx: 71, ty: 14 }, { tx: 73, ty: 14 },
      { tx: 78, ty: 15 }, { tx: 82, ty: 15 },
      { tx: 91, ty: 13 }, { tx: 101, ty: 13 },
      { tx: 95, ty: 9 }, { tx: 96, ty: 9 }, { tx: 97, ty: 9 },
      { tx: 113, ty: 16 }, { tx: 115, ty: 16 },
      { tx: 127, ty: 16 }, { tx: 129, ty: 16 }, { tx: 131, ty: 16 }
    ],
    relic: { tx: 99, ty: 9 },
    hearts: [
      { tx: 59, ty: 12 },
      { tx: 112, ty: 16 }
    ],
    keys: [],
    doors: [
      { id: "core_seal", tx: 120, ty: 17, requiresKey: false, requiresSwitches: ["core_conduit_1", "core_conduit_2"] }
    ],
    switches: [
      { id: "core_conduit_1", tx: 40, ty: 11, targetDoor: "core_seal" },
      { id: "core_conduit_2", tx: 100, ty: 14, targetDoor: "core_seal" }
    ],
    checkpoints: [
      { tx: 53, ty: 17 },
      { tx: 110, ty: 17 }
    ],
    tablets: [
      {
        tx: 5,
        ty: 20,
        title: "Heart of G1694",
        text: "Activate BOTH Arcane Conduits ([E]) along the floating islands to unseal the Jade Pyrometer chamber!"
      },
      {
        tx: 126,
        ty: 17,
        title: "The Jade Pyrometer",
        text: "Behold the ancient source of eternal emerald energy! Step onto the dais and press [E] to awaken it."
      }
    ],
    enemies: [
      { type: "sentinel", tx: 37, ty: 14, minTx: 35, maxTx: 43 },
      { type: "guardian", tx: 55, ty: 16, minTx: 53, maxTx: 58 },
      { type: "bat", tx: 72, ty: 11, minTx: 67, maxTx: 77 },
      { type: "guardian", tx: 80, ty: 15, minTx: 77, maxTx: 85 },
      { type: "sentinel", tx: 93, ty: 13, minTx: 91, maxTx: 94 },
      { type: "guardian", tx: 115, ty: 16, minTx: 112, maxTx: 118 }
    ],
    orbs: [
      { tx: 27, ty: 16, rangeTx: 0, rangeTy: -4, speed: 2.3, phase: 0 },
      { tx: 63, ty: 14, rangeTx: 4, rangeTy: 0, speed: 2.2, phase: 0.8 },
      { tx: 81, ty: 13, rangeTx: 0, rangeTy: -3, speed: 2.5, phase: 1.5 },
      { tx: 98, ty: 11, rangeTx: 0, rangeTy: -3, speed: 2.1, phase: 0.4 }
    ],
    pyrometer: { tx: 138, ty: 14 }
  }
];

window.G1694.LevelUtils = {
  getLevelCount() {
    return window.G1694.LEVELS.length;
  },
  getLevelById(levelId) {
    const id = Number(levelId);
    return window.G1694.LEVELS.find((lvl) => lvl.id === id) || window.G1694.LEVELS[0];
  },
  getCrystalTargets() {
    return window.G1694.LEVELS.map((lvl) => lvl.crystals.length);
  },
  getTotalCrystalCount() {
    return window.G1694.LEVELS.reduce((sum, lvl) => sum + lvl.crystals.length, 0);
  }
};
