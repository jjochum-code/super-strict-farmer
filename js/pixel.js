'use strict';
/* Pixel-Art-Werkzeuge und alle Sprites (prozedural gezeichnet, keine Bilddateien nötig).
   Look nach dem Original (LD23-Video): Holzwände mit Strohdächern, sattes Gras,
   dunkle runde Bäume, orangehäutige Bauern, alles ohne schwarze Konturen. */

SSF.px = (() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };

  /* Scanline-Polygonfüllung mit ganzen Pixeln → knackige Kanten ohne Antialiasing */
  function fillPoly(ctx, pts, color) {
    ctx.fillStyle = color;
    let minY = Infinity, maxY = -Infinity;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    minY = Math.floor(minY); maxY = Math.ceil(maxY);
    for (let y = minY; y < maxY; y++) {
      const sy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1);
      }
    }
  }
  function fillCircle(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      const w = Math.round(Math.sqrt(r * r - y * y + r * 0.6));
      ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1);
    }
  }
  function fillEllipse(ctx, cx, cy, rx, ry, color) {
    ctx.fillStyle = color;
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.6))));
      if (w > 0) ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1);
    }
  }
  function line(ctx, x0, y0, x1, y1, color) {
    ctx.fillStyle = color;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
    for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), 1, 1);
  }
  function diamond(cx, cy, hw, hh) { return [[cx - hw, cy], [cx, cy - hh], [cx + hw, cy], [cx, cy + hh]]; }

  /* Iso-Punkt: u läuft nach rechts unten, v nach links unten, z nach oben */
  const iso = (cx, cy) => (u, v, z = 0) => [cx + u - v, cy + (u + v) / 2 - z];

  /* Iso-Quader: Grundfläche-Mittelpunkt (cx,cy), halbe Breite hw, Höhe H */
  function box(ctx, cx, cy, hw, H, top, left, right) {
    const hh = hw / 2;
    fillPoly(ctx, [[cx - hw, cy - H], [cx, cy + hh - H], [cx, cy + hh], [cx - hw, cy]], left);
    fillPoly(ctx, [[cx, cy + hh - H], [cx + hw, cy - H], [cx + hw, cy], [cx, cy + hh]], right);
    if (top) fillPoly(ctx, diamond(cx, cy - H, hw, hh), top);
  }
  /* Quader mit getrennten Ausdehnungen a (u) und b (v) */
  function block(ctx, cx, cy, a, b, H, top, left, right) {
    const P = iso(cx, cy);
    fillPoly(ctx, [P(-a, b), P(a, b), P(a, b, H), P(-a, b, H)], left);
    fillPoly(ctx, [P(a, b), P(a, -b), P(a, -b, H), P(a, b, H)], right);
    if (top) fillPoly(ctx, [P(-a, -b, H), P(a, -b, H), P(a, b, H), P(-a, b, H)], top);
  }
  function roof(ctx, cx, cy, hw, H, R, left, right, back) {
    const e = hw + 2, eh = e / 2, y = cy - H, ap = [cx, y - R];
    fillPoly(ctx, [[cx - e, y], [cx, y - eh], ap], back || right);
    fillPoly(ctx, [[cx, y - eh], [cx + e, y], ap], back || right);
    fillPoly(ctx, [[cx - e, y], [cx, y + eh], ap], left);
    fillPoly(ctx, [[cx, y + eh], [cx + e, y], ap], right);
  }

  /* Satteldach-Haus wie im Original: Holzwände, Strohdach, First entlang u */
  const STRAW = { top: '#f0c21a', hi: '#ffe066', eave: '#b98a08', back: '#c99a0c', end: '#d9a810' };
  const WOOD = { l: '#8a5424', r: '#64391a', plank: '#5a3216', door: '#3a200c', win: '#2e1a0a' };
  function gable(ctx, cx, cy, o) {
    const a = o.a, b = o.b, H = o.H, R = o.R, ov = o.ov === undefined ? 2 : o.ov;
    const P = iso(cx, cy), w = o.wall || WOOD, r = o.roof || STRAW;
    const ez = H - ov * R / b;               // Traufhöhe mit Überstand
    // hintere Dachfläche (rechts oben sichtbar)
    fillPoly(ctx, [P(-a - ov, 0, H + R), P(a + ov, 0, H + R), P(a + ov, -b - ov, ez), P(-a - ov, -b - ov, ez)], r.back);
    // Wände
    fillPoly(ctx, [P(-a, b), P(a, b), P(a, b, H), P(-a, b, H)], w.l);
    fillPoly(ctx, [P(a, b), P(a, -b), P(a, -b, H), P(a, 0, H + R), P(a, b, H)], w.r);
    // Bretterfugen
    if (o.planks !== false) {
      ctx.fillStyle = w.plank;
      for (let k = 3; k < H; k += 3) {
        const p0 = P(-a, b, k), p1 = P(a, b, k);
        line(ctx, p0[0], p0[1], p1[0] - 1, p1[1], w.plank);
      }
    }
    // Tür links, Fenster rechts
    if (o.door !== false) {
      const dp = P(o.doorU || 0, b, 0);
      fillPoly(ctx, [[dp[0] - 2, dp[1] - 1], [dp[0] + 2, dp[1] + 1], [dp[0] + 2, dp[1] - 6], [dp[0] - 2, dp[1] - 8]], w.door);
    }
    if (o.win !== false) {
      const wp = P(a, 0, Math.max(3, H - 4));
      ctx.fillStyle = w.win; ctx.fillRect(Math.round(wp[0]) - 1, Math.round(wp[1]) - 1, 2, 3);
    }
    // vordere Dachfläche
    fillPoly(ctx, [P(-a - ov, 0, H + R), P(a + ov, 0, H + R), P(a + ov, b + ov, ez), P(-a - ov, b + ov, ez)], r.top);
    // Strohstruktur
    ctx.fillStyle = r.hi;
    for (let i = 1; i < 2 * (a + ov); i += 3) {
      const q = P(-a - ov + i, b * 0.25, H + R * 0.75);
      ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 2);
    }
    const t0 = P(-a - ov, 0, H + R), t1 = P(a + ov, 0, H + R);
    line(ctx, t0[0], t0[1], t1[0], t1[1], r.hi);
    // Traufkante und Stirnseite
    const e0 = P(-a - ov, b + ov, ez), e1 = P(a + ov, b + ov, ez);
    line(ctx, e0[0], e0[1], e1[0], e1[1], r.eave);
    const g0 = P(a + ov, 0, H + R), g1 = P(a + ov, b + ov, ez);
    line(ctx, g0[0], g0[1], g1[0], g1[1], r.end);
  }

  /* Pixel-Karten: jeder Buchstabe = eine Farbe der Palette, '.' = transparent */
  function drawMap(ctx, map, pal, ox = 0, oy = 0) {
    for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) {
      const ch = map[y][x]; if (ch === '.' || ch === ' ') continue;
      ctx.fillStyle = pal[ch] || '#f0f'; ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
  function fromMap(map, pal) {
    const [c, x] = mk(map[0].length, map.length); drawMap(x, map, pal); return c;
  }

  /* ---------- Ressourcen-Icons (10×10) ---------- */
  const ICON_MAPS = {
    wood: [['......dd..', '.....dbbd.', '....dbbbld', '...dbbbld.', '..dbbbld..', '.ttbbld...', 'tyytld....', 'tyTyt.....', 'tyyt......', '.tt.......'],
      { d: '#4e2c0e', b: '#a0622a', l: '#6e3e16', t: '#9a6a32', y: '#e8c890', T: '#b98a4a' }],
    stone: [['..........', '...dddd...', '..dwwggd..', '.dwwgggdd.', '.dwggggggd', 'dggggggggd', 'dgggggggsd', 'dggggggssd', '.dsssssssd', '..ddddddd.'],
      { d: '#4c4c50', w: '#eeeeee', g: '#adadb0', s: '#7c7c80' }],
    grain: [['.......kk.', '......kyyk', '.....kyYyk', '....kyYyk.', '...kyYyk..', '..kbbyk...', '.kybbk....', 'kyYk......', 'kyk.......', '.k........'],
      { k: '#8a5a06', y: '#ffd83a', Y: '#e0a810', b: '#a0622a' }],
    food: [['.....g....', '....gg.k..', '..rrrkrr..', '.rrwrrrrr.', 'rrwrrrrrrR', 'rrrrrrrrrR', 'rrrrrrrrRR', '.rrrrrrRR.', '..RRRRRR..', '...RRRR...'],
      { k: '#5a3410', g: '#3cb030', r: '#e8302a', R: '#a81a18', w: '#ffb0a0' }],
    vp: [['.kkkkkkkk.', 'kyyyyyyYYk', 'ykyyyyyYky', 'ykyyyyyYky', '.kyyyyYYk.', '..kyyyYk..', '...kyYk...', '....yY....', '..kyyyYk..', '..kkkkkk..'],
      { k: '#a87000', y: '#ffd63a', Y: '#e0a400' }],
    sheep: [['..........', '..wwwww...', '.wWwwwwwk.', 'wwwwwwwkfk', 'wwwwwwwkff', 'WwwwwwwWk.', '.WWWWWWW..', '..ff.ff...', '..ff.ff...', '..........'],
      { k: '#3a3434', w: '#fbfbf4', W: '#d6d2c4', f: '#4a4444' }],
    cattle: [['..........', '.......h.h', '.......kkk', '.bbbbbbkKk', 'bwwbbwwbkk', 'bbbwwbbbk.', 'bbbbbbbbb.', '.BBBBBBBB.', '.BB....BB.', '.BB....BB.'],
      { k: '#6a3a1a', K: '#ffd0b0', b: '#8a4a1c', w: '#f6f0e4', B: '#5e3010', h: '#e8e0c8' }],
  };
  const icons = {}, iconURL = {};
  for (const k in ICON_MAPS) { icons[k] = fromMap(ICON_MAPS[k][0], ICON_MAPS[k][1]); iconURL[k] = icons[k].toDataURL(); }

  /* ---------- Bauern: 14×16 (Körper 8×12 + Platz für Arme/Werkzeug), Anker unten Mitte (7,16) ----------
     Viele Posen wie im Original (birth/hello/jump/think/activate/flag/wood): Körper + Arme + Werkzeug
     werden pro Frame zusammengesetzt. Rot trägt Hosenträger, Blau einen hellen Kragen – so sind die
     Seiten auch ohne Farbe unterscheidbar. */
  const BODY = ['..hhhh..', '.hhhhhh.', '.hssssh.', '.sesses.', '..ssss..', '.BBccBB.', '.BBBBBB.', '.bBBBBb.', '.LLLLLL.', '.LL..LL.', '.LL..LL.', '.kk..kk.'];
  const BODY_RED = ['..hhhh..', '.hhhhhh.', '.hssssh.', '.sesses.', '..ssss..', '.BbBBbB.', '.BbBBbB.', '.bbBBbb.', '.LLLLLL.', '.LL..LL.', '.LL..LL.', '.kk..kk.'];
  const LEGS_WALK = ['.LL.LL..', 'LL...LL.', 'kk....kk'];
  const OX = 3, OY = 4, LX = OX, RX = OX + 7;
  const ARMS = {
    down: [[LX, 10, 's'], [LX, 11, 's'], [RX, 10, 's'], [RX, 11, 's']],
    L: [[LX, 10, 's'], [LX, 11, 's']],
    upR: [[RX, 9, 'B'], [RX + 1, 8, 's'], [RX + 1, 7, 's'], [RX + 1, 6, 's']],
    outR: [[RX, 9, 'B'], [RX + 1, 9, 's'], [RX + 2, 8, 's'], [RX + 2, 7, 's']],
    upL: [[LX, 9, 'B'], [LX - 1, 8, 's'], [LX - 1, 7, 's'], [LX - 1, 6, 's']],
    fwdR: [[RX, 10, 's'], [RX + 1, 11, 's'], [RX + 2, 11, 's']],
    chin: [[RX, 10, 's'], [RX, 9, 's'], [RX - 1, 8, 's']],
  };
  const TOOLS = {
    axeUp: [[RX + 1, 5, 'w'], [RX + 1, 4, 'w'], [RX + 1, 3, 'w'], [RX + 2, 2, 'g'], [RX + 2, 3, 'g'], [RX, 2, 'g'], [RX + 1, 2, 'G']],
    axeDown: [[RX + 3, 11, 'w'], [RX + 3, 12, 'g'], [RX + 3, 13, 'g'], [RX + 2, 13, 'G']],
    hamUp: [[RX + 1, 5, 'w'], [RX + 1, 4, 'w'], [RX, 3, 'G'], [RX + 1, 3, 'G'], [RX + 2, 3, 'G']],
    hamDown: [[RX + 3, 11, 'w'], [RX + 3, 12, 'G'], [RX + 3, 10, 'G']],
    rod1: [[RX + 3, 10, 'w'], [RX + 3, 9, 'w'], [RX + 4, 8, 'w'], [RX + 4, 7, 'w'], [RX + 4, 6, 'w']],
    rod2: [[RX + 3, 10, 'w'], [RX + 3, 9, 'w'], [RX + 3, 8, 'w'], [RX + 4, 7, 'w'], [RX + 4, 6, 'w'], [RX + 5, 6, 'w']],
    flag1: [[RX + 1, 9, 'w'], [RX + 1, 8, 'w'], [RX + 1, 7, 'w'], [RX + 1, 6, 'w'], [RX + 1, 5, 'w'], [RX + 1, 4, 'w'], [RX + 1, 3, 'w'], [RX + 2, 3, 'F'], [RX + 3, 3, 'F'], [RX + 2, 4, 'F'], [RX + 3, 4, 'f'], [RX + 2, 5, 'f']],
    flag2: [[RX + 1, 9, 'w'], [RX + 1, 8, 'w'], [RX + 1, 7, 'w'], [RX + 1, 6, 'w'], [RX + 1, 5, 'w'], [RX + 1, 4, 'w'], [RX + 1, 3, 'w'], [RX + 2, 3, 'F'], [RX + 3, 4, 'F'], [RX + 2, 4, 'F'], [RX + 3, 5, 'f'], [RX + 2, 5, 'f']],
  };
  const FOLK_FRAMES = {
    idle: { arms: ['down'] }, blink: { arms: ['down'], blink: true }, walk: { arms: ['down'], walk: true },
    waveA: { arms: ['L', 'upR'] }, waveB: { arms: ['L', 'outR'] },
    chop1: { arms: ['L', 'upR'], tool: 'axeUp' }, chop2: { arms: ['L', 'fwdR'], tool: 'axeDown' },
    ham1: { arms: ['L', 'upR'], tool: 'hamUp' }, ham2: { arms: ['L', 'fwdR'], tool: 'hamDown' },
    fish1: { arms: ['L', 'fwdR'], tool: 'rod1' }, fish2: { arms: ['L', 'fwdR'], tool: 'rod2' },
    flag1: { arms: ['L', 'upR'], tool: 'flag1' }, flag2: { arms: ['L', 'upR'], tool: 'flag2' },
    think: { arms: ['L', 'chin'] }, cheer: { arms: ['upL', 'upR'] },
    jump: { arms: ['upL', 'upR'], walk: true },
  };
  function folkFrame(side, f) {
    const c = SSF.COLORS[side];
    const pal = { h: '#6a3612', s: '#f2995a', e: '#3a1c0c', B: c.main, b: c.dark, c: c.light, L: '#2c3c94', k: '#1e1a30', w: '#7a4a1c', g: '#c8c8cc', G: '#7a7a80', F: c.main, f: c.dark };
    const map = (side ? BODY_RED : BODY).slice();
    if (f.blink) map[3] = '.ssssss.';
    if (f.walk) { map[9] = LEGS_WALK[0]; map[10] = LEGS_WALK[1]; map[11] = LEGS_WALK[2]; }
    const [cv, x] = mk(14, 16);
    drawMap(x, map, pal, OX, OY);
    const put = (list) => list.forEach(([px, py, k]) => { x.fillStyle = pal[k]; x.fillRect(px, py, 1, 1); });
    f.arms.forEach((a) => put(ARMS[a]));
    if (f.tool) put(TOOLS[f.tool]);
    return cv;
  }
  const folkSprites = [0, 1].map((side) => {
    const o = {}; for (const k in FOLK_FRAMES) o[k] = folkFrame(side, FOLK_FRAMES[k]);
    o.work = o.ham1; return o;
  });

  /* ---------- Titel-Helden (Polygon-Look wie im Original, gesichtslos) ---------- */
  function hero(side) {
    const [c, x] = mk(80, 88);
    const S = '#ea8a30', s = '#c4641a', L = '#f8a850', H = '#8c4c1a', h = '#5e3010', hl = '#b8702c';
    const B = side ? '#d8402c' : '#3a72cc', b = side ? '#9a2618' : '#244e98', bl = side ? '#f06a50' : '#5a92e6';
    // Oberarme / Schultern
    fillPoly(x, [[4, 52], [16, 44], [24, 52], [20, 80], [6, 82]], s);
    fillPoly(x, [[76, 52], [64, 44], [56, 52], [60, 80], [74, 82]], S);
    fillEllipse(x, 16, 52, 11, 9, S); fillEllipse(x, 64, 52, 11, 9, L);
    // Oberkörper
    fillPoly(x, [[18, 46], [62, 46], [60, 88], [20, 88]], S);
    if (side) {
      // offene rote Weste über nackter Brust
      fillPoly(x, [[18, 46], [32, 46], [36, 88], [20, 88]], B);
      fillPoly(x, [[48, 46], [62, 46], [60, 88], [44, 88]], b);
      fillPoly(x, [[18, 46], [24, 46], [26, 60], [20, 64]], bl);
      fillPoly(x, [[34, 52], [46, 52], [44, 60], [36, 60]], s);
    } else {
      // blaues Muskelshirt
      fillPoly(x, [[24, 46], [56, 46], [60, 88], [20, 88]], B);
      fillPoly(x, [[40, 46], [56, 46], [60, 88], [40, 88]], b);
      fillPoly(x, [[24, 46], [30, 46], [28, 66], [22, 70]], bl);
      fillPoly(x, [[32, 46], [48, 46], [44, 52], [36, 52]], S);
    }
    // verschränkte Unterarme
    fillPoly(x, [[6, 66], [52, 62], [56, 72], [10, 78]], S);
    fillPoly(x, [[28, 70], [74, 66], [72, 76], [30, 80]], s);
    fillPoly(x, [[8, 66], [40, 63], [40, 66], [10, 70]], L);
    fillEllipse(x, 72, 71, 6, 5, s);
    // Hals
    fillPoly(x, [[32, 34], [48, 34], [50, 47], [30, 47]], s);
    // Kopf (ohne Gesicht – wie im Original)
    fillPoly(x, [[26, 10], [54, 10], [58, 24], [54, 38], [44, 44], [36, 44], [26, 38], [22, 24]], S);
    fillPoly(x, [[44, 10], [54, 10], [58, 24], [54, 38], [44, 44]], s);
    fillPoly(x, [[28, 16], [36, 14], [34, 30], [28, 32]], L);
    // Haare: wild und strubbelig
    fillPoly(x, [[18, 28], [16, 14], [22, 4], [34, 0], [48, 1], [58, 6], [64, 16], [62, 30], [58, 22], [56, 14], [46, 14], [40, 18], [34, 13], [28, 18], [24, 16], [22, 30]], H);
    fillPoly(x, [[14, 18], [22, 12], [20, 22]], H); fillPoly(x, [[60, 10], [68, 14], [62, 18]], H);
    fillPoly(x, [[48, 1], [58, 6], [64, 16], [62, 30], [58, 22], [56, 14]], h);
    fillPoly(x, [[24, 6], [34, 2], [30, 8], [24, 12]], hl); fillPoly(x, [[38, 2], [46, 3], [42, 8]], hl);
    return c;
  }

  /* ---------- Gebäude (40×56, Ankerpunkt = Kachelmitte bei 20,50) ---------- */
  const BX = 20, BY = 50;
  const STONE = { l: '#a4a4a8', r: '#7a7a80', plank: '#8e8e94', door: '#4a3a2a', win: '#3a3a44' };
  const BUILD_DRAW = {
    house: (x) => { gable(x, BX, BY, { a: 8, b: 6, H: 8, R: 7 }); block(x, BX + 6, BY - 11, 1, 1, 6, '#6a6a70', '#a4a4a8', '#7a7a80'); },
    bakery: (x) => {
      gable(x, BX, BY, { a: 9, b: 6, H: 8, R: 7 });
      block(x, BX + 6, BY - 16, 2, 2, 10, '#5a5a5e', '#a4a4a8', '#7a7a80');
      x.fillStyle = '#ff9a1a'; x.fillRect(BX + 4, BY - 29, 2, 2); x.fillStyle = '#ffd83a'; x.fillRect(BX + 5, BY - 28, 1, 1);
    },
    church: (x) => {
      gable(x, BX - 2, BY + 1, { a: 8, b: 6, H: 9, R: 6, wall: STONE, planks: false });
      block(x, BX + 9, BY - 3, 4, 4, 18, null, '#b4b4b8', '#86868c');
      roof(x, BX + 9, BY - 3, 6, 18, 10, STRAW.top, STRAW.back);
      x.fillStyle = '#3a3a44'; x.fillRect(BX + 5, BY - 14, 2, 3); x.fillRect(BX + 11, BY - 15, 2, 3);
    },
    fireplace: (x) => {
      fillEllipse(x, BX, BY, 9, 5, '#6a6a70');
      fillEllipse(x, BX, BY - 1, 8, 4, '#a4a4a8');
      fillEllipse(x, BX, BY - 1, 5, 2, '#3a2a1a');
      fillPoly(x, [[BX - 4, BY - 1], [BX - 2, BY - 9], [BX, BY - 6], [BX + 2, BY - 13], [BX + 4, BY - 1]], '#ff7a12');
      fillPoly(x, [[BX - 2, BY - 1], [BX, BY - 7], [BX + 2, BY - 1]], '#ffd83a');
    },
    boat: (x) => {
      fillEllipse(x, BX, BY, 15, 6, '#3e85dc'); fillEllipse(x, BX, BY, 11, 4, '#5aa0ee');
      fillPoly(x, [[BX - 12, BY - 5], [BX + 10, BY - 5], [BX + 6, BY + 1], [BX - 8, BY + 1]], '#7a4a1c');
      x.fillStyle = '#a0622a'; x.fillRect(BX - 11, BY - 5, 21, 1);
      x.fillStyle = '#5a3410'; x.fillRect(BX - 1, BY - 27, 2, 22);
      fillPoly(x, [[BX + 1, BY - 26], [BX + 11, BY - 8], [BX + 1, BY - 8]], '#fbfbf4');
      fillPoly(x, [[BX - 1, BY - 22], [BX - 9, BY - 8], [BX - 1, BY - 8]], '#e0dccc');
    },
    grove: (x) => {
      const t = (tx, ty) => {
        x.fillStyle = '#5a3410'; x.fillRect(tx - 1, ty - 6, 2, 6);
        fillCircle(x, tx, ty - 10, 5, '#145a0a'); fillCircle(x, tx - 1, ty - 11, 3, '#2a8418');
        x.fillStyle = '#e8302a'; x.fillRect(tx - 3, ty - 11, 1, 1); x.fillRect(tx + 2, ty - 9, 1, 1); x.fillRect(tx, ty - 13, 1, 1);
      };
      t(BX - 6, BY - 2); t(BX + 6, BY - 2); t(BX, BY + 3);
    },
    hen_house: (x) => {
      gable(x, BX - 2, BY - 1, { a: 6, b: 5, H: 6, R: 5 });
      fillPoly(x, [[BX + 6, BY + 2], [BX + 14, BY - 2], [BX + 16, BY], [BX + 8, BY + 4]], '#c49a5a');
      x.fillStyle = '#fbfbf4'; x.fillRect(BX + 9, BY - 3, 4, 3); x.fillRect(BX + 12, BY - 5, 2, 2);
      x.fillStyle = '#e8302a'; x.fillRect(BX + 13, BY - 6, 1, 1); x.fillStyle = '#ffb02e'; x.fillRect(BX + 14, BY - 4, 1, 1);
    },
    statue: (x) => {
      block(x, BX, BY, 5, 5, 6, '#b4b4b8', '#9a9aa0', '#76767c');
      const g = '#a8a8ae', G = '#7e7e84';
      x.fillStyle = G; x.fillRect(BX - 2, BY - 22, 5, 12);
      x.fillStyle = g; x.fillRect(BX - 2, BY - 22, 3, 12); x.fillRect(BX - 2, BY - 27, 4, 4);
      x.fillRect(BX + 3, BY - 30, 2, 10); x.fillRect(BX - 4, BY - 21, 2, 6);
      x.fillStyle = G; x.fillRect(BX - 2, BY - 10, 2, 4); x.fillRect(BX + 1, BY - 10, 2, 4);
    },
    slaughterhouse: (x) => {
      gable(x, BX, BY, { a: 9, b: 6, H: 8, R: 7, wall: { l: '#9a4a36', r: '#6e3020', plank: '#7a3424', door: '#3a1a10', win: '#2e1410' } });
      x.fillStyle = '#e6e2d8'; x.fillRect(BX - 12, BY - 9, 4, 2); x.fillRect(BX - 11, BY - 11, 2, 6);
    },
    weaver: (x) => {
      gable(x, BX - 2, BY - 1, { a: 7, b: 6, H: 8, R: 7 });
      x.drawImage(icons.sheep, BX + 4, BY - 6);
      fillCircle(x, BX - 12, BY, 2, '#f6f2e8'); x.fillStyle = '#b8b0a0'; x.fillRect(BX - 14, BY, 5, 1);
    },
    restaurant: (x) => {
      gable(x, BX, BY, { a: 9, b: 6, H: 8, R: 7 });
      x.fillStyle = '#5a3410'; x.fillRect(BX - 15, BY - 14, 1, 14); x.fillStyle = '#fbfbf4'; x.fillRect(BX - 18, BY - 14, 6, 4);
      x.fillStyle = '#e8302a'; x.fillRect(BX - 16, BY - 13, 2, 2);
    },
    crane: (x) => {
      block(x, BX, BY, 6, 6, 3, '#a0622a', '#8a5424', '#64391a');
      x.fillStyle = '#6e3e16'; x.fillRect(BX - 1, BY - 38, 3, 36);
      x.fillStyle = '#a0622a'; x.fillRect(BX - 1, BY - 38, 1, 36);
      for (let i = 0; i < 15; i++) { x.fillStyle = '#6e3e16'; x.fillRect(BX + 1 + i, BY - 38 + Math.floor(i / 3), 1, 2); }
      x.fillStyle = '#6e3e16'; x.fillRect(BX - 7, BY - 37, 6, 2); x.fillStyle = '#7a7a80'; x.fillRect(BX - 8, BY - 36, 3, 4);
      x.fillStyle = '#3a2a1a'; x.fillRect(BX + 14, BY - 33, 1, 14); x.fillStyle = '#a4a4a8'; x.fillRect(BX + 12, BY - 19, 5, 3);
    },
  };
  const buildings = {}, buildingURL = {};
  for (const k in BUILD_DRAW) {
    const [c, x] = mk(40, 56); BUILD_DRAW[k](x); buildings[k] = c;
    // Kartenbild: Gebäude auf einem Grasblock, wie auf den Original-Karten
    const [cc, cx] = mk(48, 62);
    box(cx, 24, 56, 18, 5, '#2f9a16', '#7a5418', '#54380e');
    fillPoly(cx, diamond(24, 51, 18, 9), '#2f9a16');
    line(cx, 6, 51, 24, 60, '#46b424');
    cx.drawImage(c, 4, 1);
    buildingURL[k] = cc.toDataURL();
  }

  /* ---------- Deko & Aktionsplatz-Gebäude ---------- */
  const deco = {};
  function deco_(name, w, h, fn) { const [c, x] = mk(w, h); fn(x); deco[name] = c; }
  // runder Laubbaum, dunkelgrün wie im Original (Anker 11,26)
  deco_('tree', 22, 28, (x) => {
    fillEllipse(x, 11, 26, 7, 2, 'rgba(10,50,0,0.35)');
    x.fillStyle = '#4a2a0c'; x.fillRect(10, 16, 3, 10); x.fillStyle = '#6e4018'; x.fillRect(10, 16, 1, 10);
    fillCircle(x, 11, 10, 9, '#0a3304');
    fillCircle(x, 11, 9, 8, '#134d09');
    fillCircle(x, 8, 7, 5, '#1c640e'); fillCircle(x, 14, 11, 4, '#175a0c');
    fillCircle(x, 7, 5, 2, '#2a7c18');
  });
  deco_('tree2', 22, 28, (x) => {
    fillEllipse(x, 11, 26, 7, 2, 'rgba(10,50,0,0.35)');
    x.fillStyle = '#4a2a0c'; x.fillRect(10, 18, 3, 8);
    fillCircle(x, 11, 12, 8, '#0a3304'); fillCircle(x, 11, 11, 7, '#134d09');
    fillCircle(x, 9, 9, 4, '#1c640e'); fillCircle(x, 8, 7, 2, '#2a7c18');
  });
  deco_('rock', 14, 10, (x) => {
    fillPoly(x, [[1, 9], [3, 4], [7, 1], [11, 2], [13, 7], [12, 9]], '#5c5c60');
    fillPoly(x, [[3, 4], [7, 1], [11, 2], [8, 5]], '#a8a8ac'); fillPoly(x, [[1, 9], [3, 4], [8, 5], [7, 9]], '#86868a');
  });
  // Silo (Kornspeicher): brauner Turm mit Strohkuppel – Anker 16,60
  deco_('granary', 32, 64, (x) => {
    fillEllipse(x, 16, 58, 10, 4, 'rgba(10,50,0,0.35)');
    x.fillStyle = '#5a3416'; x.fillRect(9, 22, 14, 36);
    x.fillStyle = '#7a4a20'; x.fillRect(9, 22, 6, 36);
    x.fillStyle = '#44260e'; x.fillRect(20, 22, 3, 36);
    fillEllipse(x, 16, 58, 7, 2, '#44260e');
    x.fillStyle = '#2e1808'; [28, 36, 44].forEach((y) => x.fillRect(16, y, 2, 3));
    fillEllipse(x, 16, 21, 9, 4, '#b98a08');
    fillEllipse(x, 16, 18, 8, 6, '#f0c21a');
    fillEllipse(x, 14, 16, 4, 3, '#ffe066');
    x.fillStyle = '#f0c21a'; x.fillRect(15, 10, 2, 3);
  });
  // Heuballen neben dem Silo
  deco_('hay', 24, 14, (x) => {
    for (const [hx, hy] of [[5, 9], [12, 6], [18, 10]]) {
      block(x, hx, hy, 3, 2, 4, '#ffe066', '#f0c21a', '#b98a08');
    }
  });
  // Wassermühle: Haus mit Strohdach und Wasserrad – Anker 32,56
  deco_('mill', 64, 64, (x) => {
    gable(x, 30, 54, { a: 10, b: 7, H: 10, R: 8, doorU: -4 });
    // Das Wasserrad (44,50) dreht sich – es wird in view.js live gezeichnet
  });
  // Werkstatt: große Scheune mit Strohdach und Holzstapel – Anker 32,56
  deco_('workshop', 64, 64, (x) => {
    gable(x, 32, 54, { a: 12, b: 8, H: 10, R: 9 });
    // Holzstapel und Hackklotz
    block(x, 12, 58, 4, 2, 3, '#c89050', '#8a5424', '#64391a');
    x.fillStyle = '#e8c890'; x.fillRect(9, 56, 2, 2); x.fillRect(12, 57, 2, 2);
  });
  // Markt: Stände mit türkisen Planen auf Sandplatz – Anker 32,56
  deco_('market', 64, 64, (x) => {
    const stall = (sx, sy, cloth) => {
      x.fillStyle = '#5a3410'; x.fillRect(sx - 6, sy - 9, 1, 9); x.fillRect(sx + 6, sy - 9, 1, 9);
      block(x, sx, sy, 5, 3, 4, '#a0622a', '#8a5424', '#64391a');
      fillPoly(x, [[sx - 8, sy - 10], [sx, sy - 14], [sx + 8, sy - 10], [sx, sy - 6]], cloth);
      fillPoly(x, [[sx - 8, sy - 10], [sx, sy - 6], [sx, sy - 5], [sx - 8, sy - 9]], '#3a9a9a');
      x.fillStyle = '#e8302a'; x.fillRect(sx - 2, sy - 5, 2, 1); x.fillStyle = '#ffd83a'; x.fillRect(sx + 1, sy - 5, 2, 1);
    };
    stall(22, 46, '#8ad8d0'); stall(40, 40, '#8ad8d0'); stall(30, 58, '#a6e6dc');
  });
  // Schule: lange Scheune mit Strohdach – Anker 32,56
  deco_('school', 64, 64, (x) => {
    gable(x, 32, 54, { a: 14, b: 7, H: 9, R: 9, doorU: -6 });
  });
  // Pflug
  deco_('plough', 24, 16, (x) => {
    x.fillStyle = '#6e3e16'; for (let i = 0; i < 12; i++) x.fillRect(4 + i, 3 + Math.floor(i / 2), 1, 2);
    x.fillStyle = '#9a9aa0'; x.fillRect(15, 9, 5, 3); x.fillStyle = '#6a6a70'; x.fillRect(16, 12, 4, 1);
    x.fillStyle = '#6e3e16'; x.fillRect(3, 1, 2, 4);
  });
  // Fischerhütte am Teich – Anker 12,20
  deco_('hut', 24, 24, (x) => { gable(x, 12, 20, { a: 4, b: 4, H: 5, R: 4, win: false }); });
  // Trockengestell für Fische – Anker 12,16
  deco_('rack', 24, 18, (x) => {
    x.fillStyle = '#6e3e16';
    for (const [a, b] of [[3, 14], [11, 10], [13, 16], [21, 12]]) x.fillRect(a, b - 9, 1, 9);
    line(x, 3, 6, 11, 2, '#8a5424'); line(x, 13, 8, 21, 4, '#8a5424');
    line(x, 3, 6, 13, 8, '#8a5424'); line(x, 11, 2, 21, 4, '#8a5424');
  });

  return { mk, fillPoly, fillCircle, fillEllipse, line, diamond, iso, box, block, roof, gable, drawMap, fromMap, icons, iconURL, folkSprites, hero, buildings, buildingURL, deco };
})();
