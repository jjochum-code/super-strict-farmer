'use strict';
/* Canvas-Darstellung der schwebenden Insel: Gelände, Figuren, Effekte, Tweens. */

SSF.view = (() => {
  const C = SSF.CFG, V = C.VIEW, P = SSF.px;
  let canvas, ctx, terrain;
  const world = {
    ents: [], ground: [], parts: [], zones: [], hover: null, isleY: 0,
    flagSide: null, turnFolk: null, spaces: [], now: 0, shake: 0,
    cam: { z: 1, x: V.x + V.w / 2, y: V.y + V.h / 2 },
  };

  const pos = (x, y) => ({ x: 320 + (x - y) * C.BW, y: 112 + (x + y) * C.BH });

  /* ---------- deterministisches Rauschen ---------- */
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

  /* ---------- Geländetypen ---------- */
  const tileType = [];
  /* Bach vom Wasserfall am Berg über die Mühle und unter der Brücke durch bis zum Teich (Kachelkoordinaten) */
  const RIVER = [[2.0, 0.75], [2.6, 0.95], [3.4, 1.1], [4.3, 1.3], [4.8, 1.7], [5.0, 2.5], [4.95, 3.4], [4.9, 4.3], [5.0, 5.1], [5.5, 5.8], [6.3, 6.05], [7.4, 6.0], [8.3, 5.95], [8.9, 6.4], [9.0, 7.2], [9.1, 8.2]];
  function buildTileTypes() {
    for (let x = 0; x < C.XMAX; x++) { tileType[x] = []; for (let y = 0; y < C.YMAX; y++) tileType[x][y] = 'grass'; }
    const set = (ids, t) => ids.forEach((id) => { const s = SSF.sq(id); tileType[s.x][s.y] = t; });
    const A = Object.fromEntries(SSF.ACTIONS.map((a) => [a.type, a.squares]));
    set(A.quarry, 'quarry'); set(A.workshop, 'dirt'); set(A.market, 'sand'); set(A.school, 'dirt');
    set(A.fishing, 'water'); tileType[11][8] = 'water'; tileType[9][8] = 'water';
    [[1, 1], [2, 2], [2, 1]].forEach(([x, y]) => { tileType[x][y] = 'quarry'; });
  }
  const TILE_COL = {
    grass: ['#2b8c13', '#2a8912', '#2d9015'],
    quarry: ['#9d721f', '#a57a24', '#94691b'],
    dirt: ['#8f6420', '#97692a', '#875c1c'],
    sand: ['#d39a3c', '#dba446', '#cb9236'],
    water: ['#3e85dc', '#4089de', '#3b82d8'],
  };
  const GRID = { grass: '#237a0e', quarry: '#86601a', dirt: '#7a5418', sand: '#b8822c', water: '#3576c8' };

  /* Felsklippe: gezackte Brocken, links (beleuchtet) heller als rechts */
  const ROCK_L = ['#a77a26', '#93681e', '#85601c'], ROCK_R = ['#6e4c16', '#5e4012', '#523810'];
  function cliffDepth(sx) {
    const f = 1 - Math.abs(sx - 320) / 192;
    const ch = Math.floor((sx + 3) / 9), u = ((sx + 3) % 9) / 9;
    const tip = (1 - Math.abs(2 * u - 1)) * hash(ch, 2) * 12;
    return Math.round(6 + 58 * Math.pow(Math.max(0, f), 0.8) + hash(ch, 7) * 12 + tip);
  }
  const inPond = (sx) => sx >= 272 && sx < 384;
  const POND_D = 26;

  function drawTerrain() {
    const [c, x] = P.mk(640, 480); terrain = c;
    // Unterseite der Insel (Klippe) – spaltenweise
    for (let sx = 128; sx < 512; sx++) {
      const top = Math.round(200 + Math.abs(sx < 320 ? sx - 128 : 512 - sx) * 0.5);
      const left = sx < 320, depth = cliffDepth(sx), R = left ? ROCK_L : ROCK_R;
      const ch = Math.floor((sx + 3) / 9), edge = ((sx + 3) % 9) === 0;
      for (let d = 0; d < depth; d++) {
        let col;
        if (inPond(sx) && d < POND_D) {
          col = d < 2 ? '#8cc8ff' : (left ? (d > POND_D - 3 ? '#2a62b0' : '#3e85dc') : (d > POND_D - 3 ? '#1c4c94' : '#2c6cc4'));
          if (d > 3 && d < POND_D - 3 && hash(sx >> 2, d >> 2) > 0.9) col = left ? '#5a9cec' : '#3a7ad4';
        } else if (d < 2) col = left ? '#2b8c13' : '#1e6c0c';
        else if (d < 4) col = left ? '#5a3c10' : '#3e280a';
        else {
          const row = Math.floor((d + hash(ch, 4) * 10) / 11);
          const crack = edge && hash(ch, row) > 0.3 || ((d + (hash(ch, 4) * 10 | 0)) % 11 === 0 && hash(ch, row + 9) > 0.35);
          col = crack ? (left ? '#5a3c10' : '#3a2408') : R[(hash(ch * 3 + row, row) * 3) | 0];
          if (d > depth - 3) col = left ? '#4a3008' : '#2e1c06';
          else if (d > depth * 0.7 && hash(sx, d) > 0.5) col = left ? '#6e4c14' : '#42290a';
        }
        x.fillStyle = col; x.fillRect(sx, top + d, 1, 1);
      }
    }
    // Strickleiter an der Klippe unter der Schule
    const lt = pos(11.5, 6.7);
    for (let i = 0; i < 64; i++) {
      const sw = Math.round(Math.sin(i / 9) * 1.5), lx = Math.round(lt.x) + sw, ly = Math.round(lt.y) + i;
      x.fillStyle = '#c8a060'; x.fillRect(lx, ly, 1, 1); x.fillRect(lx + 4, ly - 2, 1, 1);
      if (i % 5 === 2) { x.fillStyle = '#e0c080'; x.fillRect(lx, ly - 1, 5, 1); }
    }
    // Kacheln
    for (let gx = 0; gx < C.XMAX; gx++) for (let gy = 0; gy < C.YMAX; gy++) {
      const t = tileType[gx][gy], p = pos(gx, gy), cols = TILE_COL[t];
      P.fillPoly(x, P.diamond(p.x, p.y, C.BW, C.BH), cols[(hash(gx, gy) * 3) | 0]);
      const r = (i) => hash(gx * 13 + i, gy * 7 + i);
      if (t === 'quarry' || t === 'dirt') {
        x.fillStyle = t === 'quarry' ? '#b8882c' : '#a87a30';
        for (let i = 0; i < 4; i++) x.fillRect(p.x + ((r(i) * 20 - 10) | 0), p.y + ((r(i + 3) * 8 - 4) | 0), 2, 1);
        x.fillStyle = t === 'quarry' ? '#7a5616' : '#6e4a14';
        for (let i = 0; i < 3; i++) x.fillRect(p.x + ((r(i + 7) * 20 - 10) | 0), p.y + ((r(i + 9) * 8 - 4) | 0), 1, 1);
      } else if (t === 'sand') {
        x.fillStyle = '#e8b858'; for (let i = -2; i <= 2; i++) x.fillRect(p.x - 12 + Math.abs(i) * 3, p.y + i * 2, 24 - Math.abs(i) * 6, 1);
      } else if (t === 'grass' && r(9) > 0.7) {
        x.fillStyle = '#36a01c'; x.fillRect(p.x + ((r(11) * 16 - 8) | 0), p.y + ((r(12) * 6 - 3) | 0), 2, 1);
      }
    }
    // Rasterlinien (obere Kanten jeder Kachel), ohne Wasser
    for (let gx = 0; gx < C.XMAX; gx++) for (let gy = 0; gy < C.YMAX; gy++) {
      const t = tileType[gx][gy]; if (t === 'water') continue;
      const p = pos(gx, gy); x.fillStyle = GRID[t];
      if (gy > 0 && tileType[gx][gy - 1] !== 'water') for (let i = 0; i < 16; i++) x.fillRect(p.x + i, p.y - C.BH + (i >> 1), 1, 1);
      if (gx > 0 && tileType[gx - 1][gy] !== 'water') for (let i = 0; i < 16; i++) x.fillRect(p.x - 16 + i, p.y - (i >> 1), 1, 1);
    }
    // Teichufer mit gelbgrünem Schaum
    const isW = (a, b) => a < 0 || b < 0 || a >= C.XMAX || b >= C.YMAX ? true : tileType[a][b] === 'water';
    for (let gx = 0; gx < C.XMAX; gx++) for (let gy = 0; gy < C.YMAX; gy++) {
      if (tileType[gx][gy] !== 'water') continue;
      const p = pos(gx, gy);
      const foam = (px, py) => { x.fillStyle = hash(px, py) > 0.4 ? '#c8e43a' : '#9ad02a'; x.fillRect(px, py, 1, 1); if (hash(py, px) > 0.6) { x.fillStyle = '#e8f6a0'; x.fillRect(px, py + 1, 1, 1); } };
      if (!isW(gx, gy - 1)) for (let i = 0; i < 16; i++) { foam(p.x + i, p.y - C.BH + (i >> 1)); foam(p.x + i, p.y - C.BH + (i >> 1) + 1); }
      if (!isW(gx - 1, gy)) for (let i = 0; i < 16; i++) { foam(p.x - 16 + i, p.y - (i >> 1)); foam(p.x - 16 + i, p.y - (i >> 1) + 1); }
    }
    // Bach: gestempelte Iso-Rauten entlang des Pfads
    const stamp = (hw, col) => {
      for (let i = 0; i + 1 < RIVER.length; i++) {
        const a = pos(RIVER[i][0], RIVER[i][1]), b = pos(RIVER[i + 1][0], RIVER[i + 1][1]);
        const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
        for (let k = 0; k <= n; k++) P.fillPoly(x, P.diamond(Math.round(a.x + (b.x - a.x) * k / n), Math.round(a.y + (b.y - a.y) * k / n), hw, hw / 2), col);
      }
    };
    stamp(7, '#1f6e0c'); stamp(6, '#3a86d8'); stamp(4, '#4a98ea');
    for (let i = 0; i + 1 < RIVER.length; i++) {
      const a = pos(RIVER[i][0], RIVER[i][1]), b = pos(RIVER[i + 1][0], RIVER[i + 1][1]);
      if (hash(i, 5) > 0.4) { x.fillStyle = '#9ccaf6'; x.fillRect(Math.round((a.x + b.x) / 2) - 2, Math.round((a.y + b.y) / 2), 3, 1); }
    }
    // Berg in der hinteren Ecke (über dem Steinbruch)
    const PEAKS = [[0.3, -0.1, 62, 1.3], [1.3, 0.2, 82, 1.5], [-0.1, 1.2, 50, 1.2], [2.1, 0.0, 46, 1.1], [0.9, 1.4, 40, 1.2], [2.0, 1.0, 26, 0.9]];
    PEAKS.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([bx, by, h, r], i) => {
      const ap = pos(bx, by), apex = [ap.x + (hash(i, 1) * 4 - 2), ap.y - h];
      const L = pos(bx - r * 0.15, by + r), Rt = pos(bx + r, by - r * 0.15), F = pos(bx + r * 0.75, by + r * 0.75);
      const mid = (p, q, j) => [(p[0] + q[0]) / 2 + (hash(i, j) * 6 - 3), (p[1] + q[1]) / 2 + (hash(j, i) * 6 - 3)];
      const l = [L.x, L.y], f = [F.x, F.y], rr = [Rt.x, Rt.y];
      P.fillPoly(x, [apex, mid(apex, l, 3), l, f], '#7a7a7e');
      P.fillPoly(x, [apex, f, rr, mid(apex, rr, 4)], '#58585c');
      // Grate und Felsstrukturen
      P.line(x, apex[0], apex[1], f[0], f[1], '#9a9a9e');
      P.line(x, apex[0] + 1, apex[1] + 2, f[0] + 1, f[1], '#48484c');
      const m1 = mid(apex, l, 5), m2 = mid(apex, rr, 6);
      P.fillPoly(x, [m1, [m1[0] + 6, m1[1] + 2], [m1[0] + 3, m1[1] + 9]], '#8c8c90');
      P.fillPoly(x, [m2, [m2[0] - 6, m2[1] + 3], [m2[0] - 2, m2[1] + 10]], '#4a4a4e');
      x.fillStyle = '#b0b0b4'; x.fillRect(Math.round(apex[0]) - 1, Math.round(apex[1]), 2, 2);
    });
    // Wasserfall aus dem Berg in den Bach
    const wf = pos(RIVER[0][0], RIVER[0][1]);
    for (let i = 0; i < 28; i++) {
      x.fillStyle = i < 2 ? '#2c6cc4' : '#4a98ea'; x.fillRect(Math.round(wf.x) - 2, Math.round(wf.y) - 28 + i, 5, 1);
      if (hash(i, 3) > 0.55) { x.fillStyle = '#d8ecff'; x.fillRect(Math.round(wf.x) - 1 + (hash(i, 4) * 3 | 0), Math.round(wf.y) - 28 + i, 1, 2); }
    }
    P.fillEllipse(x, Math.round(wf.x), Math.round(wf.y), 5, 2, '#d8ecff');
    // Steinbrücke über den Bach
    const b = pos(5.15, 5.35);
    P.block(x, Math.round(b.x), Math.round(b.y) + 1, 9, 3, 4, '#a8a8ac', '#8a8a8e', '#6a6a70');
    P.fillEllipse(x, Math.round(b.x) - 3, Math.round(b.y) + 2, 3, 2, '#24508a');
    P.line(x, b.x - 9, b.y - 5, b.x + 6, b.y + 2, '#c4c4c8');
  }

  /* ---------- Entitäten ---------- */
  function addEnt(e) { e.pz = e.pz || 0; world.ents.push(e); return e; }
  function removeEnt(e) { const i = world.ents.indexOf(e); if (i >= 0) world.ents.splice(i, 1); }
  function addGround(e) { world.ground.push(e); return e; }

  function initDecor() {
    world.ents = []; world.ground = []; world.parts = [];
    const A = Object.fromEntries(SSF.ACTIONS.map((a) => [a.type, a]));
    const tree = (px, py, k) => addEnt({ kind: 'decor', img: P.deco[k ? 'tree2' : 'tree'], ax: 11, ay: 26, px, py });
    A.forest.squares.forEach((id, i) => {
      const s = SSF.sq(id);
      tree(s.x + hash(id, 1) * 0.5 - 0.25, s.y + hash(id, 2) * 0.5 - 0.25, i % 2);
      if (hash(id, 8) > 0.5) tree(s.x + hash(id, 5) * 0.6 - 0.3, s.y + 0.35, (i + 1) % 2);
    });
    [[0.1, 2.9], [3.2, 0.1], [1.6, 2.2], [2.7, 1.9]].forEach(([px, py]) => addEnt({ kind: 'decor', img: P.deco.rock, ax: 7, ay: 9, px, py }));
    const st = (img, px, py, ax = 32, ay = 56) => addEnt({ kind: 'decor', img: P.deco[img], ax, ay, px, py });
    st('granary', 4.1, 0.05, 16, 60); st('hay', 5.4, 0.5, 12, 10);
    st('mill', 4.0, 2.1); st('workshop', 2.3, 2.9); st('market', 3.4, 5.3); st('school', 10.4, 6.3);
    st('hut', 8.3, 7.6, 12, 20); st('rack', 9.9, 7.0, 12, 14);
    addEnt({ kind: 'decor', img: P.deco.plough, ax: 12, ay: 12, px: 4.5, py: 6.7 });
    addEnt({ kind: 'flag', px: 8.0, py: 6.9 });
  }

  function sortKey(e) { return e.px + e.py + (e.kind === 'folk' || e.kind === 'animal' ? 0.05 : 0); }

  /* ---------- Mini-Pixelschrift für Zahlen ---------- */
  const DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', x: '000101010101000', '+': '000010111010000', '-': '000000111000000' };
  function pixText(c, str, x, y, col) {
    c.fillStyle = col; str = String(str);
    for (let i = 0; i < str.length; i++) { const g = DIG[str[i]]; if (!g) continue; for (let k = 0; k < 15; k++) if (g[k] === '1') c.fillRect(x + i * 4 + (k % 3), y + ((k / 3) | 0), 1, 1); }
  }
  SSF.pixText = pixText;

  /* ---------- Zeichnen ---------- */
  /* Himmel kommt aus dem CSS-Hintergrund der Seite → Insel schwebt nahtlos */
  function drawSky() { ctx.clearRect(0, 0, V.w, V.h); }

  function drawField(f, t) {
    const p = pos(f.sq.x - 0.5, f.sq.y - 0.5);
    const s = f.spawn === undefined ? 1 : Math.min(1, f.spawn);
    const hw = Math.round(30 * s), hh = Math.round(15 * s);
    if (hw < 2) return;
    P.fillPoly(ctx, P.diamond(p.x, p.y, hw, hh), '#6a4614');
    P.fillPoly(ctx, P.diamond(p.x, p.y - 1, hw - 1, hh - 1), '#b07a30');
    ctx.fillStyle = '#d49a48';
    for (let k = -2; k <= 2; k++) {
      const a = pos(f.sq.x - 0.95, f.sq.y - 0.5 + k * 0.2), b = pos(f.sq.x - 0.05, f.sq.y - 0.5 + k * 0.2);
      const n = Math.round(Math.abs(b.x - a.x));
      for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(a.x + i), Math.round(a.y + (b.y - a.y) * i / n), 1, 1);
    }
    if (f.grain > 0 && s >= 1) {
      const h = 2 + f.grain * 2;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const q = pos(f.sq.x - 0.88 + i * 0.25, f.sq.y - 0.88 + j * 0.25);
        const sway = Math.round(Math.sin(t / 500 + i + j) * 0.6);
        ctx.fillStyle = '#c9a024'; ctx.fillRect(Math.round(q.x), Math.round(q.y - h), 1, h);
        ctx.fillStyle = '#ffd95a'; ctx.fillRect(Math.round(q.x) - 1 + sway, Math.round(q.y - h - 2), 2, 3);
      }
    }
    // Besitzer-Pflock
    const c = pos(f.sq.x, f.sq.y);
    ctx.fillStyle = '#6b4220'; ctx.fillRect(c.x - 1, c.y - 9, 1, 8);
    ctx.fillStyle = SSF.COLORS[f.owner].main; ctx.fillRect(c.x, c.y - 9, 3, 2);
  }

  function drawEnt(e, t) {
    const p = pos(e.px, e.py), x = Math.round(p.x), y = Math.round(p.y + e.pz);
    switch (e.kind) {
      case 'decor': ctx.drawImage(e.img, x - e.ax, y - e.ay); break;
      case 'building': {
        const img = P.buildings[e.type];
        const s = e.spawn === undefined ? 1 : e.spawn;
        if (s >= 1) ctx.drawImage(img, x - 20, y - 50);
        else if (s > 0) { const h = Math.max(1, Math.round(56 * s)); ctx.drawImage(img, 0, 0, 40, 56, x - 20, y - 50 + 56 - h, 40, h); }
        ctx.fillStyle = '#6b4220'; ctx.fillRect(x + 12, y - 12, 1, 10);
        ctx.fillStyle = SSF.COLORS[e.owner].main; ctx.fillRect(x + 13, y - 12, 4, 3); ctx.fillStyle = SSF.COLORS[e.owner].dark; ctx.fillRect(x + 13, y - 10, 4, 1);
        break;
      }
      case 'folk': {
        if (e.alpha === 0) break;
        ctx.fillStyle = 'rgba(20,40,60,0.22)'; ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 1, 8, 2);
        let frame = 'idle';
        if (e.working) frame = (Math.floor(t / 160) % 2) ? 'work' : 'idle';
        if (e.moving) frame = (Math.floor(t / 90) % 2) ? 'walk' : 'idle';
        if (e.mood === 'happy') frame = 'work';
        let yy = y;
        if (e.mood === 'happy') yy -= Math.round(Math.abs(Math.sin(t / 140 + e.seed)) * 6);
        const img = P.folkSprites[e.side][frame];
        const sc = e.scale === undefined ? 1 : e.scale;
        ctx.save(); if (e.alpha !== undefined) ctx.globalAlpha = e.alpha;
        ctx.translate(x, yy);
        if (e.flip) ctx.scale(-1, 1);
        if (sc !== 1) ctx.scale(sc, sc);
        ctx.drawImage(img, -4, -12); ctx.restore();
        if (e.mood === 'sad' && Math.floor(t / 300) % 2) { ctx.fillStyle = '#6cc0f2'; ctx.fillRect(x - 3, yy - 7, 1, 2); ctx.fillRect(x + 2, yy - 6, 1, 2); }
        break;
      }
      case 'animal': {
        ctx.fillStyle = 'rgba(20,40,60,0.2)'; ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 1, 8, 2);
        const img = P.icons[e.type];
        ctx.save(); ctx.translate(x, y); if (e.flip) ctx.scale(-1, 1); ctx.drawImage(img, -5, -10); ctx.restore();
        break;
      }
      case 'flag': {
        ctx.fillStyle = '#5a3a20'; ctx.fillRect(x, y - 26, 1, 26); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 1, y - 28, 3, 2);
        if (world.flagSide !== null) {
          const c = SSF.COLORS[world.flagSide], w = Math.floor(t / 180) % 2;
          ctx.fillStyle = c.main; ctx.fillRect(x + 1, y - 25, 9, 6); ctx.fillRect(x + 10, y - 24 + w, 2, 5);
          ctx.fillStyle = c.dark; ctx.fillRect(x + 1, y - 20, 9, 1); ctx.fillRect(x + 4 + w, y - 23, 2, 2);
        }
        break;
      }
    }
  }

  function drawZones(t) {
    const hv = world.hover;
    if (hv && hv.data.squares && hv.data.squares.length) {
      ctx.globalAlpha = 0.28;
      for (const id of hv.data.squares) { const s = SSF.sq(id), p = pos(s.x, s.y); P.fillPoly(ctx, P.diamond(p.x, p.y, C.BW, C.BH), '#ffffff'); }
      ctx.globalAlpha = 1;
    }
  }
  /* Platzmarken wie im Original: weißer Ring mit Spielerfarbe, Pfeil beim Überfahren */
  function drawZoneMarkers(t) {
    for (const z of world.zones) {
      const p = pos(z.space.px, z.space.py), col = SSF.COLORS[z.side];
      const on = world.hover === z.space;
      const cx = Math.round(p.x), cy = Math.round(p.y) - 2;
      const pulse = Math.round((Math.sin(t / 260) + 1) / 2);
      const r = on ? 7 : 5 + pulse;
      P.fillCircle(ctx, cx, cy, r + 1, '#ffffff');
      P.fillCircle(ctx, cx, cy, r, col.main);
      P.fillCircle(ctx, cx, cy, r - 1, '#ffffff');
      P.fillCircle(ctx, cx, cy, Math.max(1, r - 3), on ? col.main : col.dark);
      if (on) {
        const by = Math.round(p.y - 24 - Math.abs(Math.sin(t / 200)) * 4);
        P.fillPoly(ctx, [[cx - 7, by - 3], [cx + 7, by - 3], [cx, by + 7]], '#ffffff');
        P.fillPoly(ctx, [[cx - 5, by - 2], [cx + 5, by - 2], [cx, by + 5]], col.main);
      }
    }
  }
  /* Ressourcen-Zähler: dunkelblaue Schilder mit hellem Rand */
  function drawCounters() {
    for (const sp of world.spaces) {
      const list = sp.res; if (!list || !list.length) continue;
      const counts = {}; list.forEach((r) => { counts[r] = (counts[r] || 0) + 1; });
      const p = pos(sp.px, sp.py); let i = 0;
      for (const r in counts) {
        const n = counts[r], w = 17 + String(n).length * 4;
        const bx = Math.round(p.x - w / 2) + (sp.cx || 0), by = Math.round(p.y - 40 - i * 15) + (sp.cy || 0);
        ctx.fillStyle = '#cfe6ff'; ctx.fillRect(bx - 1, by - 1, w + 2, 14);
        ctx.fillStyle = '#2a597c'; ctx.fillRect(bx, by, w, 12);
        ctx.fillStyle = '#3a6e96'; ctx.fillRect(bx, by, w, 1);
        ctx.drawImage(SSF.px.icons[r], bx + 1, by + 1); pixText(ctx, n, bx + 13, by + 4, '#ffffff');
        i++;
      }
    }
  }
  function drawTurnMarker(t) {
    const f = world.turnFolk; if (!f || f.dead) return;
    const p = pos(f.px, f.py), y = Math.round(p.y + f.pz - 18 - Math.abs(Math.sin(t / 180)) * 3);
    ctx.fillStyle = '#fff'; P.fillPoly(ctx, [[p.x - 4, y - 1], [p.x + 4, y - 1], [p.x, y + 4]], '#ffffff');
    P.fillPoly(ctx, [[p.x - 3, y], [p.x + 3, y], [p.x, y + 3]], SSF.COLORS[f.side].main);
  }
  function drawParts(t) {
    for (const q of world.parts) {
      const a = Math.max(0, 1 - q.age / q.life);
      ctx.globalAlpha = q.fade ? a : 1;
      if (q.img) ctx.drawImage(q.img, Math.round(q.x - q.img.width / 2), Math.round(q.y - q.img.height / 2));
      else if (q.text) pixText(ctx, q.text, Math.round(q.x), Math.round(q.y), q.color);
      else { ctx.fillStyle = q.color; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size || 1, q.size || 1); }
    }
    ctx.globalAlpha = 1;
  }
  function drawWaterGlints(t) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let gx = 0; gx < C.XMAX; gx++) for (let gy = 0; gy < C.YMAX; gy++) {
      if (tileType[gx][gy] !== 'water') continue;
      const ph = (t / 900 + hash(gx, gy) * 6) % 6; if (ph > 1) continue;
      const p = pos(gx, gy); ctx.fillRect(Math.round(p.x - 4 + ph * 8), Math.round(p.y - 1 + hash(gy, gx) * 3), 3, 1);
    }
  }

  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawSky(t);
    const shake = world.shake > 0 ? Math.round((Math.random() - 0.5) * world.shake) : 0;
    const cam = world.cam, z = cam.z, bob = world.isleY + Math.sin(t / 1400) * 1.2;
    ctx.setTransform(z, 0, 0, z, Math.round(V.w / 2 - cam.x * z + shake), Math.round(V.h / 2 + (bob - cam.y) * z));
    ctx.drawImage(terrain, 0, 0);
    drawWaterGlints(t);
    for (const g of world.ground) drawField(g, t);
    drawZones(t);
    const list = world.ents.slice().sort((a, b) => sortKey(a) - sortKey(b));
    for (const e of list) drawEnt(e, t);
    drawCounters();
    drawZoneMarkers(t);
    drawTurnMarker(t);
    drawParts(t);
  }

  /* ---------- Tweens & Partikel ---------- */
  const tweens = [];
  SSF.speed = 1;
  function tween(dur, fn) {
    return new Promise((res) => { tweens.push({ t0: world.now, dur: Math.max(1, dur / SSF.speed), fn, res }); });
  }
  const wait = (ms) => tween(ms, () => {});
  const ease = { inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), out: (t) => 1 - (1 - t) * (1 - t), in: (t) => t * t };

  function jump(e, tx, ty, dur = 380, height = 14) {
    const x0 = e.px, y0 = e.py;
    const dsx = pos(tx, ty).x - pos(x0, y0).x;
    if (Math.abs(dsx) > 0.5) e.flip = dsx < 0;
    e.moving = true;
    return tween(dur, (k) => {
      const q = ease.inOut(k); e.px = x0 + (tx - x0) * q; e.py = y0 + (ty - y0) * q; e.pz = -Math.sin(Math.PI * k) * height;
    }).then(() => { e.px = tx; e.py = ty; e.pz = 0; e.moving = false; });
  }
  function sparks(px, py, n = 16, spread = 1, colors = ['#ffffff', '#fff6a0', '#ffd23f']) {
    for (let i = 0; i < n; i++) {
      const p = pos(px + (Math.random() - 0.5) * spread, py + (Math.random() - 0.5) * spread);
      world.parts.push({ x: p.x, y: p.y - Math.random() * 8, vx: (Math.random() - 0.5) * 0.6, vy: -0.4 - Math.random() * 0.9, g: 0.02, age: 0, life: 25 + Math.random() * 25, color: colors[(Math.random() * colors.length) | 0], fade: true, size: Math.random() > 0.7 ? 2 : 1 });
    }
  }
  function floatIcon(px, py, img, life = 60) {
    const p = pos(px, py); world.parts.push({ x: p.x, y: p.y - 16, vx: 0, vy: -0.3, g: 0, age: 0, life, img, fade: true });
  }
  function floatText(px, py, text, color = '#ffffff') {
    const p = pos(px, py); world.parts.push({ x: p.x - 4, y: p.y - 26, vx: 0, vy: -0.25, g: 0, age: 0, life: 60, text, color, fade: true });
  }
  const SKULL = P.fromMap(['.kkkkk.', 'kwwwwwk', 'kwkwkwk', 'kwwwwwk', '.kwkwk.', '..kkk..'], { k: '#2a1d18', w: '#fbfbf4' });

  function step(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i]; const k = Math.min(1, (world.now - tw.t0) / tw.dur);
      tw.fn(k);
      if (k >= 1) { tweens.splice(i, 1); tw.res(); }
    }
    const f = dt / 16.67;
    for (let i = world.parts.length - 1; i >= 0; i--) {
      const q = world.parts[i]; q.age += f; q.x += q.vx * f; q.y += q.vy * f; q.vy += q.g * f;
      if (q.age >= q.life) world.parts.splice(i, 1);
    }
    if (world.shake > 0) world.shake = Math.max(0, world.shake - 0.4 * f);
    // Tiere grasen umher
    for (const e of world.ents) {
      if (e.kind !== 'animal' || !e.land || e.busy) continue;
      if (!e.nextMove) e.nextMove = world.now + 800 + Math.random() * 3000;
      if (world.now > e.nextMove) {
        e.nextMove = world.now + 1500 + Math.random() * 4000;
        const r = e.land.randomPos(); e.busy = true;
        jump(e, r.x, r.y, 300, 3).then(() => { e.busy = false; });
      }
    }
  }

  let last = 0;
  function frame(t) {
    const dt = Math.min(250, last ? t - last : 16); last = t; world.now += dt;
    step(dt); render(world.now);
    requestAnimationFrame(frame);
  }

  /* ---------- Koordinaten (Welt ↔ Bildschirm), mit Kamera-Zoom ---------- */
  function clientFromWorld(wx, wy) {
    const r = canvas.getBoundingClientRect(), cam = world.cam;
    const sx = (wx - cam.x) * cam.z + V.w / 2, sy = (wy + world.isleY - cam.y) * cam.z + V.h / 2;
    return { x: r.left + sx * r.width / V.w, y: r.top + sy * r.height / V.h };
  }
  function clientFromIso(px, py, lift = 0) { const p = pos(px, py); return clientFromWorld(p.x, p.y - lift); }
  function worldFromClient(cx, cy) {
    const r = canvas.getBoundingClientRect(), cam = world.cam;
    const sx = (cx - r.left) * V.w / r.width, sy = (cy - r.top) * V.h / r.height;
    return { x: (sx - V.w / 2) / cam.z + cam.x, y: (sy - V.h / 2) / cam.z + cam.y - world.isleY };
  }
  function nearest(list, cx, cy, radius) {
    const w = worldFromClient(cx, cy); let best = radius, found = null;
    for (const sp of list) {
      const p = pos(sp.px, sp.py), d = Math.hypot(w.x - p.x, (w.y - p.y + 6) * 1.1);
      if (d < best) { best = d; found = sp; }
    }
    return found;
  }
  /* wählbarer Platz (nur während der Auswahl) bzw. irgendein Aktionsplatz für die Infobox */
  function zoneAt(cx, cy, radius = 26) { return nearest(world.zones.map((z) => z.space), cx, cy, radius); }
  function spaceAt(cx, cy, radius = 22) { return nearest(world.spaces, cx, cy, radius); }

  /* ---------- Kamera ---------- */
  const ZMIN = 1, ZMAX = 3;
  function clampCam() {
    const c = world.cam, hw = V.w / (2 * c.z), hh = V.h / (2 * c.z);
    c.x = Math.max(V.x + hw, Math.min(V.x + V.w - hw, c.x));
    c.y = Math.max(V.y + hh, Math.min(V.y + V.h - hh, c.y));
  }
  function zoomAt(nz, cx, cy) {
    const r = canvas.getBoundingClientRect(), c = world.cam;
    if (cx === undefined) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const w = worldFromClient(cx, cy);
    c.z = Math.max(ZMIN, Math.min(ZMAX, nz));
    const sx = (cx - r.left) * V.w / r.width, sy = (cy - r.top) * V.h / r.height;
    c.x = w.x - (sx - V.w / 2) / c.z; c.y = w.y + world.isleY - (sy - V.h / 2) / c.z;
    clampCam();
  }
  function panBy(dx, dy) {
    const r = canvas.getBoundingClientRect(), c = world.cam;
    c.x -= dx * V.w / r.width / c.z; c.y -= dy * V.h / r.height / c.z; clampCam();
  }
  function resetCam() { Object.assign(world.cam, { z: 1, x: V.x + V.w / 2, y: V.y + V.h / 2 }); }
  function scale() { return canvas.getBoundingClientRect().width / V.w; }

  function init(cv) {
    canvas = cv; canvas.width = V.w; canvas.height = V.h;
    ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
    buildTileTypes(); drawTerrain(); initDecor();
    requestAnimationFrame(frame);
  }

  return {
    init, world, pos, addEnt, removeEnt, addGround, initDecor, tween, wait, ease, jump, sparks, floatIcon, floatText, SKULL,
    clientFromIso, clientFromWorld, worldFromClient, zoneAt, spaceAt, zoomAt, panBy, resetCam, ZMIN, ZMAX, scale, hash,
  };
})();
