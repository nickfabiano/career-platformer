/* Scroll-driven pixel platformer. Scroll position = world position.
   Internal low-res canvas scaled up with image-rendering: pixelated. */
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const INTERNAL_H = 270;          // internal pixel height; width follows aspect
  const WORLD_LEN = 7000;          // world length in internal px
  let W = 480, H = INTERNAL_H, scale = 1;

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
  // Blend theme colors near zone boundaries for smooth transitions
  const BLEND = 260;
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

  // Deterministic pseudo-random from an integer seed
  function rnd(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // ---- Character sprite: Nick — dark side-swept hair, round glasses,
  // dark blazer over cream tee (his signature look) ----
  const PALETTE = {
    H: "#3a2a1e", // dark brown hair
    S: "#f5d3b3", // fair skin
    G: "#23232b", // glasses frames
    J: "#14141f", // blazer
    W: "#f4efe6", // cream tee
    N: "#2c2c38", // dark pants
    K: "#111111", // black shoes
  };
  const HEAD = [
    "....HHHH....",
    "...HHHHHH...",
    "..HSSSSSSH..",
    "..GGGSSGGG..",
    "...SSSSSS...",
    "....SSSS....",
  ];
  const TORSO = [
    "...JWWWWJ...",
    "..SJWWWWJS..",
    "..SJWWWWJS..",
    "...JWWWWJ...",
    "...NNNNNN...",
    "...NNNNNN...",
  ];
  const LEGS_A = [
    "...NN..NN...",
    "...NN..NN...",
    "...KK..KK...",
    "..KKK..KKK..",
  ];
  const LEGS_B = [
    "..NN....NN..",
    "..NN....NN..",
    "..KK....KK..",
    ".KKK....KKK.",
  ];
  const LEGS_IDLE = [
    "...NN..NN...",
    "...NN..NN...",
    "...KK..KK...",
    "...KK..KK...",
  ];
  const SPRITE_W = 12, SPRITE_ROWS = 16, PX = 2; // 24x32 internal px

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

  // ---- Scenery painters (all pixel-chunky rectangles) ----
  function drawCloud(x, y, s) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(x, y, 30 * s, 8 * s);
    ctx.fillRect(x + 6 * s, y - 5 * s, 18 * s, 6 * s);
  }
  function drawTree(x, gy, s) {
    ctx.fillStyle = "#6d4c41";
    ctx.fillRect(x - 2 * s, gy - 14 * s, 4 * s, 14 * s);
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(x - 9 * s, gy - 26 * s, 18 * s, 13 * s);
    ctx.fillRect(x - 6 * s, gy - 32 * s, 12 * s, 8 * s);
  }
  function drawBuilding(x, gy, w, h, base, windows) {
    ctx.fillStyle = base;
    ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = windows;
    for (let wy = gy - h + 5; wy < gy - 6; wy += 9) {
      for (let wx = x + 4; wx < x + w - 5; wx += 8) {
        ctx.fillRect(wx, wy, 4, 5);
      }
    }
  }
  function drawCastleTower(x, gy, w, h) {
    ctx.fillStyle = "#4a4a6a";
    ctx.fillRect(x, gy - h, w, h);
    ctx.fillStyle = "#5d5d80";
    for (let mx = x; mx < x + w; mx += 8) ctx.fillRect(mx, gy - h - 5, 5, 5);
    ctx.fillStyle = "#ffd54f";
    ctx.fillRect(x + w / 2 - 2, gy - h + 10, 4, 6);
  }
  function drawBird(x, y) {
    ctx.fillStyle = "#e3f2fd";
    ctx.fillRect(x, y, 6, 2);
    ctx.fillRect(x + 1, y - 2, 2, 2);
    ctx.fillRect(x + 4, y - 2, 2, 2);
  }
  function drawSign(x, gy, label) {
    ctx.fillStyle = "#6d4c41";
    ctx.fillRect(x - 2, gy - 22, 4, 22);
    ctx.fillStyle = "#8d6e63";
    ctx.fillRect(x - 26, gy - 36, 52, 16);
    ctx.fillStyle = "#3e2723";
    ctx.fillRect(x - 26, gy - 36, 52, 2);
    ctx.fillStyle = "#fff8e1";
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, x, gy - 26);
  }
  function drawFlagpole(x, gy) {
    ctx.fillStyle = "#cfd8dc";
    ctx.fillRect(x, gy - 90, 3, 90);
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.moveTo(x + 3, gy - 90);
    ctx.lineTo(x + 28, gy - 82);
    ctx.lineTo(x + 3, gy - 74);
    ctx.fill();
    ctx.fillStyle = "#ffab00";
    ctx.fillRect(x - 2, gy - 94, 7, 4);
  }

  // Deco spawner: deterministic objects every ~140 world px, styled per zone
  function drawDecorations(camX, gy, parallax, layer) {
    const step = layer === "far" ? 90 : 140;
    const off = camX * parallax;
    const first = Math.floor((off - 100) / step);
    const last = Math.ceil((off + W + 100) / step);
    for (let i = first; i <= last; i++) {
      const worldX = i * step;                       // position in parallax space
      const trueWorld = worldX / parallax;           // approx zone lookup
      if (trueWorld < 0 || trueWorld > WORLD_LEN) continue;
      const z = zoneAt(Math.min(trueWorld, WORLD_LEN - 1));
      const deco = z.lvl.theme.deco;
      const sx = worldX - off;                       // screen x
      const r = rnd(i * 7 + (layer === "far" ? 1000 : 0));
      if (layer === "far") {
        // distant silhouettes
        ctx.globalAlpha = 0.55;
        if (deco === "trees") {
          if (r > 0.4) drawTree(sx, gy, 0.7 + r * 0.4);
        } else if (deco === "flag") {
          if (r > 0.8) { ctx.fillStyle = "#ffffff22"; ctx.fillRect(sx, gy - 120 - r * 60, 2, 2); } // stars
        } else {
          drawBuilding(sx, gy, 22 + r * 18, 40 + r * 55, themeColor(z.start + 10, "far"), "rgba(255,235,120,0.35)");
        }
        ctx.globalAlpha = 1;
      } else {
        if (deco === "trees") {
          if (r > 0.35) drawTree(sx, gy, 1 + r * 0.6);
          else { ctx.fillStyle = "#c62828"; ctx.fillRect(sx, gy - 4, 4, 4); } // flowers
        } else if (deco === "smallcity") {
          if (r > 0.5) drawBuilding(sx, gy, 30 + r * 14, 40 + r * 30, "#5f5048", "#ffe082");
          else { ctx.fillStyle = "#37474f"; ctx.fillRect(sx, gy - 10, 12, 10); } // dumpsters :)
        } else if (deco === "office") {
          if (r > 0.45) drawBuilding(sx, gy, 34 + r * 20, 55 + r * 40, "#6d4c41", "#ffe082");
        } else if (deco === "city") {
          if (r > 0.4) drawBuilding(sx, gy, 30 + r * 22, 70 + r * 60, "#28455e", "#b3e5fc");
          if (r > 0.75) drawBird(sx + 20, gy - 120 - r * 40);
        } else if (deco === "castle") {
          if (r > 0.55) drawCastleTower(sx, gy, 26 + r * 10, 60 + r * 50);
        } else if (deco === "flag") {
          if (r > 0.9) { ctx.fillStyle = "#fff"; ctx.fillRect(sx, gy - 130 - r * 40, 2, 2); }
        }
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
      doc: Math.max(0, el.offsetTop - vh * 0.8),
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
    const bob = moving > 0.05 ? Math.round(Math.sin(walkPhase * 2) * 1) : 0;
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
    walkPhase += Math.abs(d) * 0.15 + (moving > 0.05 ? 0.05 : 0);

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
    ctx.fillRect(W - 60, 26, 18, 18);

    // clouds (slow parallax)
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 260 + 40 - camX * 0.15) % (W + 200) + W + 200) % (W + 200) - 100;
      drawCloud(cx, 30 + (i % 3) * 22, 0.8 + (i % 2) * 0.4);
    }

    // far + near decorations
    drawDecorations(camX, gy, 0.45, "far");
    drawDecorations(camX, gy, 1.0, "near");

    // signposts at level starts + flagpole at finale
    for (const z of zones) {
      const sx = z.start + 60 - camX;
      if (sx > -80 && sx < W + 80) {
        if (z.lvl.id === "finale") drawFlagpole(sx, gy);
        else drawSign(sx, gy, z.lvl.world);
      }
    }

    // ground
    ctx.fillStyle = themeColor(probe, "ground");
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = themeColor(probe, "groundTop");
    ctx.fillRect(0, gy, W, 4);
    // ground texture ticks
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let gx = -(camX % 16); gx < W; gx += 16) ctx.fillRect(gx, gy + 8, 8, 3);

    // character
    const c = charRect();
    const legs = moving > 0.05 ? (Math.floor(walkPhase) % 2 === 0 ? LEGS_A : LEGS_B) : LEGS_IDLE;
    drawSprite([...HEAD, ...TORSO, ...legs], c.x, c.y);

    // speech hint above character (until first chat open)
    if (!window.__chatOpened) {
      const bump = Math.sin(t * 3) * 2;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillRect(c.x - 6, c.y - 16 + bump, 36, 11);
      ctx.fillRect(c.x + 8, c.y - 6 + bump, 4, 3);
      ctx.fillStyle = "#000";
      ctx.font = "8px monospace";
      ctx.textAlign = "left";
      ctx.fillText("chat!", c.x - 1, c.y - 8 + bump);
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
    const pad = 6;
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
