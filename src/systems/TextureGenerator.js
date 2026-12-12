/**
 * TextureGenerator - Procedural pixel-art sprite sheet, tile, particle, and parallax generator.
 * Creates crisp pixel-art graphics at boot so the game runs 100% self-contained.
 */
window.G1694 = window.G1694 || {};

window.G1694.TextureGenerator = (function () {
  function drawPixelGrid(ctx, grid, palette, scale, offsetX = 0, offsetY = 0) {
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale);
      }
    }
  }

  function makeCanvasTexture(scene, key, width, height, drawFn) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, width, height);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, width, height);
    tex.refresh();
  }

  function makeSpritesheetFromFrames(scene, key, frameW, frameH, framesFnList) {
    if (scene.textures.exists(key)) return;
    const totalW = frameW * framesFnList.length;
    const canvas = document.createElement("canvas");
    canvas.width = totalW;
    canvas.height = frameH;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    framesFnList.forEach((fn, idx) => {
      fn(ctx, idx * frameW, 0, frameW, frameH);
    });
    scene.textures.addSpriteSheet(key, canvas, {
      frameWidth: frameW,
      frameHeight: frameH
    });
  }

  function generatePlayer(scene) {
    const pal = {
      o: "#071c14", // outline
      h: "#125c42", // dark hood/cloak
      j: "#24b47e", // jade cloak
      l: "#4ffcb4", // bright trim
      s: "#f7cfa0", // skin
      e: "#101820", // eyes
      g: "#ffd166", // gold buckle/clasp
      b: "#5c3b28", // boots/belt
      p: "#2c4d3e"  // pants
    };

    const idle1 = [
      "......oooo......",
      ".....ohjjho.....",
      "....ohjjjjho....",
      "....ohsssseo....",
      "....ohssssso....",
      ".....ohggoo.....",
      "....ohjjjjho....",
      "...ohjjlljjho...",
      "...osjjggjjso...",
      "....ohbbbbho....",
      "....ohppppho....",
      ".....op..po.....",
      ".....op..po.....",
      ".....ob..bo.....",
      "....oob..boo....",
      "................"
    ];

    const idle2 = [
      "................",
      "......oooo......",
      ".....ohjjho.....",
      "....ohjjjjho....",
      "....ohsssseo....",
      "....ohssssso....",
      ".....ohggoo.....",
      "....ohjjjjho....",
      "...ohjjlljjho...",
      "...osjjggjjso...",
      "....ohbbbbho....",
      "....ohppppho....",
      ".....op..po.....",
      ".....ob..bo.....",
      "....oob..boo....",
      "................"
    ];

    const walk1 = [
      "......oooo......",
      ".....ohjjho.....",
      "....ohjjjjho....",
      "....ohsssseo....",
      "....ohssssso....",
      ".....ohggoo.....",
      "....ohjjjjho....",
      "...ohjjlljjho...",
      "..oshjggjjhso...",
      "....ohbbbbho....",
      "....oppppppo....",
      "....op....po....",
      "...ob......bo...",
      "...oo......oo...",
      "................",
      "................"
    ];

    const walk2 = [
      "......oooo......",
      ".....ohjjho.....",
      "....ohjjjjho....",
      "....ohsssseo....",
      "....ohssssso....",
      ".....ohggoo.....",
      "....ohjjjjho....",
      "...ohjjlljjho...",
      "....ojjggjjo....",
      "....ohbbbbho....",
      ".....oppppo.....",
      ".....op..po.....",
      "......oppo......",
      ".....ob..bo.....",
      ".....oo..oo.....",
      "................"
    ];

    const jump = [
      "......oooo......",
      ".....ohjjho.....",
      "....ohjjjjho....",
      "....ohsssseo....",
      "....ohssssso....",
      "..oo.ohggoo.oo..",
      ".oshjjjlljjjhso.",
      "..oohjjggjjhoo..",
      "....ohbbbbho....",
      "...ohpppppppo...",
      "...ob......bo...",
      "...oo......oo...",
      "................",
      "................",
      "................",
      "................"
    ];

    const fall = [
      "..oo..oooo..oo..",
      ".oshjjjjjjjjhso.",
      "..oohjjssseo.o..",
      "....ohssssso....",
      ".....ohggoo.....",
      "....ohjjllho....",
      "....ohjjggjo....",
      "....ohbbbbho....",
      ".....oppppo.....",
      "....op....po....",
      "....ob....bo....",
      "....oo....oo....",
      "................",
      "................",
      "................",
      "................"
    ];

    const grids = [idle1, idle2, walk1, walk2, jump, fall];
    makeSpritesheetFromFrames(
      scene,
      "player",
      32,
      32,
      grids.map((g) => (ctx, ox, oy) => drawPixelGrid(ctx, g, pal, 2, ox, oy))
    );
  }

  function generateTiles(scene) {
    const biomes = [
      { key: "forest", top: "#2cd987", topLight: "#76ffb9", edge: "#168052", body: "#3c2a21", speck: "#573d2f", dark: "#261913" },
      { key: "cave",   top: "#2ec4b6", topLight: "#7bf6eb", edge: "#1a726d", body: "#252b3b", speck: "#384159", dark: "#171b26" },
      { key: "ruins",  top: "#4ad68c", topLight: "#98f7c0", edge: "#207b51", body: "#3b4744", speck: "#566662", dark: "#242d2b" },
      { key: "temple", top: "#ffd166", topLight: "#fff0b3", edge: "#18a871", body: "#144938", speck: "#216e55", dark: "#0a2a20" },
      { key: "core",   top: "#49ffae", topLight: "#d4ffec", edge: "#0ea86d", body: "#161d24", speck: "#223442", dark: "#0b0f14" }
    ];

    biomes.forEach((b) => {
      // Top surface tile
      makeCanvasTexture(scene, `tile_${b.key}_top`, 32, 32, (ctx) => {
        ctx.fillStyle = b.body;
        ctx.fillRect(0, 0, 32, 32);
        // Brick/stone texture
        ctx.fillStyle = b.dark;
        ctx.fillRect(0, 14, 32, 2);
        ctx.fillRect(15, 16, 2, 16);
        ctx.fillStyle = b.speck;
        ctx.fillRect(4, 18, 6, 4);
        ctx.fillRect(20, 22, 7, 4);
        // Top grass/jade cap
        ctx.fillStyle = b.edge;
        ctx.fillRect(0, 0, 32, 10);
        ctx.fillStyle = b.top;
        ctx.fillRect(0, 0, 32, 6);
        ctx.fillStyle = b.topLight;
        ctx.fillRect(2, 1, 10, 2);
        ctx.fillRect(18, 1, 8, 2);
        // Overhanging pixels
        ctx.fillStyle = b.edge;
        ctx.fillRect(4, 10, 4, 3);
        ctx.fillRect(16, 10, 6, 2);
        ctx.fillRect(26, 10, 4, 3);
      });

      // Sub-surface body tile
      makeCanvasTexture(scene, `tile_${b.key}_body`, 32, 32, (ctx) => {
        ctx.fillStyle = b.body;
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = b.dark;
        ctx.fillRect(0, 0, 32, 2);
        ctx.fillRect(0, 16, 32, 2);
        ctx.fillRect(15, 0, 2, 16);
        ctx.fillRect(3, 18, 2, 14);
        ctx.fillStyle = b.speck;
        ctx.fillRect(5, 5, 6, 6);
        ctx.fillRect(19, 20, 8, 6);
      });
    });

    // Moving rune platform
    makeCanvasTexture(scene, "tile_moving", 96, 20, (ctx) => {
      ctx.fillStyle = "#08291d";
      ctx.fillRect(0, 0, 96, 20);
      ctx.fillStyle = "#16b877";
      ctx.fillRect(2, 2, 92, 4);
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(6, 3, 84, 2);
      ctx.fillStyle = "#14573e";
      ctx.fillRect(4, 6, 88, 10);
      // Glowing rune dots
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(14, 9, 6, 4);
      ctx.fillRect(45, 9, 6, 4);
      ctx.fillRect(76, 9, 6, 4);
    });

    // Falling cracked crystal bridge
    makeCanvasTexture(scene, "tile_falling", 32, 20, (ctx) => {
      ctx.fillStyle = "#144b48";
      ctx.fillRect(0, 0, 32, 20);
      ctx.fillStyle = "#56f0ff";
      ctx.fillRect(0, 0, 32, 4);
      ctx.fillStyle = "#071c1b";
      // Cracks
      ctx.fillRect(8, 4, 2, 7);
      ctx.fillRect(10, 9, 4, 2);
      ctx.fillRect(22, 5, 2, 10);
      ctx.fillStyle = "#2b7a75";
      ctx.fillRect(2, 14, 28, 4);
    });
  }

  function generateCollectiblesAndObjects(scene) {
    // 4-frame animated Jade Crystal
    const crystalPal = {
      o: "#052417",
      d: "#0ea86d",
      m: "#3ef7a6",
      b: "#c9ffea",
      w: "#ffffff"
    };
    const cFrames = [
      [
        "....oo....",
        "...ommo...",
        "..ombwmo..",
        ".ombwwdmo.",
        ".ombbddmo.",
        "..oddddo..",
        "...oddo...",
        "....oo...."
      ],
      [
        "....oo....",
        "...obmo...",
        "..ombwmo..",
        "..ombdmo..",
        "..omddmo..",
        "...oddo...",
        "...oddo...",
        "....oo...."
      ],
      [
        "....oo....",
        "...oddo...",
        "...ommo...",
        "...obbo...",
        "...obbo...",
        "...oddo...",
        "...oddo...",
        "....oo...."
      ],
      [
        "....oo....",
        "...ommo...",
        "..odmbmo..",
        "..odbbmo..",
        "..odddmo..",
        "...oddo...",
        "...oddo...",
        "....oo...."
      ]
    ];
    makeSpritesheetFromFrames(
      scene,
      "crystal",
      20,
      16,
      cFrames.map((g) => (ctx, ox, oy) => drawPixelGrid(ctx, g, crystalPal, 2, ox, oy))
    );

    // Secret Relic (Golden Jade Idol)
    makeCanvasTexture(scene, "relic", 28, 28, (ctx) => {
      const p = { o: "#291800", g: "#ffd166", l: "#fff3b0", j: "#3ef7a6", d: "#c98b18" };
      const grid = [
        ".....oooo.....",
        "....ogllgo....",
        "...ogljjggo...",
        "..ogljjjjdgo..",
        "..ogdjjjjdgo..",
        "...ogddddgo...",
        "....oggggo....",
        "...oggddggo...",
        "..oggggggggo..",
        "..odddddddd0..".replace("0", "o"),
        "...oooooooo..."
      ];
      drawPixelGrid(ctx, grid, p, 2, 0, 3);
    });

    // Jade Key
    makeCanvasTexture(scene, "key", 24, 24, (ctx) => {
      const p = { o: "#1f1600", g: "#ffd166", j: "#3ef7a6", l: "#fff3b0" };
      const grid = [
        "..oooo......",
        ".ogllgo.....",
        ".ogjjgo.....",
        ".oggggoooooo",
        "..oooogggglo",
        "......ooogoo",
        "........og.o",
        "........oo.."
      ];
      drawPixelGrid(ctx, grid, p, 2, 0, 4);
    });

    // Heart pickup
    makeCanvasTexture(scene, "heart", 22, 20, (ctx) => {
      const p = { o: "#330710", r: "#ff4d6d", l: "#ffb3c1", d: "#b81d3d" };
      const grid = [
        ".ooo...ooo.",
        "orlloorrllo",
        "orrrrrrrrrd",
        "orrrrrrrrrd",
        ".orrrrrrrd.",
        "..orrrrrd..",
        "...orrrd...",
        "....ord....",
        ".....o....."
      ];
      drawPixelGrid(ctx, grid, p, 2, 0, 1);
    });

    // Locked & Open Doors (32x64)
    makeCanvasTexture(scene, "door_locked", 32, 64, (ctx) => {
      ctx.fillStyle = "#182824";
      ctx.fillRect(0, 0, 32, 64);
      ctx.fillStyle = "#2b4a41";
      ctx.fillRect(3, 3, 26, 58);
      ctx.fillStyle = "#12211d";
      ctx.fillRect(7, 8, 18, 48);
      // Golden lock seal
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(10, 26, 12, 12);
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(13, 29, 6, 6);
      ctx.fillStyle = "#081410";
      ctx.fillRect(15, 31, 2, 4);
    });

    makeCanvasTexture(scene, "door_open", 32, 64, (ctx) => {
      ctx.fillStyle = "#182824";
      ctx.fillRect(0, 0, 32, 64);
      ctx.fillStyle = "#2b4a41";
      ctx.fillRect(2, 2, 28, 6);
      ctx.fillRect(2, 8, 4, 56);
      ctx.fillRect(26, 8, 4, 56);
      ctx.fillStyle = "rgba(62, 247, 166, 0.22)";
      ctx.fillRect(6, 8, 20, 56);
    });

    // Rune Switch Off / On (28x32)
    ["switch_off", "switch_on"].forEach((key) => {
      const isOn = key === "switch_on";
      makeCanvasTexture(scene, key, 28, 32, (ctx) => {
        ctx.fillStyle = "#172421";
        ctx.fillRect(4, 8, 20, 24);
        ctx.fillStyle = "#344e47";
        ctx.fillRect(6, 10, 16, 20);
        ctx.fillStyle = isOn ? "#3ef7a6" : "#ff5c6c";
        ctx.fillRect(10, 13, 8, 10);
        ctx.fillStyle = isOn ? "#ffffff" : "#ff9aa5";
        ctx.fillRect(12, 15, 4, 4);
        // Base pedestal
        ctx.fillStyle = "#0e1916";
        ctx.fillRect(0, 26, 28, 6);
      });
    });

    // Checkpoints (32x48)
    ["checkpoint_off", "checkpoint_on"].forEach((key) => {
      const isOn = key === "checkpoint_on";
      makeCanvasTexture(scene, key, 32, 48, (ctx) => {
        ctx.fillStyle = "#243b34";
        ctx.fillRect(13, 18, 6, 26);
        ctx.fillRect(8, 42, 16, 6);
        // Lantern top
        ctx.fillStyle = "#13211d";
        ctx.fillRect(7, 4, 18, 16);
        ctx.fillStyle = isOn ? "#3ef7a6" : "#445e56";
        ctx.fillRect(10, 7, 12, 10);
        if (isOn) {
          ctx.fillStyle = "#d9fff0";
          ctx.fillRect(13, 9, 6, 6);
        }
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(6, 2, 20, 3);
      });
    });

    // Ancient Lore Tablet (28x34)
    makeCanvasTexture(scene, "tablet", 28, 34, (ctx) => {
      ctx.fillStyle = "#1a2e28";
      ctx.fillRect(2, 4, 24, 30);
      ctx.fillStyle = "#35584e";
      ctx.fillRect(4, 6, 20, 26);
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(7, 10, 14, 2);
      ctx.fillRect(7, 15, 10, 2);
      ctx.fillRect(7, 20, 14, 2);
      ctx.fillRect(7, 25, 8, 2);
    });

    // Spikes (32x16)
    makeCanvasTexture(scene, "spikes", 32, 16, (ctx) => {
      ctx.fillStyle = "#1c282a";
      ctx.fillRect(0, 12, 32, 4);
      for (let i = 0; i < 4; i++) {
        const bx = i * 8;
        ctx.fillStyle = "#ff5c6c";
        ctx.fillRect(bx + 3, 2, 2, 10);
        ctx.fillRect(bx + 2, 5, 4, 7);
        ctx.fillRect(bx + 1, 8, 6, 4);
        ctx.fillStyle = "#ffd6dc";
        ctx.fillRect(bx + 3, 2, 1, 5);
      }
    });

    // Moving Energy Orb hazard (24x24)
    makeCanvasTexture(scene, "energy_orb", 24, 24, (ctx) => {
      ctx.fillStyle = "rgba(255, 92, 108, 0.3)";
      ctx.beginPath();
      ctx.arc(12, 12, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff4764";
      ctx.beginPath();
      ctx.arc(12, 12, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(9, 9, 6, 6);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(10, 10, 3, 3);
    });

    // Exit Portal Archway (48x64)
    makeCanvasTexture(scene, "exit_portal", 48, 64, (ctx) => {
      ctx.fillStyle = "#19332b";
      ctx.fillRect(2, 4, 44, 60);
      ctx.fillStyle = "#2d5c4e";
      ctx.fillRect(6, 8, 36, 56);
      // Swirling jade gate
      ctx.fillStyle = "#0ea86d";
      ctx.fillRect(12, 16, 24, 48);
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(16, 20, 16, 44);
      ctx.fillStyle = "#c9ffea";
      ctx.fillRect(20, 26, 8, 34);
      // Gold capstone
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(18, 2, 12, 8);
    });

    // The Jade Pyrometer (64x80) - Hero Relic Machine
    makeCanvasTexture(scene, "pyrometer", 64, 80, (ctx) => {
      // Base pedestal
      ctx.fillStyle = "#1c2b26";
      ctx.fillRect(8, 64, 48, 16);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(12, 60, 40, 6);
      // Brass/jade cradle arms
      ctx.fillStyle = "#d99b1e";
      ctx.fillRect(14, 24, 6, 36);
      ctx.fillRect(44, 24, 6, 36);
      ctx.fillRect(14, 20, 36, 6);
      // Central Jade Core Prism
      ctx.fillStyle = "#0ea86d";
      ctx.fillRect(22, 28, 20, 28);
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(25, 31, 14, 22);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(29, 35, 6, 12);
      // Top spire & crown
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(28, 6, 8, 14);
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(30, 2, 4, 6);
    });
  }

  function generateEnemies(scene) {
    // Forest Slime (2 frames, 28x22)
    const slimePal = { o: "#082918", g: "#2fe085", l: "#96ffcb", d: "#148c4f", e: "#0c1410" };
    const slimeF0 = [
      "....oooooo....",
      "..oogllllgoo..",
      ".oggggggggggo.",
      "oggeggggggeggo",
      "ogggegggggeggo",
      "oggggggggggggo",
      "oddddddddddddo",
      ".oooooooooooo."
    ];
    const slimeF1 = [
      "..............",
      "...oooooooo...",
      ".oogllllllgoo.",
      "oggeggggggeggo",
      "oggggggggggggo",
      "oddddddddddddo",
      "oooooooooooooo",
      ".............."
    ];
    makeSpritesheetFromFrames(scene, "enemy_slime", 28, 18, [
      (ctx, ox, oy) => drawPixelGrid(ctx, slimeF0, slimePal, 2, ox, oy),
      (ctx, ox, oy) => drawPixelGrid(ctx, slimeF1, slimePal, 2, ox, oy)
    ]);

    // Crystal Beetle (2 frames, 28x20)
    const beetlePal = { o: "#101726", b: "#3296ff", l: "#8ef6ff", d: "#1b4b8a", e: "#ff5c6c" };
    const beetle0 = [
      "...oooooooo...",
      "..obllllllbo..",
      ".obbbbbbbbbbo.",
      "oebbbbbbbbbbeo",
      "oddddddddddddo",
      ".oo.oo..oo.oo."
    ];
    const beetle1 = [
      "...oooooooo...",
      "..obllllllbo..",
      ".obbbbbbbbbbo.",
      "oebbbbbbbbbbeo",
      "oddddddddddddo",
      "..oo..oo..oo.."
    ];
    makeSpritesheetFromFrames(scene, "enemy_beetle", 28, 16, [
      (ctx, ox, oy) => drawPixelGrid(ctx, beetle0, beetlePal, 2, ox, oy + 2),
      (ctx, ox, oy) => drawPixelGrid(ctx, beetle1, beetlePal, 2, ox, oy + 2)
    ]);

    // Cave Bat (2 frames, 28x20)
    const batPal = { o: "#1a0b24", p: "#7f4ba6", l: "#b784db", e: "#ff5c6c" };
    const bat0 = [
      "oo..........oo",
      "oppo..oo..oppo",
      "opppoppppopppo",
      ".ooppepppepoo.",
      "...oppppppo...",
      "....oooooo...."
    ];
    const bat1 = [
      "..............",
      "...oo.oo.oo...",
      "..oppopppppo..",
      ".oppppepppepo.",
      "oop..oooo..poo",
      "o............o"
    ];
    makeSpritesheetFromFrames(scene, "enemy_bat", 28, 16, [
      (ctx, ox, oy) => drawPixelGrid(ctx, bat0, batPal, 2, ox, oy + 2),
      (ctx, ox, oy) => drawPixelGrid(ctx, bat1, batPal, 2, ox, oy + 2)
    ]);

    // Ruin Sentinel (2 frames, 32x34)
    const sentPal = { o: "#111c19", s: "#577068", d: "#32443e", j: "#3ef7a6", g: "#ffd166" };
    const sent0 = [
      "....oooooooo....",
      "...osssssssso...",
      "..osddjjjjddso..",
      "..osssssssssso..",
      "...oosggggsoo...",
      "..osssssssssso..",
      ".ossddssssddss..",
      ".os..ssssss..so.",
      ".oo..ss..ss..oo.",
      ".....dd..dd.....",
      "....odd..ddo....",
      "....ooo..ooo...."
    ];
    const sent1 = [
      "....oooooooo....",
      "...osssssssso...",
      "..osddjjjjddso..",
      "..osssssssssso..",
      "...oosggggsoo...",
      "..osssssssssso..",
      ".ossddssssddss..",
      "..o..ssssss..o..",
      ".....ss..ss.....",
      "....odd..ddo....",
      "....odd..ddo....",
      "....ooo..ooo...."
    ];
    makeSpritesheetFromFrames(scene, "enemy_sentinel", 32, 28, [
      (ctx, ox, oy) => drawPixelGrid(ctx, sent0, sentPal, 2, ox, oy + 2),
      (ctx, ox, oy) => drawPixelGrid(ctx, sent1, sentPal, 2, ox, oy + 2)
    ]);

    // Temple Guardian (2 frames, 32x36)
    const guardPal = { o: "#1c1204", g: "#ffd166", a: "#187a53", j: "#3ef7a6", r: "#ff4d6d" };
    const guard0 = [
      ".....oooooo.....",
      "....oggggggo....",
      "...ogaaajaaao...",
      "...oaarrrraao...",
      "..ooggggggggoo..",
      ".oaaaaajjaaaaao.",
      ".oaa.aaaaaa.aao.",
      "..o..aaaaaa..o..",
      ".....aa..aa.....",
      "....ogg..ggo....",
      "....ooo..ooo...."
    ];
    const guard1 = [
      ".....oooooo.....",
      "....oggggggo....",
      "...ogaaajaaao...",
      "...oaarrrraao...",
      "..ooggggggggoo..",
      ".oaaaaajjaaaaao.",
      "..o..aaaaaa..o..",
      ".....aaaaaa.....",
      "....oaa..aao....",
      "....ogg..ggo....",
      "....ooo..ooo...."
    ];
    makeSpritesheetFromFrames(scene, "enemy_guardian", 32, 26, [
      (ctx, ox, oy) => drawPixelGrid(ctx, guard0, guardPal, 2, ox, oy + 2),
      (ctx, ox, oy) => drawPixelGrid(ctx, guard1, guardPal, 2, ox, oy + 2)
    ]);

    // Guardian Bolt projectile
    makeCanvasTexture(scene, "enemy_bolt", 14, 14, (ctx) => {
      ctx.fillStyle = "#ff5c6c";
      ctx.beginPath();
      ctx.arc(7, 7, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(7, 7, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function generateParticlesAndBackgrounds(scene) {
    // Soft glowing particles
    makeCanvasTexture(scene, "particle_jade", 8, 8, (ctx) => {
      ctx.fillStyle = "#3ef7a6";
      ctx.fillRect(2, 0, 4, 8);
      ctx.fillRect(0, 2, 8, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 3, 2, 2);
    });

    makeCanvasTexture(scene, "particle_gold", 8, 8, (ctx) => {
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(2, 0, 4, 8);
      ctx.fillRect(0, 2, 8, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 3, 2, 2);
    });

    makeCanvasTexture(scene, "particle_dust", 6, 6, (ctx) => {
      ctx.fillStyle = "#b9e8d3";
      ctx.fillRect(1, 1, 4, 4);
    });

    // Parallax mountain & ruin silhouettes per biome
    const bgConfigs = [
      { key: "forest", skyTop: "#062118", skyBot: "#0f4531", far: "#0b3526", near: "#07281c", accent: "#22a870" },
      { key: "cave",   skyTop: "#050d17", skyBot: "#0d2433", far: "#091b29", near: "#06131f", accent: "#2ec4b6" },
      { key: "ruins",  skyTop: "#09171c", skyBot: "#143838", far: "#0d2a2b", near: "#081f20", accent: "#4ad68c" },
      { key: "temple", skyTop: "#051912", skyBot: "#0e3d2b", far: "#092c1e", near: "#051e14", accent: "#ffd166" },
      { key: "core",   skyTop: "#040b10", skyBot: "#0a2e25", far: "#061e1b", near: "#031210", accent: "#49ffae" }
    ];

    bgConfigs.forEach((cfg) => {
      // Sky gradient 960x540
      makeCanvasTexture(scene, `bg_sky_${cfg.key}`, 960, 540, (ctx) => {
        const grad = ctx.createLinearGradient(0, 0, 0, 540);
        grad.addColorStop(0, cfg.skyTop);
        grad.addColorStop(1, cfg.skyBot);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 960, 540);
        // Subtle stars / glowing dust motes
        ctx.fillStyle = cfg.accent;
        for (let i = 0; i < 42; i++) {
          const sx = (i * 197 + 31) % 950;
          const sy = (i * 113 + 17) % 340;
          ctx.globalAlpha = (i % 3 === 0) ? 0.55 : 0.25;
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
      });

      // Far parallax layer (960x540)
      makeCanvasTexture(scene, `bg_far_${cfg.key}`, 960, 540, (ctx) => {
        ctx.fillStyle = cfg.far;
        for (let x = 0; x < 960; x += 120) {
          const h = 150 + ((x * 37) % 90);
          ctx.beginPath();
          ctx.moveTo(x - 20, 540);
          ctx.lineTo(x + 60, 540 - h);
          ctx.lineTo(x + 150, 540);
          ctx.closePath();
          ctx.fill();
        }
        // Ancient monolith silhouettes
        ctx.fillStyle = cfg.near;
        for (let x = 70; x < 960; x += 240) {
          ctx.fillRect(x, 260, 26, 280);
          ctx.fillStyle = cfg.accent;
          ctx.globalAlpha = 0.35;
          ctx.fillRect(x + 10, 278, 6, 34);
          ctx.globalAlpha = 1;
          ctx.fillStyle = cfg.near;
        }
      });

      // Near parallax layer (960x540)
      makeCanvasTexture(scene, `bg_near_${cfg.key}`, 960, 540, (ctx) => {
        ctx.fillStyle = cfg.near;
        for (let x = 0; x < 960; x += 80) {
          const peak = 85 + ((x * 53) % 65);
          ctx.fillRect(x, 540 - peak, 80, peak);
          if (cfg.key === "forest") {
            // Tree canopy domes
            ctx.beginPath();
            ctx.arc(x + 40, 540 - peak, 46, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    });
  }

  function registerAnimations(scene) {
    if (!scene.anims.exists("player_idle")) {
      scene.anims.create({
        key: "player_idle",
        frames: scene.anims.generateFrameNumbers("player", { start: 0, end: 1 }),
        frameRate: 3,
        repeat: -1
      });
    }
    if (!scene.anims.exists("player_walk")) {
      scene.anims.create({
        key: "player_walk",
        frames: scene.anims.generateFrameNumbers("player", { start: 2, end: 3 }),
        frameRate: 8,
        repeat: -1
      });
    }
    if (!scene.anims.exists("crystal_spin")) {
      scene.anims.create({
        key: "crystal_spin",
        frames: scene.anims.generateFrameNumbers("crystal", { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      });
    }
    ["slime", "beetle", "bat", "sentinel", "guardian"].forEach((type) => {
      const animKey = `${type}_move`;
      if (!scene.anims.exists(animKey)) {
        scene.anims.create({
          key: animKey,
          frames: scene.anims.generateFrameNumbers(`enemy_${type}`, { start: 0, end: 1 }),
          frameRate: 5,
          repeat: -1
        });
      }
    });
  }

  function generateAll(scene) {
    generatePlayer(scene);
    generateTiles(scene);
    generateCollectiblesAndObjects(scene);
    generateEnemies(scene);
    generateParticlesAndBackgrounds(scene);
    registerAnimations(scene);
  }

  return {
    generateAll
  };
})();
