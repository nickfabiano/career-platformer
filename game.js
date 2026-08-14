/* Scroll-driven pixel platformer — HD 16-bit remaster (v3).
   Scroll position = world position. Internal low-res canvas scaled up with
   image-rendering: pixelated. 640px internal height, 28x51 character sprite,
   multi-tier shading and atmospheric depth on scenery. */
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const INTERNAL_H = 640;          // internal pixel height; width follows aspect
  const WORLD_LEN = 16800;         // world length in internal px
  let W = 1138, H = INTERNAL_H, scale = 1;

  // ---- Level zones (from CAREER data spans) ----
  const zones = [];
  {
    let acc = 0;
    for (const lvl of CAREER.levels) {
      zones.push({ lvl, start: acc * WORLD_LEN, end: (acc + lvl.span) * WORLD_LEN });
      acc += lvl.span;
    }
  }
  function zoneAt(x) {
    for (const z of zones) if (x >= z.start && x < z.end) return z;
    return zones[zones.length - 1];
  }

  // ---- Color helpers ----
  function hexToRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function lerpColor(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }
  const BLEND = 640;
  function themeColor(x, key) {
    const z = zoneAt(x);
    const t = z.lvl.theme[key];
    const distEnd = z.end - x;
    const next = zones[zones.indexOf(z) + 1];
    if (next && distEnd < BLEND) {
      return lerpColor(t, next.lvl.theme[key], 1 - distEnd / BLEND);
    }
    return t;
  }

  function rnd(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // ================= CHARACTER =================
  // Nick at 28x51 cells: layered hair, round glasses with lenses and glare,
  // brows/nose/mouth, blazer with lapels and highlight seams over a cream tee.
  const PALETTE = {
    H: "#2b1d14", h: "#3f2b1c", i: "#5c4029",           // hair dark / mid / highlight
    S: "#f2cfae", s: "#d9ab84", t: "#ffe3c6",           // skin base / shadow / highlight
    G: "#1a1a22", L: "#8fa8b8", l: "#d6e6ef",           // frames / lens / glare
    E: "#2a2018", M: "#b4726a",                          // brow+eye / mouth
    J: "#12121a", j: "#1e1e2c", k: "#2c2c40",           // blazer dark / lapel / highlight
    W: "#f6f2ea", w: "#d8d2c4",                          // tee / tee shadow
    N: "#262633", n: "#171720",                          // pants / pants shadow
    K: "#0d0d0d", c: "#2f2f2f",                          // shoe / shoe highlight
  };
  const HEAD = [
    "........HHHHHHHHHHHH........",
    ".......HHHHHHHHHHHHHH.......",
    "......HHHHHHHHHHHHHHHH......",
    "......HHhhhiiihhHHHHHH......",
    "......HHhiiiihhhHHHHHH......",
    "......HHSSSSSSSSSSSSHH......",
    "......HSSSSSSSSSSSSSSH......",
    "......HSSEESSSSSEESSSH......",
    ".......GGGGGGGGGGGGGG.......",
    ".......GLLLLLGGLLLLLG.......",
    ".......GLEElLGGLEElLG.......",
    ".......GLLLLLGGLLLLLG.......",
    ".......GGGGGGGGGGGGGG.......",
    "......SSSSSSSSSSSSSSSS......",
    "......SSSSSSSssSSSSSSS......",
    "......SSSSSSMMMMSSSSSS......",
    "......sSSSSSSSSSSSSSSs......",
    ".......sSSSSSSSSSSSSs.......",
    ".........sSSSSSSSSs.........",
  ];
  const TORSO = [
    "....JJJJJJJJWWWWJJJJJJJJ....",
    "....JkJJJJJWWWWWWJJJJJkJ....",
    "....JkjJJJJWWWWWWJJJJjkJ....",
    "....JkjjJJJWWWWWWJJJjjkJ....",
    "....JkjjJJJWWWWWWJJJjjkJ....",
    "....JkJJJJJWWWWWWJJJJJkJ....",
    "....JkJJJJJWWwWWWJJJJJkJ....",
    "....JkJJJJJWWWWWWJJJJJkJ....",
    "....JkJJJJJWWWWWWJJJJJkJ....",
    "....JkJJJJJWwwWWWJJJJJkJ....",
    "....JkJJJJJWWWWWWJJJJJkJ....",
    "....JSJJJJJWWWWWWJJJJJSJ....",
    "....SSJJJJJWWWWWWJJJJJSS....",
    ".....SS.JJJWWWWWWJJJ.SS.....",
    "........JJJWWWWWWJJJ........",
    "........JJJWWWWWWJJJ........",
    "........NNNNNNNNNNNN........",
    "........NNNNNNNNNNNN........",
    "........NNNNNNNNNNNN........",
  ];
  const LEGS_A = [
    "........NNNNNNNNNNNN........",
    "........NNNNN..NNNNN........",
    ".......NNNNN....NNNNN.......",
    ".......NNNN......NNNN.......",
    "......NNNN........NNNN......",
    "......NNNN........NNNN......",
    ".....NNNN..........NNNN.....",
    ".....NNNN..........NNNN.....",
    "....NNNN............NNNN....",
    "....NNNN............NNNN....",
    "...KKKKK............KKKKK...",
    "...KKKKK............KKKKK...",
    "..cKKKKK............KKKKKc..",
  ];
  const LEGS_B = [
    "........NNNNNNNNNNNN........",
    "........NNNNNNNNNNNN........",
    "........NNNNNNNNNNNN........",
    "........NNNNN..NNNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........nNNN....NNNn........",
    "........NNNN....NNNN........",
    "......KKKKKK....KKKK........",
    "......KKKKKK....KKKK........",
    ".....cKKKKKK....KKKKc.......",
  ];
  const LEGS_IDLE = [
    "........NNNNNNNNNNNN........",
    "........NNNNNNNNNNNN........",
    "........NNNNn..nNNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........NNNN....NNNN........",
    "........nNNN....NNNn........",
    "........NNNN....NNNN........",
    ".......KKKKK....KKKKK.......",
    ".......KKKKK....KKKKK.......",
    "......cKKKKK....KKKKKc......",
  ];
  const SPRITE_W = 28, SPRITE_ROWS = 51, PX = 3; // 84x153 internal px

  function drawSprite(rows, x, y) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        ctx.fillStyle = PALETTE[ch] || "#f0f";
        ctx.fillRect(x + c * PX, y + r * PX, PX, PX);
      }
    }
  }

  // ================= SCENERY =================
  function drawCloud(x, y, s) {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillRect(x, y, 74 * s, 19 * s);
    ctx.fillRect(x + 13 * s, y - 11 * s, 45 * s, 13 * s);
    ctx.fillRect(x + 26 * s, y - 19 * s, 22 * s, 10 * s);
    ctx.fillStyle = "rgba(255,255,255,0.55)";                 // soft upper edge
    ctx.fillRect(x + 26 * s, y - 22 * s, 16 * s, 3 * s);
    ctx.fillStyle = "rgba(186,208,226,0.65)";                 // underside shade
    ctx.fillRect(x + 3 * s, y + 14 * s, 68 * s, 5 * s);
    ctx.fillStyle = "rgba(160,186,210,0.45)";
    ctx.fillRect(x + 8 * s, y + 19 * s, 52 * s, 2 * s);
  }
  function drawTree(x, gy, s) {
    // trunk with bark shading
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 5 * s, gy - 38 * s, 10 * s, 38 * s);
    ctx.fillStyle = "#4e342e"; ctx.fillRect(x + 1 * s, gy - 38 * s, 4 * s, 38 * s);
    ctx.fillStyle = "#6d4c41"; ctx.fillRect(x - 5 * s, gy - 38 * s, 3 * s, 38 * s);
    ctx.fillStyle = "#3e2723";
    ctx.fillRect(x - 5 * s, gy - 26 * s, 10 * s, 2 * s);
    ctx.fillRect(x - 5 * s, gy - 14 * s, 10 * s, 2 * s);
    // canopy: shadow, base, highlight
    ctx.fillStyle = "#1b5e20";
    ctx.fillRect(x - 24 * s, gy - 66 * s, 48 * s, 32 * s);
    ctx.fillRect(x - 16 * s, gy - 82 * s, 32 * s, 20 * s);
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(x - 24 * s, gy - 66 * s, 40 * s, 26 * s);
    ctx.fillRect(x - 16 * s, gy - 82 * s, 26 * s, 18 * s);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(x - 20 * s, gy - 78 * s, 14 * s, 10 * s);
    ctx.fillRect(x - 22 * s, gy - 62 * s, 16 * s, 8 * s);
    ctx.fillStyle = "#66bb6a";
    ctx.fillRect(x - 18 * s, gy - 76 * s, 7 * s, 5 * s);
    ctx.fillStyle = "#33691e";                                 // leaf notches
    ctx.fillRect(x + 8 * s, gy - 58 * s, 8 * s, 4 * s);
    ctx.fillRect(x - 6 * s, gy - 70 * s, 6 * s, 3 * s);
  }
  function drawGrassTuft(x, gy) {
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(x, gy - 7, 2, 7); ctx.fillRect(x + 4, gy - 10, 2, 10); ctx.fillRect(x + 8, gy - 6, 2, 6);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(x + 4, gy - 10, 1, 5);
  }
  // Generic building with highlight/mid/shadow tiers and lit-window variation
  function drawBuilding(x, gy, w, h, base, windows, seed) {
    ctx.fillStyle = base;
    ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.10)";                  // lit left edge
    ctx.fillRect(x, gy - h, 5, h);
    ctx.fillStyle = "rgba(0,0,0,0.28)";                        // shadow right side
    ctx.fillRect(x + w - 10, gy - h, 10, h);
    ctx.fillStyle = "rgba(0,0,0,0.35)";                        // cornice
    ctx.fillRect(x - 2, gy - h, w + 4, 7);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(x - 2, gy - h, w + 4, 2);
    let wi = 0;
    for (let wy = gy - h + 16; wy < gy - 22; wy += 26) {
      for (let wx = x + 11; wx < x + w - 16; wx += 23) {
        const lit = rnd(seed + wi * 3.7) > 0.42;
        ctx.fillStyle = lit ? windows : "rgba(20,24,34,0.75)";
        ctx.fillRect(wx, wy, 12, 15);
        ctx.fillStyle = "rgba(0,0,0,0.3)";                     // sill
        ctx.fillRect(wx - 1, wy + 15, 14, 2);
        if (lit) {                                             // blinds
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.fillRect(wx, wy, 12, 3);
        }
        wi++;
      }
    }
    ctx.fillStyle = "rgba(0,0,0,0.55)";                        // entrance
    ctx.fillRect(x + w / 2 - 11, gy - 22, 22, 22);
    ctx.fillStyle = "rgba(255,235,160,0.35)";
    ctx.fillRect(x + w / 2 - 8, gy - 19, 16, 19);
  }
  // --- Scranton easter eggs (a certain paper company sends its regards) ---
  function drawPaperCo(x, gy) {
    ctx.fillStyle = "#8f8f8f"; ctx.fillRect(x - 61, gy - 109, 122, 109);
    ctx.fillStyle = "#a8a8a8"; ctx.fillRect(x - 61, gy - 109, 7, 109);
    ctx.fillStyle = "#6e6e6e"; ctx.fillRect(x + 45, gy - 109, 16, 109);
    ctx.fillStyle = "#616161"; ctx.fillRect(x - 63, gy - 109, 126, 8);
    ctx.fillStyle = "#bdbdbd"; ctx.fillRect(x - 63, gy - 109, 126, 3);
    for (let wy = gy - 90; wy < gy - 30; wy += 23) {            // windows w/ frames
      for (let wx = x - 48; wx < x + 40; wx += 24) {
        ctx.fillStyle = "#5b6b78"; ctx.fillRect(wx - 2, wy - 2, 19, 19);
        ctx.fillStyle = "#bbdefb"; ctx.fillRect(wx, wy, 15, 15);
        ctx.fillStyle = "#e3f2fd"; ctx.fillRect(wx, wy, 6, 6);
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(wx, wy + 7, 15, 1);
      }
    }
    ctx.fillStyle = "#4e342e"; ctx.fillRect(x - 16, gy - 26, 32, 26); // door
    ctx.fillStyle = "#8d6e63"; ctx.fillRect(x - 13, gy - 23, 26, 23);
    ctx.fillStyle = "#3e2723"; ctx.fillRect(x - 1, gy - 23, 2, 23);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 55, gy - 134, 110, 24); // sign
    ctx.fillStyle = "#cfd8dc"; ctx.fillRect(x - 55, gy - 134, 110, 3);
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 55, gy - 113, 110, 3);
    ctx.fillStyle = "#1a237e"; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
    ctx.fillText("PAPER CO.", x, gy - 117);
  }
  function drawBeetStand(x, gy) {
    ctx.fillStyle = "#795548"; ctx.fillRect(x - 32, gy - 38, 64, 38);
    ctx.fillStyle = "#8d6e63"; ctx.fillRect(x - 32, gy - 38, 64, 5);
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 32, gy - 12, 64, 12);
    ctx.fillStyle = "#4e342e";
    for (let px2 = x - 30; px2 < x + 30; px2 += 12) ctx.fillRect(px2, gy - 33, 2, 21);
    for (let i = 0; i < 8; i++) {                               // striped awning
      ctx.fillStyle = i % 2 ? "#fafafa" : "#c62828";
      ctx.fillRect(x - 32 + i * 8, gy - 48, 8, 10);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(x - 32 + i * 8, gy - 40, 8, 2);
    }
    for (let i = 0; i < 6; i++) {                               // beets
      const bx = x - 26 + i * 9;
      ctx.fillStyle = "#8e0000"; ctx.fillRect(bx, gy - 33, 8, 8);
      ctx.fillStyle = "#b71c1c"; ctx.fillRect(bx, gy - 33, 6, 6);
      ctx.fillStyle = "#33691e"; ctx.fillRect(bx + 2, gy - 37, 4, 4);
      ctx.fillStyle = "#558b2f"; ctx.fillRect(bx + 3, gy - 38, 2, 3);
    }
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 38, gy - 74, 76, 22);
    ctx.fillStyle = "#ffecb3"; ctx.fillRect(x - 36, gy - 72, 72, 18);
    ctx.fillStyle = "#4e342e"; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
    ctx.fillText("BEETS", x, gy - 58);
  }
  function drawJello(x, gy) {
    ctx.fillStyle = "rgba(230,140,20,0.55)"; ctx.fillRect(x - 17, gy - 26, 34, 26);
    ctx.fillStyle = "rgba(255,180,60,0.6)"; ctx.fillRect(x - 15, gy - 24, 30, 22);
    ctx.fillStyle = "rgba(255,224,150,0.75)"; ctx.fillRect(x - 13, gy - 22, 9, 7);
    ctx.fillStyle = "#607d8b"; ctx.fillRect(x - 11, gy - 18, 22, 10);  // stapler
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 11, gy - 18, 22, 3);
    ctx.fillStyle = "#455a64"; ctx.fillRect(x - 11, gy - 10, 22, 2);
    ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x - 17, gy - 26, 34, 2);
  }
  // --- Media-era props: brands from the agency years ---
  const BRAND_ADS = {
    abinbev: { l1: "AB INBEV", l2: "— SINCE 1366 —", bg: "#8e1b1b", fg: "#ffe082", rule: "#ffd54f" },
    hilton:  { l1: "HILTON",   l2: "STAY  ✦  REWARDED",  bg: "#0d2f6b", fg: "#ffffff", rule: "#90caf9" },
    dell:    { l1: "DELL",     l2: "TECHNOLOGIES",            bg: "#0b5c9e", fg: "#ffffff", rule: "#4fc3f7" },
    stella:  { l1: "STELLA",   l2: "ARTOIS",                  bg: "#7a1f1f", fg: "#f5d76e", rule: "#e0b84c" },
    generic: { l1: "YOUR AD",  l2: "HERE",                    bg: "#f2f4f5", fg: "#c62828", rule: "#90a4ae" },
  };
  function drawBillboard(x, gy, key, t) {
    const ad = BRAND_ADS[key] || BRAND_ADS.generic;
    ctx.fillStyle = "#4e342e";
    ctx.fillRect(x - 42, gy - 90, 10, 90); ctx.fillRect(x + 32, gy - 90, 10, 90);
    ctx.fillStyle = "#3e2723";
    ctx.fillRect(x - 42, gy - 90, 4, 90); ctx.fillRect(x + 32, gy - 90, 4, 90);
    ctx.fillStyle = "#6d4c41"; ctx.fillRect(x - 38, gy - 62, 74, 6);   // cross brace
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - 74, gy - 152, 148, 68); // frame
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 74, gy - 152, 148, 4);
    ctx.fillStyle = ad.bg; ctx.fillRect(x - 70, gy - 148, 140, 60);     // panel
    ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fillRect(x - 70, gy - 148, 140, 14);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(x - 70, gy - 96, 140, 8);
    ctx.fillStyle = ad.rule;                                            // accent rule
    ctx.fillRect(x - 46, gy - 116, 92, 3);
    ctx.textAlign = "center";
    ctx.fillStyle = ad.fg;
    ctx.font = "bold 20px monospace"; ctx.fillText(ad.l1, x, gy - 122);
    ctx.font = "bold 11px monospace"; ctx.fillText(ad.l2, x, gy - 102);
    // marquee lights, alternating so the board feels alive
    for (let i = 0; i < 7; i++) {
      const on = (Math.floor(t * 2) + i) % 2 === 0;
      ctx.fillStyle = on ? "rgba(255,213,79,0.35)" : "rgba(255,213,79,0.12)";
      ctx.fillRect(x - 62 + i * 20, gy - 162, 11, 11);
      ctx.fillStyle = on ? "#ffe082" : "#9e8a4a";
      ctx.fillRect(x - 60 + i * 20, gy - 160, 7, 7);
    }
  }
  // Times Square: stacked screens, vertical ticker, neon spill
  function drawTimesSquare(x, gy, t) {
    const w = 176, h = 372;
    ctx.fillStyle = "#14141c"; ctx.fillRect(x - w / 2, gy - h, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(x - w / 2, gy - h, 6, h);
    ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(x + w / 2 - 10, gy - h, 10, h);
    const panels = [
      { bg: "#8e1b1b", fg: "#ffe082", txt: "AB INBEV" },
      { bg: "#0d2f6b", fg: "#ffffff", txt: "HILTON" },
      { bg: "#0b5c9e", fg: "#ffffff", txt: "DELL" },
    ];
    panels.forEach((p, i) => {
      const py = gy - h + 26 + i * 84;
      ctx.fillStyle = "#000"; ctx.fillRect(x - 74, py - 4, 148, 72);
      ctx.fillStyle = p.bg; ctx.fillRect(x - 70, py, 140, 64);
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(x - 70, py, 140, 16);
      ctx.fillStyle = p.fg; ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
      ctx.fillText(p.txt, x, py + 40);
      ctx.fillStyle = "rgba(255,255,255,0.18)";                        // screen scanlines
      for (let sy = py + 3; sy < py + 64; sy += 7) ctx.fillRect(x - 70, sy, 140, 1);
      ctx.fillStyle = "rgba(255,220,120,0.10)";                        // light spill
      ctx.fillRect(x - 84, py - 6, 168, 78);
    });
    // vertical scrolling ticker down the side
    ctx.fillStyle = "#07070f"; ctx.fillRect(x - w / 2 + 6, gy - h + 20, 16, h - 40);
    for (let k = 0; k < 14; k++) {
      const ty = gy - h + 30 + ((k * 26 + t * 34) % (h - 60));
      ctx.fillStyle = k % 3 === 0 ? "#00e676" : "#ffd600";
      ctx.fillRect(x - w / 2 + 9, ty, 10, 5);
    }
    // marquee crown
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - w / 2 - 8, gy - h - 16, w + 16, 18);
    for (let i = 0; i < 10; i++) {
      const on = (Math.floor(t * 3) + i) % 2 === 0;
      ctx.fillStyle = on ? "#fff59d" : "#6d6134";
      ctx.fillRect(x - w / 2 + i * 18, gy - h - 12, 9, 9);
    }
  }
  // --- West Chelsea / Meatpacking brick low-rise (Twitter era) ---
  function drawBrickBuilding(x, gy, r) {
    const w = 112 + r * 45, h = 144 + r * 90;
    ctx.fillStyle = r > 0.7 ? "#7b4a35" : "#8d5b42";
    ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.09)"; ctx.fillRect(x, gy - h, 6, h);
    ctx.fillStyle = "rgba(0,0,0,0.26)"; ctx.fillRect(x + w - 12, gy - h, 12, h);
    ctx.fillStyle = "rgba(0,0,0,0.16)";                                 // brick courses
    for (let by = gy - h + 9; by < gy; by += 9) ctx.fillRect(x, by, w, 2);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let by = gy - h + 11; by < gy; by += 9) ctx.fillRect(x, by, w, 1);
    ctx.fillStyle = "#6d4c41"; ctx.fillRect(x - 4, gy - h - 7, w + 8, 11); // cornice
    ctx.fillStyle = "#8d6e63"; ctx.fillRect(x - 4, gy - h - 7, w + 8, 3);
    ctx.fillStyle = "#4e342e"; ctx.fillRect(x - 4, gy - h + 2, w + 8, 2);
    let wi = 0;
    for (let wy = gy - h + 22; wy < gy - 30; wy += 30) {                 // tall windows
      for (let wx = x + 12; wx < x + w - 18; wx += 27) {
        ctx.fillStyle = "#8d6e63"; ctx.fillRect(wx - 3, wy - 5, 20, 5); // lintel
        ctx.fillStyle = "#5d4037"; ctx.fillRect(wx - 2, wy, 18, 22);
        const lit = rnd(x * 0.13 + wi * 5.1) > 0.45;
        ctx.fillStyle = lit ? "#ffe0b2" : "#2b3440";
        ctx.fillRect(wx, wy + 2, 14, 18);
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(wx, wy + 10, 14, 2);
        if (lit) { ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(wx, wy + 2, 5, 6); }
        wi++;
      }
    }
    ctx.fillStyle = "rgba(15,15,15,0.65)";                              // fire escape
    for (let wy = gy - h + 20; wy < gy - 34; wy += 30) {
      ctx.fillRect(x + 7, wy + 22, w * 0.42, 3);
      ctx.fillRect(x + 7, wy + 8, 3, 16);
      ctx.fillRect(x + 7 + w * 0.42 - 3, wy + 8, 3, 16);
      ctx.fillStyle = "rgba(15,15,15,0.4)";
      for (let sx2 = x + 10; sx2 < x + w * 0.42; sx2 += 7) ctx.fillRect(sx2, wy + 14, 2, 8);
      ctx.fillStyle = "rgba(15,15,15,0.65)";
    }
    ctx.fillStyle = "#37474f"; ctx.fillRect(x + w * 0.55, gy - 34, 32, 34); // storefront
    ctx.fillStyle = "#263238"; ctx.fillRect(x + w * 0.55 + 3, gy - 31, 26, 31);
    ctx.fillStyle = "rgba(255,214,120,0.4)"; ctx.fillRect(x + w * 0.55 + 5, gy - 29, 22, 20);
    if (r > 0.55) {                                                     // water tower
      ctx.fillStyle = "#4e342e"; ctx.fillRect(x + w - 52, gy - h - 45, 36, 30);
      ctx.fillStyle = "#5d4037"; ctx.fillRect(x + w - 52, gy - h - 45, 12, 30);
      ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(x + w - 26, gy - h - 45, 10, 30);
      ctx.fillStyle = "#3e2723";
      for (let by = gy - h - 41; by < gy - h - 16; by += 8) ctx.fillRect(x + w - 52, by, 36, 2);
      ctx.fillStyle = "#3e2723"; ctx.fillRect(x + w - 56, gy - h - 52, 44, 8);
      ctx.fillStyle = "#6d4c41"; ctx.fillRect(x + w - 56, gy - h - 52, 44, 3);
      ctx.fillStyle = "#4e342e";
      ctx.fillRect(x + w - 48, gy - h - 15, 5, 15); ctx.fillRect(x + w - 26, gy - h - 15, 5, 15);
    }
  }
  // --- Wall Street + AI era (JPMC) ---
  function drawBankFacade(x, gy) {
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 90, gy - 18, 180, 18);   // steps
    ctx.fillStyle = "#b0bec5"; ctx.fillRect(x - 84, gy - 26, 168, 10);
    ctx.fillStyle = "#cfd8dc"; ctx.fillRect(x - 78, gy - 34, 156, 10);
    ctx.fillStyle = "#b8c4ca"; ctx.fillRect(x - 78, gy - 136, 156, 104); // wall
    ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(x - 30, gy - 100, 60, 66); // doorway
    ctx.fillStyle = "rgba(255,214,120,0.25)"; ctx.fillRect(x - 25, gy - 95, 50, 61);
    for (let i = 0; i < 6; i++) {                                        // fluted columns
      const cx = x - 72 + i * 28;
      ctx.fillStyle = "#eceff1"; ctx.fillRect(cx, gy - 124, 17, 92);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(cx, gy - 124, 5, 92);
      ctx.fillStyle = "#9aa7ae"; ctx.fillRect(cx + 13, gy - 124, 4, 92);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(cx + 6, gy - 124, 2, 92); ctx.fillRect(cx + 10, gy - 124, 1, 92);
      ctx.fillStyle = "#f5f7f8"; ctx.fillRect(cx - 3, gy - 132, 23, 9);  // capital
      ctx.fillStyle = "#cfd8dc"; ctx.fillRect(cx - 3, gy - 34, 23, 8);   // base
    }
    ctx.fillStyle = "#90a4ae";                                           // pediment
    ctx.beginPath(); ctx.moveTo(x - 96, gy - 136); ctx.lineTo(x, gy - 186); ctx.lineTo(x + 96, gy - 136); ctx.fill();
    ctx.fillStyle = "#b0bec5";
    ctx.beginPath(); ctx.moveTo(x - 84, gy - 139); ctx.lineTo(x, gy - 179); ctx.lineTo(x + 84, gy - 139); ctx.fill();
    ctx.fillStyle = "#78909c";
    ctx.beginPath(); ctx.moveTo(x - 62, gy - 143); ctx.lineTo(x, gy - 170); ctx.lineTo(x + 62, gy - 143); ctx.fill();
    ctx.fillStyle = "#eceff1"; ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
    ctx.fillText("$", x, gy - 148);
    ctx.fillStyle = "#cfd8dc"; ctx.fillRect(x - 100, gy - 141, 200, 7);  // architrave
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 100, gy - 136, 200, 3);
  }
  function drawNeonTower(x, gy, r) {
    const w = 84 + r * 45, h = 224 + r * 176;
    ctx.fillStyle = "#191927"; ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(x, gy - h, 6, h);
    ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(x + w - 14, gy - h, 14, h);
    let wi = 0;
    for (let wy = gy - h + 14; wy < gy - 16; wy += 26) {                 // windows
      for (let wx = x + 10; wx < x + w - 16; wx += 24) {
        const lit = rnd(x * 0.07 + wi * 2.9);
        ctx.fillStyle = lit > 0.6 ? "rgba(150,205,255,0.75)"
                      : lit > 0.3 ? "rgba(90,140,200,0.45)" : "rgba(30,38,58,0.85)";
        ctx.fillRect(wx, wy, 13, 16);
        ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(wx, wy + 16, 13, 3);
        wi++;
      }
    }
    const cx1 = x + 8 + Math.floor(r * (w - 22));                        // neon circuit spine
    ctx.fillStyle = "rgba(0,229,255,0.25)"; ctx.fillRect(cx1 - 3, gy - h, 9, h);
    ctx.fillStyle = "#00e5ff"; ctx.fillRect(cx1, gy - h, 3, h);
    for (let ny = gy - h + 22; ny < gy; ny += 44) {                      // circuit nodes
      ctx.fillStyle = "rgba(0,229,255,0.35)"; ctx.fillRect(cx1 - 6, ny - 3, 15, 13);
      ctx.fillStyle = "#84ffff"; ctx.fillRect(cx1 - 3, ny, 9, 7);
      ctx.fillStyle = "#00e5ff"; ctx.fillRect(cx1 - 12, ny + 2, 9, 3);
    }
    if (r > 0.5) {                                                       // ticker band
      ctx.fillStyle = "#07070f"; ctx.fillRect(x - 4, gy - h + 38, w + 8, 18);
      ctx.fillStyle = "rgba(0,229,255,0.2)"; ctx.fillRect(x - 4, gy - h + 38, w + 8, 2);
      for (let tx = x + 3; tx < x + w - 8; tx += 16) {
        const up = rnd(tx * 0.31) > 0.5;
        ctx.fillStyle = up ? "#00e676" : "#ff5252";
        ctx.fillRect(tx, gy - h + 43, 4, 8);
        ctx.fillStyle = "#ffd600"; ctx.fillRect(tx + 6, gy - h + 45, 8, 4);
      }
    }
    ctx.fillStyle = "#607d8b"; ctx.fillRect(x + w / 2 - 2, gy - h - 26, 4, 26); // antenna
    ctx.fillStyle = "#ff1744"; ctx.fillRect(x + w / 2 - 4, gy - h - 30, 8, 6);
    ctx.fillStyle = "rgba(255,23,68,0.3)"; ctx.fillRect(x + w / 2 - 7, gy - h - 33, 14, 12);
  }
  function drawHoloPanel(x, y) {
    ctx.fillStyle = "rgba(0,229,255,0.10)"; ctx.fillRect(x - 4, y - 4, 78, 56);
    ctx.fillStyle = "rgba(0,229,255,0.16)"; ctx.fillRect(x, y, 70, 48);
    ctx.fillStyle = "rgba(0,229,255,0.28)";                              // scanlines
    for (let sy = y + 3; sy < y + 48; sy += 5) ctx.fillRect(x, sy, 70, 1);
    ctx.fillStyle = "rgba(0,229,255,0.55)"; ctx.fillRect(x + 6, y + 42, 58, 2); // axis
    const bars = [10, 20, 31, 38];
    bars.forEach((bh, i) => {
      ctx.fillStyle = "rgba(0,229,255,0.9)";
      ctx.fillRect(x + 9 + i * 15, y + 42 - bh, 10, bh);
      ctx.fillStyle = "#84ffff";
      ctx.fillRect(x + 9 + i * 15, y + 42 - bh, 10, 3);
    });
  }
  function drawRobot(x, gy) {
    ctx.fillStyle = "#78909c"; ctx.fillRect(x - 14, gy - 36, 28, 23);    // body
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 14, gy - 36, 10, 23);
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x + 6, gy - 36, 8, 23);
    ctx.fillStyle = "#263238"; ctx.fillRect(x - 9, gy - 31, 18, 10);     // chest panel
    ctx.fillStyle = "#00e5ff"; ctx.fillRect(x - 6, gy - 28, 4, 4); ctx.fillRect(x, gy - 28, 4, 4);
    ctx.fillStyle = "#b0bec5"; ctx.fillRect(x - 11, gy - 50, 22, 15);    // head
    ctx.fillStyle = "#cfd8dc"; ctx.fillRect(x - 11, gy - 50, 8, 15);
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - 8, gy - 46, 16, 7);      // visor
    ctx.fillStyle = "#00e5ff"; ctx.fillRect(x - 6, gy - 45, 5, 5); ctx.fillRect(x + 1, gy - 45, 5, 5);
    ctx.fillStyle = "#84ffff"; ctx.fillRect(x - 6, gy - 45, 2, 2);
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 2, gy - 57, 3, 8);       // antenna
    ctx.fillStyle = "#ff1744"; ctx.fillRect(x - 4, gy - 61, 7, 5);
    ctx.fillStyle = "#455a64"; ctx.fillRect(x - 20, gy - 32, 6, 14);     // arms
    ctx.fillRect(x + 14, gy - 32, 6, 14);
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - 17, gy - 13, 34, 13);    // treads
    ctx.fillStyle = "#263238";
    for (let tx = x - 15; tx < x + 15; tx += 7) ctx.fillRect(tx, gy - 10, 4, 7);
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 17, gy - 13, 34, 3);
  }
  function drawSign(x, gy, label) {
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 5, gy - 66, 10, 66);
    ctx.fillStyle = "#6d4c41"; ctx.fillRect(x - 5, gy - 66, 4, 66);
    ctx.fillStyle = "#3e2723"; ctx.fillRect(x + 1, gy - 66, 4, 66);
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 82, gy - 110, 164, 46);  // board frame
    ctx.fillStyle = "#8d6e63"; ctx.fillRect(x - 78, gy - 106, 156, 38);
    ctx.fillStyle = "#a1887f"; ctx.fillRect(x - 78, gy - 106, 156, 4);
    ctx.fillStyle = "#4e342e"; ctx.fillRect(x - 78, gy - 72, 156, 4);
    ctx.fillStyle = "#fff8e1"; ctx.font = "bold 17px monospace"; ctx.textAlign = "center";
    ctx.fillText(label, x, gy - 81);
  }
  function drawFlagpole(x, gy) {
    ctx.fillStyle = "#b0bec5"; ctx.fillRect(x, gy - 250, 8, 250);
    ctx.fillStyle = "#eceff1"; ctx.fillRect(x, gy - 250, 3, 250);
    ctx.fillStyle = "#78909c"; ctx.fillRect(x + 5, gy - 250, 3, 250);
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 8, gy - 14, 24, 14);      // base
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.moveTo(x + 8, gy - 250); ctx.lineTo(x + 80, gy - 227); ctx.lineTo(x + 8, gy - 204);
    ctx.fill();
    ctx.fillStyle = "#ffb300";
    ctx.beginPath();
    ctx.moveTo(x + 8, gy - 227); ctx.lineTo(x + 80, gy - 227); ctx.lineTo(x + 8, gy - 204);
    ctx.fill();
    ctx.fillStyle = "#ffab00"; ctx.fillRect(x - 5, gy - 262, 18, 12);
    ctx.fillStyle = "#ffe082"; ctx.fillRect(x - 5, gy - 262, 18, 4);
  }

  // Deco spawner: deterministic objects, styled per zone
  function drawDecorations(camX, gy, parallax, layer) {
    const step = layer === "far" ? 240 : 368;
    const off = camX * parallax;
    const first = Math.floor((off - 260) / step);
    const last = Math.ceil((off + W + 260) / step);
    for (let i = first; i <= last; i++) {
      const worldX = i * step;
      const trueWorld = worldX / parallax;
      if (trueWorld < 0 || trueWorld > WORLD_LEN) continue;
      const z = zoneAt(Math.min(trueWorld, WORLD_LEN - 1));
      const deco = z.lvl.theme.deco;
      const sx = worldX - off;
      const r = rnd(i * 7 + (layer === "far" ? 1000 : 0));
      if (layer === "far") {
        if (deco === "trees") {
          if (r > 0.4) drawTree(sx, gy, 1.2 + r * 0.6);
        } else if (deco === "flag") {
          if (r > 0.8) { ctx.fillStyle = "#ffffff33"; ctx.fillRect(sx, gy - 350 - r * 160, 4, 4); }
        } else {
          drawBuilding(sx, gy, 70 + r * 58, 128 + r * 176,
            themeColor(z.start + 10, "far"), "rgba(255,235,150,0.5)", i * 3.1);
        }
      } else {
        if (deco === "trees") {
          if (r > 0.35) drawTree(sx, gy, 1.9 + r * 1.0);
          else {
            ctx.fillStyle = "#b71c1c"; ctx.fillRect(sx, gy - 12, 10, 10);
            ctx.fillStyle = "#e53935"; ctx.fillRect(sx, gy - 12, 6, 6);
            ctx.fillStyle = "#2e7d32"; ctx.fillRect(sx + 3, gy - 5, 4, 5);
          }
        } else if (deco === "smallcity") {
          // Billboards are placed as spaced anchors only — a random spawn here
          // could land on top of one and overlap.
          if (r > 0.5) drawBuilding(sx, gy, 96 + r * 48, 128 + r * 96, "#5f5048", "#ffe082", i * 4.3);
          else {
            ctx.fillStyle = "#37474f"; ctx.fillRect(sx, gy - 29, 35, 29);   // dumpster
            ctx.fillStyle = "#455a64"; ctx.fillRect(sx, gy - 29, 12, 29);
            ctx.fillStyle = "#263238"; ctx.fillRect(sx - 2, gy - 33, 39, 6);
            ctx.fillStyle = "#1c262b"; ctx.fillRect(sx + 3, gy - 6, 6, 6); ctx.fillRect(sx + 26, gy - 6, 6, 6);
          }
        } else if (deco === "office") {
          if (r > 0.45) drawBuilding(sx, gy, 112 + r * 64, 176 + r * 128, "#6d4c41", "#ffe082", i * 2.7);
        } else if (deco === "city") {
          if (r > 0.4) drawBrickBuilding(sx, gy, r);
        } else if (deco === "wallstreet") {
          if (r > 0.5) drawNeonTower(sx, gy, r);
          else if (r < 0.08) drawRobot(sx, gy);
        } else if (deco === "flag") {
          if (r > 0.9) { ctx.fillStyle = "#fff"; ctx.fillRect(sx, gy - 380 - r * 128, 4, 4); }
        }
      }
    }
  }

  // ---- Era landmarks: guaranteed set pieces + prop timeline ----
  const zoneById = (id) => zones.find((z) => z.lvl.id === id);
  const at = (id, f) => { const z = zoneById(id); return z.start + (z.end - z.start) * f; };
  const mediaStart = zoneById("nyc-media").start;   // tiki drink appears
  const dropX = at("mediacom", 0.88);               // drink dropped, laptop appears
  const jpmcStart = zoneById("jpmc").start;         // laptop → AI orb
  // Set pieces at fixed world positions. Billboards live here (not in the random
  // spawner) so spacing is guaranteed and they can never overlap each other.
  const anchors = [
    { x: at("scranton", 0.38), draw: drawPaperCo },
    { x: at("scranton", 0.62), draw: drawBeetStand },
    { x: at("scranton", 0.82), draw: drawJello },
    { x: at("nyc-media", 0.20), draw: (sx, gy, t) => drawBillboard(sx, gy, "abinbev", t) },
    { x: at("nyc-media", 0.55), draw: (sx, gy, t) => drawTimesSquare(sx, gy, t) },
    { x: at("nyc-media", 0.88), draw: (sx, gy, t) => drawBillboard(sx, gy, "hilton", t) },
    { x: at("mediacom", 0.18), draw: (sx, gy, t) => drawBillboard(sx, gy, "dell", t) },
    { x: at("mediacom", 0.45), draw: (sx, gy, t) => drawBillboard(sx, gy, "stella", t) },
    { x: at("mediacom", 0.70), draw: (sx, gy, t) => drawBillboard(sx, gy, "generic", t) },
    { x: at("jpmc", 0.18), draw: drawBankFacade },
    { x: at("jpmc", 0.50), draw: (sx, gy) => drawHoloPanel(sx, gy - 210) },
    { x: at("jpmc", 0.64), draw: drawRobot },
  ];
  // Guard against future edits reintroducing an overlap: warn if any two set
  // pieces land closer than a billboard is wide.
  for (let i = 1; i < anchors.length; i++) {
    if (anchors[i].x - anchors[i - 1].x < 200) {
      console.warn("career-platformer: set pieces may overlap at world x", anchors[i].x);
    }
  }

  // Animated sky/flying elements per era
  function drawFliers(t, zoneId, gy, camX) {
    if (zoneId === "nyc-media" || zoneId === "mediacom") {
      // plane towing an ad banner
      const px = ((t * 88) % (W + 740)) - 545;
      const py = 112;
      ctx.fillStyle = "#cfd8dc"; ctx.fillRect(px, py, 42, 11);           // fuselage
      ctx.fillStyle = "#eceff1"; ctx.fillRect(px, py, 42, 5);
      ctx.fillStyle = "#b0bec5"; ctx.fillRect(px + 30, py - 10, 9, 11);  // tail
      ctx.fillStyle = "#90a4ae"; ctx.fillRect(px + 12, py + 10, 17, 5);  // wing
      ctx.fillStyle = "#37474f"; ctx.fillRect(px + 4, py + 2, 7, 5);     // cockpit
      ctx.fillStyle = "#78909c"; ctx.fillRect(px - 64, py + 4, 64, 3);   // tow line
      // banner text rotates between clients on each pass
      const BANNERS = [
        { txt: "AB INBEV", bg: "#8e1b1b", fg: "#ffe082" },
        { txt: "HILTON", bg: "#0d2f6b", fg: "#ffffff" },
        { txt: "DELL", bg: "#0b5c9e", fg: "#ffffff" },
        { txt: "YOUR AD HERE", bg: "#fff9c4", fg: "#c62828" },
      ];
      const ban = BANNERS[Math.floor(t / 14) % BANNERS.length];
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(px - 234, py - 8, 168, 32);
      ctx.fillStyle = ban.bg; ctx.fillRect(px - 232, py - 10, 168, 30);
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(px - 232, py - 10, 168, 7);
      ctx.fillStyle = ban.fg; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
      ctx.fillText(ban.txt, px - 148, py + 9);
    }
    if (zoneId === "twitter") {
      // the flock
      for (let i = 0; i < 9; i++) {
        const bx = ((t * (54 + i * 8) + i * 337) % (W + 160)) - 80;
        const by = 80 + (i % 4) * 60 + Math.sin(t * 2 + i * 1.7) * 14;
        const flap = Math.floor(t * 7 + i) % 2 === 0;
        ctx.fillStyle = "#1d9bf0";                                        // body
        ctx.fillRect(bx, by, 17, 8);
        ctx.fillRect(bx + 14, by - 5, 8, 7);                              // head
        ctx.fillStyle = "#0d7fd1";                                        // underside
        ctx.fillRect(bx, by + 5, 17, 3);
        ctx.fillStyle = "#4db5f5";                                        // wing
        ctx.fillRect(bx + (flap ? 3 : 1), by - (flap ? 8 : 3), 10, 8);
        ctx.fillStyle = "#e3f2fd"; ctx.fillRect(bx + 3, by + 4, 10, 3);
        ctx.fillStyle = "#ff8f00"; ctx.fillRect(bx + 22, by - 2, 5, 3);   // beak
        ctx.fillStyle = "#0b2b40"; ctx.fillRect(bx + 17, by - 3, 2, 2);   // eye
      }
    }
    if (zoneId === "jpmc" || zoneId === "finale") {
      // drones, world-anchored over the JPMC blocks
      for (let i = 0; i < 3; i++) {
        const dx = jpmcStart + 640 + i * 720 - camX;
        if (dx < -60 || dx > W + 60) continue;
        const dy = 134 + (i % 2) * 48 + Math.sin(t * 2.2 + i) * 10;
        ctx.fillStyle = "#455a64"; ctx.fillRect(dx, dy, 22, 8);
        ctx.fillStyle = "#607d8b"; ctx.fillRect(dx, dy, 22, 3);
        ctx.fillStyle = "#37474f"; ctx.fillRect(dx + 3, dy + 8, 4, 5); ctx.fillRect(dx + 15, dy + 8, 4, 5);
        ctx.fillStyle = "#90a4ae"; ctx.fillRect(dx - 7, dy - 5, 36, 3);   // rotor bar
        ctx.fillStyle = "rgba(200,220,235,0.45)";                          // blur discs
        ctx.fillRect(dx - 10, dy - 7, 15, 2); ctx.fillRect(dx + 20, dy - 7, 15, 2);
        ctx.fillStyle = Math.floor(t * 2 + i) % 2 ? "#ff1744" : "#00e5ff";
        ctx.fillRect(dx + 8, dy + 9, 6, 5);
      }
    }
  }

  // Hand props: tiki drink (media era) → laptop (tech era) → AI orb (JPMC on)
  function drawProps(c, probeX, t, gy, camX) {
    const handX = c.x + c.w - 8, handY = c.y + 96;
    if (probeX >= mediaStart && probeX < dropX) {
      ctx.fillStyle = "#bf360c"; ctx.fillRect(handX, handY - 14, 15, 20); // glass
      ctx.fillStyle = "#ff7043"; ctx.fillRect(handX, handY - 14, 11, 20);
      ctx.fillStyle = "#ffab91"; ctx.fillRect(handX + 2, handY - 12, 4, 16);
      ctx.fillStyle = "#eceff1"; ctx.fillRect(handX - 2, handY + 6, 19, 5); // base
      ctx.fillStyle = "#b0bec5"; ctx.fillRect(handX - 2, handY + 9, 19, 2);
      ctx.fillStyle = "#8d6e63"; ctx.fillRect(handX + 11, handY - 34, 3, 21); // stick
      ctx.fillStyle = "#ad1457"; ctx.fillRect(handX + 1, handY - 41, 23, 8);  // umbrella
      ctx.fillStyle = "#ec407a"; ctx.fillRect(handX + 1, handY - 41, 23, 5);
      ctx.fillStyle = "#f8bbd0"; ctx.fillRect(handX + 5, handY - 45, 15, 5);
      ctx.fillStyle = "#fce4ec"; ctx.fillRect(handX + 6, handY - 44, 6, 3);
      ctx.fillStyle = "#ffeb3b"; ctx.fillRect(handX + 15, handY - 18, 6, 6); // citrus wedge
    } else if (probeX >= dropX && probeX < jpmcStart) {
      const lx = c.x + c.w - 14, ly = c.y + 86;
      ctx.fillStyle = "#37474f"; ctx.fillRect(lx, ly - 24, 32, 25);        // lid
      ctx.fillStyle = "#546e7a"; ctx.fillRect(lx, ly - 24, 32, 3);
      ctx.fillStyle = "#0d47a1"; ctx.fillRect(lx + 3, ly - 21, 26, 19);    // screen
      ctx.fillStyle = "#b3e5fc"; ctx.fillRect(lx + 4, ly - 20, 24, 17);
      ctx.fillStyle = "#4fc3f7"; ctx.fillRect(lx + 6, ly - 17, 15, 2);
      ctx.fillRect(lx + 6, ly - 13, 19, 2); ctx.fillRect(lx + 6, ly - 9, 11, 2);
      ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(lx + 4, ly - 20, 7, 6);
      ctx.fillStyle = "#78909c"; ctx.fillRect(lx - 4, ly + 1, 40, 6);      // keyboard
      ctx.fillStyle = "#546e7a"; ctx.fillRect(lx - 4, ly + 5, 40, 3);
      ctx.fillStyle = "#455a64"; ctx.fillRect(lx + 10, ly + 2, 12, 2);
    } else if (probeX >= jpmcStart) {
      const ox = c.x + c.w + 12, oy = c.y + 40 + Math.sin(t * 2.5) * 5;
      ctx.fillStyle = "rgba(0,229,255,0.12)"; ctx.fillRect(ox - 12, oy - 12, 40, 40);
      ctx.fillStyle = "rgba(0,229,255,0.25)"; ctx.fillRect(ox - 6, oy - 6, 28, 28);
      ctx.fillStyle = "rgba(0,229,255,0.55)"; ctx.fillRect(ox - 2, oy - 2, 20, 20);
      ctx.fillStyle = "#00e5ff"; ctx.fillRect(ox + 2, oy + 2, 12, 12);
      ctx.fillStyle = "#84ffff"; ctx.fillRect(ox + 4, oy + 4, 8, 8);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(ox + 4, oy + 4, 4, 4);
      for (let k = 0; k < 3; k++) {                                        // orbiting sparks
        const sa = t * 3 + k * 2.1;
        ctx.fillStyle = "#84ffff";
        ctx.fillRect(ox + 8 + Math.cos(sa) * 22, oy + 8 + Math.sin(sa) * 14, 4, 4);
      }
    }
    // the dropped drink stays where it fell
    if (probeX >= dropX) {
      const sx = dropX - camX;
      if (sx > -60 && sx < W + 60) {
        ctx.fillStyle = "rgba(255,112,67,0.55)"; ctx.fillRect(sx - 10, gy - 6, 40, 5);
        ctx.fillStyle = "rgba(255,171,145,0.4)"; ctx.fillRect(sx - 6, gy - 8, 24, 3);
        ctx.fillStyle = "#bf360c"; ctx.fillRect(sx + 12, gy - 17, 22, 12);   // tipped glass
        ctx.fillStyle = "#ff7043"; ctx.fillRect(sx + 12, gy - 17, 22, 7);
        ctx.fillStyle = "#eceff1"; ctx.fillRect(sx + 32, gy - 19, 6, 15);
        ctx.fillStyle = "#8d6e63"; ctx.fillRect(sx + 34, gy - 8, 17, 4);     // umbrella stick
        ctx.fillStyle = "#ad1457"; ctx.fillRect(sx + 40, gy - 16, 17, 9);
        ctx.fillStyle = "#ec407a"; ctx.fillRect(sx + 40, gy - 16, 17, 6);
      }
    }
  }

  // ---- Scroll & animation state ----
  let camX = 0;
  let lastCamX = 0;
  let walkPhase = 0;
  let moving = 0; // decays after scroll stops

  // Piecewise map: each narration section's document range → its world zone,
  // so the level on canvas always matches the card being read.
  let docMap = []; // [{doc, world}] breakpoints, monotonically increasing
  function computeMap() {
    const secs = [...document.querySelectorAll(".level-section")];
    if (secs.length !== zones.length) return;
    const vh = window.innerHeight;
    docMap = secs.map((el, i) => ({
      doc: Math.max(0, el.offsetTop - vh * 0.25),
      world: zones[i].start,
    }));
    const maxScroll = document.documentElement.scrollHeight - vh;
    docMap.push({ doc: maxScroll, world: WORLD_LEN - W * 0.8 });
  }

  function updateScroll() {
    const y = window.scrollY;
    if (docMap.length < 2) { camX = 0; return; }
    if (y <= docMap[0].doc) { camX = 0; return; }
    for (let i = 0; i < docMap.length - 1; i++) {
      const a = docMap[i], b = docMap[i + 1];
      if (y >= a.doc && y < b.doc) {
        const t = b.doc > a.doc ? (y - a.doc) / (b.doc - a.doc) : 1;
        camX = a.world + t * (b.world - a.world);
        return;
      }
    }
    camX = WORLD_LEN - W * 0.8;
  }
  window.addEventListener("scroll", updateScroll, { passive: true });

  function resize() {
    const aspect = window.innerWidth / window.innerHeight;
    H = INTERNAL_H;
    W = Math.round(H * aspect);
    canvas.width = W;
    canvas.height = H;
    scale = window.innerHeight / H;
    updateScroll();
  }
  window.addEventListener("resize", () => { resize(); computeMap(); updateScroll(); });
  resize();

  // Ground line. On narrow/portrait screens the narration card has to be
  // centered rather than beside the character, so the ground drops lower and the
  // character stands further down the screen, clearing the card above it.
  function groundY() {
    const portrait = window.innerWidth / window.innerHeight < 0.85;
    return Math.round(H * (portrait ? 0.92 : 0.84));
  }

  // ---- Character position (screen space) ----
  function charRect() {
    const gy = groundY();
    const cw = SPRITE_W * PX, chh = SPRITE_ROWS * PX;
    const cx = Math.round(W * 0.32) - cw / 2;
    const bob = moving > 0.05 ? Math.round(Math.sin(walkPhase * 2) * 3) : 0;
    return { x: cx, y: gy - chh + bob, w: cw, h: chh, gy };
  }

  // ---- Main render loop ----
  function render(tms) {
    const t = tms / 1000;
    const gy = groundY();

    // camera movement → walk animation
    const d = camX - lastCamX;
    lastCamX = camX;
    if (Math.abs(d) > 0.1) moving = 1;
    else moving *= 0.9;
    walkPhase += Math.abs(d) * 0.065 + (moving > 0.05 ? 0.05 : 0);

    // sky
    const probe = camX + W * 0.32;
    const skyTop = themeColor(probe, "skyTop");
    const skyBottom = themeColor(probe, "skyBottom");
    const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, gy);
    // dither bands — the 16-bit trick that keeps gradients from looking flat
    for (let b = 0; b < 7; b++) {
      const by = Math.round(gy * (0.30 + b * 0.075));
      ctx.fillStyle = b % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.035)";
      for (let dx = (b % 2) * 8; dx < W; dx += 16) ctx.fillRect(dx, by, 8, 5);
    }

    // far layer, then atmospheric haze pushes it into the distance
    drawDecorations(camX, gy, 0.45, "far");
    ctx.fillStyle = skyBottom;          // sky-colored wash = aerial perspective
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, 0, W, gy);
    ctx.globalAlpha = 1;

    // sun / moon with glow — drawn after the haze so it stays crisp
    const finale = zoneAt(probe).lvl.id === "finale";
    const sunX = W - 140, sunY = 62;
    ctx.fillStyle = finale ? "rgba(245,243,206,0.16)" : "rgba(255,238,120,0.22)";
    ctx.fillRect(sunX - 12, sunY - 12, 68, 68);
    ctx.fillStyle = finale ? "rgba(245,243,206,0.34)" : "rgba(255,238,120,0.42)";
    ctx.fillRect(sunX - 5, sunY - 5, 54, 54);
    ctx.fillStyle = finale ? "#eceabf" : "#ffe95e";
    ctx.fillRect(sunX, sunY, 44, 44);
    ctx.fillStyle = finale ? "#f7f5dc" : "#fff8b0";
    ctx.fillRect(sunX + 4, sunY + 4, 18, 18);

    // clouds (slow parallax) — in front of the haze, so they read as near sky
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 640 + 90 - camX * 0.15) % (W + 500) + W + 500) % (W + 500) - 250;
      drawCloud(cx, 70 + (i % 3) * 54, 0.9 + (i % 2) * 0.5);
    }

    drawFliers(t, zoneAt(probe).lvl.id, gy, camX);
    drawDecorations(camX, gy, 1.0, "near");
    for (const a of anchors) {
      const ax = a.x - camX;
      if (ax > -240 && ax < W + 240) a.draw(ax, gy, t);
    }

    // signposts at level starts + flagpole at finale
    for (const z of zones) {
      const sx = z.start + 160 - camX;
      if (sx > -220 && sx < W + 220) {
        if (z.lvl.id === "finale") drawFlagpole(sx, gy);
        else drawSign(sx, gy, z.lvl.world);
      }
    }

    // ground: top band, body, texture
    ctx.fillStyle = themeColor(probe, "ground");
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = themeColor(probe, "groundTop");
    ctx.fillRect(0, gy, W, 12);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fillRect(0, gy, W, 3);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, gy + 12, W, 4);
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (let gx = -(camX % 42); gx < W; gx += 42) ctx.fillRect(gx, gy + 24, 21, 6);
    ctx.fillStyle = "rgba(0,0,0,0.1)";
    for (let gx = -((camX + 15) % 64); gx < W; gx += 64) ctx.fillRect(gx, gy + 44, 10, 5);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let gx = -((camX + 33) % 88); gx < W; gx += 88) ctx.fillRect(gx, gy + 34, 7, 3);
    if (zoneAt(probe).lvl.theme.deco === "trees") {
      for (let gx = -((camX + 21) % 96); gx < W; gx += 96) drawGrassTuft(gx, gy + 2);
    }

    // character
    const c = charRect();
    ctx.fillStyle = "rgba(0,0,0,0.22)";                        // contact shadow
    ctx.fillRect(c.x + 6, gy - 3, c.w - 12, 6);
    const legs = moving > 0.05 ? (Math.floor(walkPhase) % 2 === 0 ? LEGS_A : LEGS_B) : LEGS_IDLE;
    drawSprite([...HEAD, ...TORSO, ...legs], c.x, c.y);
    drawProps(c, probe, t, gy, camX);

    // speech hint above character (until first chat open)
    if (!window.__chatOpened) {
      const bump = Math.sin(t * 3) * 4;
      ctx.fillStyle = "rgba(20,20,28,0.9)";
      ctx.fillRect(c.x - 14, c.y - 44 + bump, 104, 32);
      ctx.fillStyle = "rgba(255,255,255,0.96)";
      ctx.fillRect(c.x - 11, c.y - 41 + bump, 98, 26);
      ctx.fillRect(c.x + 28, c.y - 15 + bump, 12, 8);
      ctx.fillStyle = "#12121a";
      ctx.font = "bold 17px monospace";
      ctx.textAlign = "left";
      ctx.fillText("chat!", c.x + 6, c.y - 22 + bump);
    }

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // ---- Click / hover on character ----
  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  }
  function overChar(p) {
    const c = charRect();
    const pad = 14;
    return p.x >= c.x - pad && p.x <= c.x + c.w + pad && p.y >= c.y - pad && p.y <= c.y + c.h + pad;
  }
  canvas.addEventListener("mousemove", (e) => {
    canvas.classList.toggle("over-character", overChar(canvasPoint(e)));
  });
  canvas.addEventListener("click", (e) => {
    if (overChar(canvasPoint(e))) {
      window.dispatchEvent(new CustomEvent("open-chat"));
    }
  });

  // ---- Build narration sections from CAREER data ----
  const story = document.getElementById("story");
  const resumeSection = document.getElementById("resume");
  for (const lvl of CAREER.levels) {
    const sec = document.createElement("section");
    sec.className = "level-section";
    sec.dataset.level = lvl.id;
    sec.style.minHeight = `${Math.round(lvl.span * 800)}vh`; // pacing follows level span
    const facts = lvl.facts.map((f) => `<span class="fact">★ ${f}</span>`).join("");
    sec.innerHTML = `
      <div class="card">
        <div class="world-tag">${lvl.world}</div>
        <h2>${lvl.title}</h2>
        <div class="role">${lvl.role}</div>
        ${lvl.years ? `<div class="years">${lvl.years}</div>` : ""}
        ${lvl.narration.map((p) => `<p>${p}</p>`).join("")}
        ${facts ? `<div class="facts">${facts}</div>` : ""}
      </div>`;
    story.insertBefore(sec, resumeSection);
  }

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.target.classList.toggle("visible", en.isIntersecting)),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".card").forEach((c) => observer.observe(c));

  // ---- Current level tracking (HUD + chat context) ----
  const hudWorld = document.getElementById("hud-world");
  const esc = (s) => s.replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Split so narrow screens can drop the title and keep just "WORLD 1-3" —
  // the title is already the card heading directly below.
  const hudLabel = (lvl) =>
    `<span class="w-num">${esc(lvl.world)}</span>` +
    `<span class="w-title"> · ${esc(lvl.title.toUpperCase())}</span>`;
  window.currentLevel = CAREER.levels[0];
  setInterval(() => {
    const z = zoneAt(camX + W * 0.32);
    if (z.lvl !== window.currentLevel) {
      window.currentLevel = z.lvl;
      hudWorld.innerHTML = hudLabel(z.lvl);
      window.dispatchEvent(new CustomEvent("level-change", { detail: z.lvl }));
    }
  }, 200);
  hudWorld.innerHTML = hudLabel(CAREER.levels[0]);

  // Sections now exist (and fonts may reflow the page) — build the scroll→world map
  computeMap();
  updateScroll();
  window.addEventListener("load", () => { computeMap(); updateScroll(); });
})();
