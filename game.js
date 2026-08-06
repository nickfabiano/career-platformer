/* Scroll-driven pixel platformer — 16-bit remaster.
   Scroll position = world position. Internal low-res canvas scaled up with
   image-rendering: pixelated; higher internal res + bigger art than v1. */
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const INTERNAL_H = 400;          // internal pixel height; width follows aspect
  const WORLD_LEN = 10500;         // world length in internal px
  let W = 711, H = INTERNAL_H, scale = 1;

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
  const BLEND = 400;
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

  // ---- Character sprite: Nick, 16-bit edition ----
  // Dark side-swept hair with highlight, round glasses with tinted lenses,
  // dark blazer with lapels over a cream tee, dark pants, black shoes.
  const PALETTE = {
    H: "#3a2a1e", // hair
    h: "#55402e", // hair highlight
    S: "#f5d3b3", // skin
    s: "#dbb08d", // skin shade
    G: "#23232b", // glasses frames
    L: "#7f95a3", // lens tint
    J: "#16161f", // blazer
    j: "#262636", // blazer lapel
    W: "#f4efe6", // cream tee
    w: "#ddd6c7", // tee shade
    N: "#2c2c38", // pants
    K: "#111111", // shoes
  };
  const HEAD = [
    "......HHHHHH......",
    ".....HHHHHHHH.....",
    "....HHHHHHHHHH....",
    "....HHhhHHHHHH....",
    "....HSSSSSSSSH....",
    "....SSSSSSSSSS....",
    "...GGGGGSSGGGGG...",
    "...GLLLGSSGLLLG...",
    "....SSSSSSSSSS....",
    "....SSsSSSSsSS....",
    "....sSSSSSSSSs....",
    ".....sSSSSSSs.....",
    "......SSSSSS......",
  ];
  const TORSO = [
    "....JJWWWWWWJJ....",
    "...JJJWWWWWWJJJ...",
    "..JJjJWWWWWWJjJJ..",
    "..JJjJWWWWWWJjJJ..",
    "..JJJJWWWWWWJJJJ..",
    "..SJJJWWwWWWJJJS..",
    "..SJJJWWWWWWJJJS..",
    "...JJJWwwWWWJJJ...",
    "...JJJWWWWWWJJJ...",
    "....JJNNNNNNJJ....",
    "....NNNNNNNNNN....",
    "....NNNNNNNNNN....",
  ];
  const LEGS_A = [
    "....NNNN..NNNN....",
    "....NNN....NNN....",
    "...NNNN....NNNN...",
    "...NNN......NNN...",
    "..KKKK......KKKK..",
    ".KKKKK......KKKKK.",
  ];
  const LEGS_B = [
    ".....NNNNNNNN.....",
    ".....NNNNNNNN.....",
    ".....NNN..NNN.....",
    "....NNNN..NNN.....",
    "...KKKK...KKKK....",
    "...KKKK...KKKK....",
  ];
  const LEGS_IDLE = [
    ".....NNNNNNNN.....",
    ".....NNN..NNN.....",
    ".....NNN..NNN.....",
    ".....NNN..NNN.....",
    ".....KKK..KKK.....",
    "....KKKK..KKKK....",
  ];
  const SPRITE_W = 18, SPRITE_ROWS = 31, PX = 3; // 54x93 internal px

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

  // ---- Scenery painters (16-bit: outlines, shading, texture) ----
  function drawCloud(x, y, s) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(x, y, 46 * s, 12 * s);
    ctx.fillRect(x + 8 * s, y - 7 * s, 28 * s, 8 * s);
    ctx.fillRect(x + 16 * s, y - 12 * s, 14 * s, 6 * s);
    ctx.fillStyle = "rgba(200,220,235,0.6)";
    ctx.fillRect(x + 2 * s, y + 9 * s, 42 * s, 3 * s);
  }
  function drawTree(x, gy, s) {
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(x - 3 * s, gy - 24 * s, 6 * s, 24 * s);
    ctx.fillStyle = "#4e342e";
    ctx.fillRect(x - 3 * s, gy - 24 * s, 2 * s, 24 * s);
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(x - 15 * s, gy - 42 * s, 30 * s, 20 * s);
    ctx.fillRect(x - 10 * s, gy - 52 * s, 20 * s, 13 * s);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(x - 10 * s, gy - 50 * s, 8 * s, 6 * s);
    ctx.fillRect(x - 13 * s, gy - 40 * s, 10 * s, 5 * s);
  }
  function drawBuilding(x, gy, w, h, base, windows) {
    ctx.fillStyle = base;
    ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(x + w - 6, gy - h, 6, h);       // side shade
    ctx.fillRect(x, gy - h, w, 4);               // roofline
    ctx.fillStyle = windows;
    for (let wy = gy - h + 9; wy < gy - 12; wy += 16) {
      for (let wx = x + 6; wx < x + w - 9; wx += 14) {
        ctx.fillRect(wx, wy, 7, 9);
      }
    }
  }
  // --- Scranton easter eggs (a certain paper company sends its regards) ---
  function drawPaperCo(x, gy) {
    ctx.fillStyle = "#9e9e9e"; ctx.fillRect(x - 38, gy - 68, 76, 68);
    ctx.fillStyle = "#757575"; ctx.fillRect(x - 38, gy - 68, 76, 5);
    ctx.fillStyle = "#8a8a8a"; ctx.fillRect(x + 30, gy - 68, 8, 68);
    ctx.fillStyle = "#bbdefb";
    for (let wy = gy - 56; wy < gy - 16; wy += 14)
      for (let wx = x - 30; wx < x + 26; wx += 15) ctx.fillRect(wx, wy, 9, 9);
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 8, gy - 14, 16, 14); // door
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 34, gy - 84, 68, 15);
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 34, gy - 84, 68, 2);
    ctx.fillStyle = "#1a237e"; ctx.font = "10px monospace"; ctx.textAlign = "center";
    ctx.fillText("PAPER CO.", x, gy - 73);
  }
  function drawBeetStand(x, gy) {
    ctx.fillStyle = "#795548"; ctx.fillRect(x - 20, gy - 24, 40, 24);   // stall
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 20, gy - 24, 40, 3);
    for (let i = 0; i < 5; i++) {                                       // awning stripes
      ctx.fillStyle = i % 2 ? "#ffffff" : "#c62828";
      ctx.fillRect(x - 20 + i * 8, gy - 30, 8, 6);
    }
    ctx.fillStyle = "#b71c1c";
    for (let i = 0; i < 5; i++) ctx.fillRect(x - 16 + i * 7, gy - 21, 5, 5); // beets
    ctx.fillStyle = "#33691e";
    for (let i = 0; i < 5; i++) ctx.fillRect(x - 15 + i * 7, gy - 23, 3, 2); // beet greens
    ctx.fillStyle = "#ffecb3"; ctx.fillRect(x - 24, gy - 46, 48, 13);
    ctx.fillStyle = "#4e342e"; ctx.font = "10px monospace"; ctx.textAlign = "center";
    ctx.fillText("BEETS", x, gy - 36);
  }
  function drawJello(x, gy) {
    ctx.fillStyle = "rgba(255,167,38,0.7)"; ctx.fillRect(x - 10, gy - 16, 20, 16);
    ctx.fillStyle = "rgba(255,213,130,0.8)"; ctx.fillRect(x - 8, gy - 14, 6, 4); // glossy
    ctx.fillStyle = "#78909c"; ctx.fillRect(x - 6, gy - 12, 12, 6);              // stapler
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 6, gy - 12, 12, 2);
  }
  // --- Media-era props ---
  function drawBillboard(x, gy, r) {
    ctx.fillStyle = "#4e342e";
    ctx.fillRect(x - 26, gy - 56, 6, 56); ctx.fillRect(x + 20, gy - 56, 6, 56);
    ctx.fillStyle = "#eceff1"; ctx.fillRect(x - 44, gy - 92, 88, 40);
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - 44, gy - 92, 88, 4);
    ctx.fillStyle = "#ffd54f";                                           // top lights
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 34 + i * 22, gy - 96, 4, 4);
    ctx.font = "10px monospace"; ctx.textAlign = "center";
    if (r < 0.5) {
      ctx.fillStyle = "#d32f2f";
      ctx.fillText("YOUR AD", x, gy - 76);
      ctx.fillText("HERE", x, gy - 63);
    } else {
      ctx.fillStyle = "#1565c0"; ctx.fillText("BUY!", x, gy - 78);
      ctx.fillStyle = "#f9a825"; ctx.fillRect(x - 18, gy - 72, 36, 10);
      ctx.fillStyle = "#e65100"; ctx.fillRect(x - 18, gy - 72, 36, 2);
    }
  }
  // --- West Chelsea / Meatpacking brick low-rise (Twitter era) ---
  function drawBrickBuilding(x, gy, r) {
    const w = 70 + r * 28, h = 90 + r * 56;
    const wall = r > 0.7 ? "#7b4a35" : "#8d5b42";
    ctx.fillStyle = wall; ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.18)";                                  // brick courses
    for (let by = gy - h + 8; by < gy; by += 8) ctx.fillRect(x, by, w, 1);
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 2, gy - h, w + 4, 5);    // cornice
    ctx.fillStyle = "#ffe0b2";
    for (let wy = gy - h + 12; wy < gy - 16; wy += 18)
      for (let wx = x + 7; wx < x + w - 10; wx += 16) {
        ctx.fillRect(wx, wy, 8, 12);
        ctx.fillStyle = "#8d6e63"; ctx.fillRect(wx - 1, wy - 2, 10, 2);  // lintel
        ctx.fillStyle = "#ffe0b2";
      }
    ctx.fillStyle = "rgba(20,20,20,0.6)";                                // fire escape
    for (let wy = gy - h + 10; wy < gy - 20; wy += 18) {
      ctx.fillRect(x + 4, wy + 12, w * 0.45, 2);
      ctx.fillRect(x + 4, wy + 4, 2, 10);
    }
    if (r > 0.55) {                                                      // water tower
      ctx.fillStyle = "#4e342e"; ctx.fillRect(x + w - 30, gy - h - 26, 22, 18);
      ctx.fillStyle = "#3e2723";
      ctx.fillRect(x + w - 32, gy - h - 30, 26, 5);                      // conical top base
      ctx.fillRect(x + w - 28, gy - h - 8, 3, 8); ctx.fillRect(x + w - 13, gy - h - 8, 3, 8);
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(x + w - 14, gy - h - 26, 6, 18);
    }
  }
  // --- Wall Street + AI era (JPMC) ---
  function drawBankFacade(x, gy) {
    ctx.fillStyle = "#b0bec5"; ctx.fillRect(x - 52, gy - 10, 104, 10);   // steps
    ctx.fillStyle = "#cfd8dc"; ctx.fillRect(x - 48, gy - 80, 96, 70);
    ctx.fillStyle = "#eceff1";
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x - 40 + i * 18, gy - 70, 9, 60);                     // columns
      ctx.fillStyle = "#b0bec5"; ctx.fillRect(x - 40 + i * 18 + 7, gy - 70, 2, 60);
      ctx.fillStyle = "#eceff1";
    }
    ctx.fillStyle = "#b0bec5";
    ctx.beginPath(); ctx.moveTo(x - 54, gy - 80); ctx.lineTo(x, gy - 104); ctx.lineTo(x + 54, gy - 80); ctx.fill();
    ctx.fillStyle = "#78909c";
    ctx.beginPath(); ctx.moveTo(x - 44, gy - 82); ctx.lineTo(x, gy - 100); ctx.lineTo(x + 44, gy - 82); ctx.fill();
    ctx.fillStyle = "#eceff1"; ctx.font = "12px monospace"; ctx.textAlign = "center";
    ctx.fillText("$", x, gy - 86);
  }
  function drawNeonTower(x, gy, r) {
    const w = 52 + r * 28, h = 140 + r * 110;
    ctx.fillStyle = "#1c1c2e"; ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(x + w - 8, gy - h, 8, h);
    ctx.fillStyle = "rgba(120,180,255,0.35)";
    for (let wy = gy - h + 8; wy < gy - 10; wy += 16)
      for (let wx = x + 6; wx < x + w - 9; wx += 15) ctx.fillRect(wx, wy, 8, 10);
    ctx.fillStyle = "#00e5ff";                                           // neon circuits
    const cx1 = x + 5 + Math.floor(r * (w - 14));
    ctx.fillRect(cx1, gy - h, 2, h);
    for (let ny = gy - h + 14; ny < gy; ny += 30) ctx.fillRect(cx1 - 2, ny, 6, 5);
    const cx2 = x + 5 + Math.floor(((r * 7) % 1) * (w - 14));
    ctx.fillStyle = "rgba(0,229,255,0.45)"; ctx.fillRect(cx2, gy - h + 20, 1, h - 20);
    if (r > 0.5) {                                                       // stock ticker band
      ctx.fillStyle = "#0d0d17"; ctx.fillRect(x - 2, gy - h + 24, w + 4, 11);
      ctx.fillStyle = "#ffd600";
      for (let tx = x + 2; tx < x + w - 5; tx += 10) ctx.fillRect(tx, gy - h + 28, 6, 3);
      ctx.fillStyle = "#00e676"; ctx.fillRect(x + 4, gy - h + 27, 3, 5);
    }
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x + w / 2 - 1, gy - h - 14, 2, 14); // antenna
    ctx.fillStyle = "#ff1744"; ctx.fillRect(x + w / 2 - 2, gy - h - 16, 4, 3);
  }
  function drawHoloPanel(x, y) {
    ctx.fillStyle = "rgba(0,229,255,0.15)"; ctx.fillRect(x, y, 40, 28);
    ctx.fillStyle = "rgba(0,229,255,0.35)";                              // scanlines
    for (let sy = y + 3; sy < y + 28; sy += 6) ctx.fillRect(x, sy, 40, 1);
    ctx.fillStyle = "rgba(0,229,255,0.85)";                              // rising chart
    ctx.fillRect(x + 5, y + 19, 6, 6); ctx.fillRect(x + 14, y + 13, 6, 12);
    ctx.fillRect(x + 23, y + 7, 6, 18); ctx.fillRect(x + 32, y + 3, 6, 22);
  }
  function drawRobot(x, gy) {
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 8, gy - 20, 16, 13);     // body
    ctx.fillStyle = "#78909c"; ctx.fillRect(x - 8, gy - 20, 16, 3);
    ctx.fillStyle = "#b0bec5"; ctx.fillRect(x - 6, gy - 28, 12, 8);      // head
    ctx.fillStyle = "#00e5ff"; ctx.fillRect(x - 4, gy - 26, 3, 3); ctx.fillRect(x + 1, gy - 26, 3, 3);
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 1, gy - 32, 2, 4);       // antenna
    ctx.fillStyle = "#ff1744"; ctx.fillRect(x - 2, gy - 34, 4, 3);
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - 9, gy - 7, 18, 7);       // treads
    ctx.fillStyle = "#263238";
    for (let tx = x - 8; tx < x + 8; tx += 4) ctx.fillRect(tx, gy - 5, 2, 3);
  }
  function drawSign(x, gy, label) {
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 3, gy - 40, 6, 40);
    ctx.fillStyle = "#4e342e"; ctx.fillRect(x - 3, gy - 40, 2, 40);
    ctx.fillStyle = "#8d6e63"; ctx.fillRect(x - 48, gy - 66, 96, 26);
    ctx.fillStyle = "#5d4037"; ctx.fillRect(x - 48, gy - 66, 96, 3);
    ctx.fillStyle = "#3e2723"; ctx.fillRect(x - 48, gy - 43, 96, 3);
    ctx.fillStyle = "#fff8e1"; ctx.font = "10px monospace"; ctx.textAlign = "center";
    ctx.fillText(label, x, gy - 50);
  }
  function drawFlagpole(x, gy) {
    ctx.fillStyle = "#cfd8dc"; ctx.fillRect(x, gy - 150, 5, 150);
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x, gy - 150, 2, 150);
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.moveTo(x + 5, gy - 150);
    ctx.lineTo(x + 48, gy - 136);
    ctx.lineTo(x + 5, gy - 122);
    ctx.fill();
    ctx.fillStyle = "#ffab00"; ctx.fillRect(x - 3, gy - 157, 11, 7);
  }

  // Deco spawner: deterministic objects, styled per zone
  function drawDecorations(camX, gy, parallax, layer) {
    const step = layer === "far" ? 150 : 230;
    const off = camX * parallax;
    const first = Math.floor((off - 160) / step);
    const last = Math.ceil((off + W + 160) / step);
    for (let i = first; i <= last; i++) {
      const worldX = i * step;
      const trueWorld = worldX / parallax;
      if (trueWorld < 0 || trueWorld > WORLD_LEN) continue;
      const z = zoneAt(Math.min(trueWorld, WORLD_LEN - 1));
      const deco = z.lvl.theme.deco;
      const sx = worldX - off;
      const r = rnd(i * 7 + (layer === "far" ? 1000 : 0));
      if (layer === "far") {
        ctx.globalAlpha = 0.55;
        if (deco === "trees") {
          if (r > 0.4) drawTree(sx, gy, 1.1 + r * 0.6);
        } else if (deco === "flag") {
          if (r > 0.8) { ctx.fillStyle = "#ffffff22"; ctx.fillRect(sx, gy - 220 - r * 100, 3, 3); }
        } else {
          drawBuilding(sx, gy, 44 + r * 36, 80 + r * 110, themeColor(z.start + 10, "far"), "rgba(255,235,120,0.35)");
        }
        ctx.globalAlpha = 1;
      } else {
        if (deco === "trees") {
          if (r > 0.35) drawTree(sx, gy, 1.6 + r * 0.9);
          else {
            ctx.fillStyle = "#c62828"; ctx.fillRect(sx, gy - 7, 7, 7);
            ctx.fillStyle = "#2e7d32"; ctx.fillRect(sx + 2, gy - 3, 3, 3);
          }
        } else if (deco === "smallcity") {
          if (r > 0.85) drawBillboard(sx, gy, r * 2 - 1.4);
          else if (r > 0.5) drawBuilding(sx, gy, 60 + r * 30, 80 + r * 60, "#5f5048", "#ffe082");
          else {
            ctx.fillStyle = "#37474f"; ctx.fillRect(sx, gy - 18, 22, 18); // dumpsters :)
            ctx.fillStyle = "#263238"; ctx.fillRect(sx, gy - 20, 22, 4);
          }
        } else if (deco === "office") {
          if (r > 0.88) drawBillboard(sx, gy, r * 4 % 1);
          else if (r > 0.45) drawBuilding(sx, gy, 70 + r * 40, 110 + r * 80, "#6d4c41", "#ffe082");
        } else if (deco === "city") {
          if (r > 0.4) drawBrickBuilding(sx, gy, r);
        } else if (deco === "wallstreet") {
          if (r > 0.5) drawNeonTower(sx, gy, r);
          else if (r < 0.08) drawRobot(sx, gy);
        } else if (deco === "flag") {
          if (r > 0.9) { ctx.fillStyle = "#fff"; ctx.fillRect(sx, gy - 240 - r * 80, 3, 3); }
        }
      }
    }
  }

  // ---- Era landmarks: guaranteed set pieces + prop timeline ----
  const zoneById = (id) => zones.find((z) => z.lvl.id === id);
  const at = (id, f) => { const z = zoneById(id); return z.start + (z.end - z.start) * f; };
  const mediaStart = zoneById("nyc-media").start;   // tiki drink appears
  const dropX = at("mediacom", 0.75);               // drink dropped, laptop appears
  const jpmcStart = zoneById("jpmc").start;         // laptop → AI orb
  const anchors = [
    { x: at("scranton", 0.38), draw: drawPaperCo },
    { x: at("scranton", 0.62), draw: drawBeetStand },
    { x: at("scranton", 0.82), draw: drawJello },
    { x: at("nyc-media", 0.30), draw: (sx, gy) => drawBillboard(sx, gy, 0.3) },
    { x: at("nyc-media", 0.72), draw: (sx, gy) => drawBillboard(sx, gy, 0.8) },
    { x: at("mediacom", 0.30), draw: (sx, gy) => drawBillboard(sx, gy, 0.4) },
    { x: at("jpmc", 0.18), draw: drawBankFacade },
    { x: at("jpmc", 0.50), draw: (sx, gy) => drawHoloPanel(sx, gy - 120) },
    { x: at("jpmc", 0.64), draw: drawRobot },
  ];

  // Animated sky/flying elements per era
  function drawFliers(t, zoneId, gy) {
    if (zoneId === "nyc-media" || zoneId === "mediacom") {
      // plane towing an ad banner
      const px = ((t * 55) % (W + 460)) - 340;
      const py = 70;
      ctx.fillStyle = "#eceff1"; ctx.fillRect(px, py, 26, 7);
      ctx.fillRect(px + 19, py - 6, 6, 6);
      ctx.fillStyle = "#b0bec5"; ctx.fillRect(px + 8, py + 6, 10, 3);
      ctx.fillStyle = "#78909c"; ctx.fillRect(px - 40, py + 2, 40, 2);
      ctx.fillStyle = "#fff9c4"; ctx.fillRect(px - 144, py - 5, 104, 17);
      ctx.fillStyle = "#e0d9a0"; ctx.fillRect(px - 144, py + 10, 104, 2);
      ctx.fillStyle = "#c62828"; ctx.font = "9px monospace"; ctx.textAlign = "center";
      ctx.fillText("YOUR AD HERE", px - 92, py + 7);
    }
    if (zoneId === "twitter") {
      // the flock
      for (let i = 0; i < 8; i++) {
        const bx = ((t * (34 + i * 5) + i * 211) % (W + 100)) - 50;
        const by = 50 + (i % 4) * 38 + Math.sin(t * 2 + i * 1.7) * 9;
        const flap = Math.floor(t * 7 + i) % 2 === 0;
        ctx.fillStyle = "#1d9bf0";
        ctx.fillRect(bx, by, 11, 5);
        ctx.fillRect(bx + 9, by - 3, 5, 4);
        ctx.fillRect(bx + (flap ? 2 : 0), by - (flap ? 5 : 2), 6, 5);
        ctx.fillStyle = "#e3f2fd"; ctx.fillRect(bx + 2, by + 3, 7, 2);
        ctx.fillStyle = "#ff8f00"; ctx.fillRect(bx + 14, by - 1, 3, 2);
      }
    }
    if (zoneId === "jpmc" || zoneId === "finale") {
      // drones, world-anchored over the JPMC blocks
      for (let i = 0; i < 3; i++) {
        const dx = jpmcStart + 400 + i * 450 - camX;
        if (dx < -40 || dx > W + 40) continue;
        const dy = 84 + (i % 2) * 30 + Math.sin(t * 2.2 + i) * 6;
        ctx.fillStyle = "#37474f"; ctx.fillRect(dx, dy, 14, 5);
        ctx.fillStyle = "#263238"; ctx.fillRect(dx + 2, dy + 5, 3, 3); ctx.fillRect(dx + 9, dy + 5, 3, 3);
        ctx.fillStyle = "#90a4ae"; ctx.fillRect(dx - 4, dy - 3, 22, 2);
        ctx.fillStyle = Math.floor(t * 2 + i) % 2 ? "#ff1744" : "#00e5ff";
        ctx.fillRect(dx + 5, dy + 6, 4, 3);
      }
    }
  }

  // Hand props: tiki drink (media era) → laptop (tech era) → AI orb (JPMC on)
  function drawProps(c, probeX, t, gy) {
    const handX = c.x + c.w - 4, handY = c.y + 56;
    if (probeX >= mediaStart && probeX < dropX) {
      // tiki drink with umbrella
      ctx.fillStyle = "#ff7043"; ctx.fillRect(handX, handY - 8, 8, 11);
      ctx.fillStyle = "#ffab91"; ctx.fillRect(handX + 1, handY - 7, 2, 9);
      ctx.fillStyle = "#eceff1"; ctx.fillRect(handX - 1, handY + 3, 10, 3);
      ctx.fillStyle = "#8d6e63"; ctx.fillRect(handX + 6, handY - 18, 2, 11);   // stick
      ctx.fillStyle = "#ec407a"; ctx.fillRect(handX + 1, handY - 22, 12, 4);   // umbrella
      ctx.fillRect(handX + 3, handY - 25, 8, 3);
      ctx.fillStyle = "#f8bbd0"; ctx.fillRect(handX + 3, handY - 22, 3, 2);
    } else if (probeX >= dropX && probeX < jpmcStart) {
      // laptop, held in front
      const lx = c.x + c.w - 8, ly = c.y + 50;
      ctx.fillStyle = "#455a64"; ctx.fillRect(lx, ly - 13, 17, 13);
      ctx.fillStyle = "#b3e5fc"; ctx.fillRect(lx + 2, ly - 11, 13, 9);
      ctx.fillStyle = "#4fc3f7"; ctx.fillRect(lx + 3, ly - 6, 8, 1); ctx.fillRect(lx + 3, ly - 9, 6, 1);
      ctx.fillStyle = "#607d8b"; ctx.fillRect(lx - 2, ly, 21, 4);
      ctx.fillStyle = "#37474f"; ctx.fillRect(lx - 2, ly + 3, 21, 1);
    } else if (probeX >= jpmcStart) {
      // floating AI orb
      const ox = c.x + c.w + 8, oy = c.y + 22 + Math.sin(t * 2.5) * 3;
      ctx.fillStyle = "rgba(0,229,255,0.18)"; ctx.fillRect(ox - 5, oy - 5, 18, 18);
      ctx.fillStyle = "rgba(0,229,255,0.4)"; ctx.fillRect(ox - 2, oy - 2, 12, 12);
      ctx.fillStyle = "#00e5ff"; ctx.fillRect(ox, oy, 8, 8);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(ox + 1, oy + 1, 3, 3);
      // orbiting spark
      const sa = t * 3;
      ctx.fillStyle = "#84ffff";
      ctx.fillRect(ox + 4 + Math.cos(sa) * 12, oy + 4 + Math.sin(sa) * 8, 2, 2);
    }
    // the dropped drink stays where it fell
    if (probeX >= dropX) {
      const sx = dropX - camX;
      if (sx > -30 && sx < W + 30) {
        ctx.fillStyle = "rgba(255,112,67,0.7)"; ctx.fillRect(sx - 4, gy - 4, 16, 3); // puddle
        ctx.fillStyle = "#ff7043"; ctx.fillRect(sx + 6, gy - 9, 10, 6);              // tipped glass
        ctx.fillStyle = "#eceff1"; ctx.fillRect(sx + 15, gy - 10, 3, 7);
        ctx.fillStyle = "#ec407a"; ctx.fillRect(sx + 18, gy - 7, 8, 4);              // umbrella
        ctx.fillStyle = "#8d6e63"; ctx.fillRect(sx + 16, gy - 4, 8, 2);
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

  // ---- Character position (screen space) ----
  function charRect() {
    const gy = Math.round(H * 0.84);
    const cw = SPRITE_W * PX, chh = SPRITE_ROWS * PX;
    const cx = Math.round(W * 0.32) - cw / 2;
    const bob = moving > 0.05 ? Math.round(Math.sin(walkPhase * 2) * 2) : 0;
    return { x: cx, y: gy - chh + bob, w: cw, h: chh, gy };
  }

  // ---- Main render loop ----
  function render(tms) {
    const t = tms / 1000;
    const gy = Math.round(H * 0.84);

    // camera movement → walk animation
    const d = camX - lastCamX;
    lastCamX = camX;
    if (Math.abs(d) > 0.1) moving = 1;
    else moving *= 0.9;
    walkPhase += Math.abs(d) * 0.1 + (moving > 0.05 ? 0.05 : 0);

    // sky
    const probe = camX + W * 0.32;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
    skyGrad.addColorStop(0, themeColor(probe, "skyTop"));
    skyGrad.addColorStop(1, themeColor(probe, "skyBottom"));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, gy);

    // sun / moon
    const finale = zoneAt(probe).lvl.id === "finale";
    ctx.fillStyle = finale ? "#f5f3ce" : "#fff59d";
    ctx.fillRect(W - 90, 38, 30, 30);
    ctx.fillStyle = finale ? "rgba(245,243,206,0.35)" : "rgba(255,245,157,0.35)";
    ctx.fillRect(W - 94, 34, 38, 38);

    // clouds (slow parallax)
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 420 + 60 - camX * 0.15) % (W + 320) + W + 320) % (W + 320) - 160;
      drawCloud(cx, 44 + (i % 3) * 34, 0.9 + (i % 2) * 0.5);
    }

    // far + near decorations, era fliers, and guaranteed set pieces
    drawDecorations(camX, gy, 0.45, "far");
    drawFliers(t, zoneAt(probe).lvl.id, gy);
    drawDecorations(camX, gy, 1.0, "near");
    for (const a of anchors) {
      const ax = a.x - camX;
      if (ax > -120 && ax < W + 120) a.draw(ax, gy);
    }

    // signposts at level starts + flagpole at finale
    for (const z of zones) {
      const sx = z.start + 100 - camX;
      if (sx > -140 && sx < W + 140) {
        if (z.lvl.id === "finale") drawFlagpole(sx, gy);
        else drawSign(sx, gy, z.lvl.world);
      }
    }

    // ground
    ctx.fillStyle = themeColor(probe, "ground");
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = themeColor(probe, "groundTop");
    ctx.fillRect(0, gy, W, 7);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(0, gy, W, 2);
    // ground texture: ticks + pebbles
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let gx = -(camX % 26); gx < W; gx += 26) ctx.fillRect(gx, gy + 13, 13, 4);
    ctx.fillStyle = "rgba(0,0,0,0.1)";
    for (let gx = -((camX * 1.0 + 9) % 40); gx < W; gx += 40) ctx.fillRect(gx, gy + 26, 6, 3);

    // character
    const c = charRect();
    const legs = moving > 0.05 ? (Math.floor(walkPhase) % 2 === 0 ? LEGS_A : LEGS_B) : LEGS_IDLE;
    drawSprite([...HEAD, ...TORSO, ...legs], c.x, c.y);
    drawProps(c, probe, t, gy);

    // speech hint above character (until first chat open)
    if (!window.__chatOpened) {
      const bump = Math.sin(t * 3) * 3;
      ctx.fillStyle = "rgba(255,255,255,0.94)";
      ctx.fillRect(c.x - 8, c.y - 26 + bump, 62, 18);
      ctx.fillStyle = "rgba(200,200,200,0.9)";
      ctx.fillRect(c.x - 8, c.y - 9 + bump, 62, 1);
      ctx.fillStyle = "rgba(255,255,255,0.94)";
      ctx.fillRect(c.x + 18, c.y - 8 + bump, 7, 5);
      ctx.fillStyle = "#000";
      ctx.font = "11px monospace";
      ctx.textAlign = "left";
      ctx.fillText("chat!", c.x + 2, c.y - 13 + bump);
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
    const pad = 10;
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
        <div class="years">${lvl.years}</div>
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
  window.currentLevel = CAREER.levels[0];
  setInterval(() => {
    const z = zoneAt(camX + W * 0.32);
    if (z.lvl !== window.currentLevel) {
      window.currentLevel = z.lvl;
      hudWorld.textContent = `${z.lvl.world} · ${z.lvl.title.toUpperCase()}`;
      window.dispatchEvent(new CustomEvent("level-change", { detail: z.lvl }));
    }
  }, 200);
  hudWorld.textContent = `${CAREER.levels[0].world} · ${CAREER.levels[0].title.toUpperCase()}`;

  // Sections now exist (and fonts may reflow the page) — build the scroll→world map
  computeMap();
  updateScroll();
  window.addEventListener("load", () => { computeMap(); updateScroll(); });
})();
