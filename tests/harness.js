'use strict';
/* Lädt die Spiellogik ohne Browser: Grafik und Oberfläche werden durch sofort fertige Platzhalter ersetzt. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');

function load({ seed = 1 } = {}) {
  // reproduzierbarer Zufall
  let s = seed >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const math = Object.create(Math); math.random = rnd;

  const el = { classList: { add() {}, remove() {}, toggle() {} }, focus() {} };
  const ctx = {
    console, Math: math, Promise, setTimeout, clearTimeout, setInterval, clearInterval,
    localStorage: { getItem: () => 'de', setItem() {} }, navigator: { language: 'de' },
    document: { querySelector: () => el },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: pathToFileURL(path.join(ROOT, f)).href });
  run('js/i18n.js'); run('js/data.js'); run('js/rules.js');

  const SSF = ctx.SSF;
  const done = () => Promise.resolve();
  const errors = [];
  SSF.sfx = { play() {}, muted: true };
  SSF.view = {
    world: { now: 0, zones: [], spaces: [], ents: [], hover: null, turnFolk: null, flagSide: null, isleY: 0 },
    addEnt: (e) => { e.pz = 0; return e; }, removeEnt() {}, addGround() {},
    tween: (d, fn) => { fn(1); return done(); }, wait: done, ease: { out: (k) => k, inOut: (k) => k, in: (k) => k },
    jump: (e, x, y) => { e.px = x; e.py = y; return done(); },
    sparks() {}, floatIcon() {}, floatText() {}, SKULL: null,
    clientFromIso: () => ({ x: 0, y: 0 }), worldFromClient: () => ({ x: 320, y: 112 }),
  };
  SSF.hud = {
    fly: done, updatePanel() {}, toast() {}, setRound() {}, renderCards() {}, setStatus() {}, setActive() {}, restoreHint() {}, hideTip() {},
    resTarget: () => ({ x: 0, y: 0 }), center: () => ({ x: 0, y: 0 }), cardEl: () => el, playerName: (g, b) => String(b.side),
    hungerWarning: () => '', roundReport: done, showFinal: (g, bonus, res) => res(), showResult() {},
  };
  run('js/ai.js'); run('js/game.js');
  ctx.console = { ...console, error: (e) => errors.push(e) };
  return { SSF, errors };
}

module.exports = { load };
