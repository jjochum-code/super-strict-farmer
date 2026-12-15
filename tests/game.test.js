'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./harness');

function newGame(seed = 7) {
  const { SSF, errors } = load({ seed });
  const g = new SSF.Game(1, 1);
  g.boards[0].ia = true;               // beide Seiten spielt die KI
  return { SSF, g, errors };
}

test('Start: 2 Häuser, 2 Bauern, 4 Nahrung, Ausgleich für den Zweiten, 9 Karten', async () => {
  const { g } = newGame();
  await g.intro();
  for (const b of g.boards) { assert.equal(b.houses().length, 2); assert.equal(b.folkCount(), 2); }
  const second = g.boards[1 - g.first];
  assert.equal(second.res.food, 6);
  assert.equal(g.boards[g.first].res.food, 4);
  assert.equal(g.cards.length, 9);
});

test('Auffüllen: Wald +2 Holz, Teich +2 Nahrung, Speicher +1 Getreide, Steinbruch +1 Stein, Markt +1 Tier', () => {
  const { g } = newGame();
  for (const sp of g.spaces) sp.refill();
  assert.equal(g.space('forest').res.length, 2);
  assert.equal(g.space('fishing').res.length, 2);
  assert.equal(g.space('granary').res.length, 1);
  assert.equal(g.space('quarry').res.length, 1);
  assert.equal(g.space('market').animals.length, 1);
});

test('Pflug: ohne Getreide neues Feld, mit Getreide und leerem Feld säen (1 → 3)', async () => {
  const { g } = newGame();
  await g.intro();
  const b = g.boards[0], f = b.folks[0], pl = g.space('plough');
  await g.execute(b, f, pl);
  assert.equal(b.lands.length, 1);
  b.res.grain = 1;
  await g.execute(b, f, pl);
  assert.equal(b.lands.length, 1);
  assert.equal(b.lands[0].grain, 3);
  assert.equal(b.res.grain, 0);
});

test('Rundenende: Ernte, Essen, Verhungern und neuer Bauer', async () => {
  const { g } = newGame();
  await g.intro();
  const b = g.boards[0];
  g.round = 1; g.roundStart = g.boards.map((x) => g.snapshot(x));
  g.addLand(b); b.lands[0].grain = 3;
  b.res.food = 0; b.res.grain = 0; b.res.vp = 0;   // 2 Bauern, 1 Ernte → einer verhungert
  g.addBuilding(b, 'house');                       // leeres Haus → neuer Bauer
  await g.endOfRound();
  assert.equal(b.lands[0].grain, 2);
  assert.equal(b.res.grain, 0);
  assert.equal(b.folkCount(), 2);                  // 2 − 1 verhungert + 1 neu
  assert.equal(b.allFolks.filter((f) => f.dead).length, 1);
});

test('Markt: ohne Platz gibt es 2 Nahrung, mit Feld kommen die Tiere', async () => {
  const { g } = newGame();
  await g.intro();
  const b = g.boards[0], m = g.space('market');
  m.addAnimal('sheep');
  const food = b.res.food;
  await g.execute(b, b.folks[0], m);
  assert.equal(b.res.food, food + 2);
  g.addLand(b);
  await g.execute(b, b.folks[0], m);
  assert.equal(b.animals('sheep').length, 1);
});

test('Ein Feld hält höchstens 4 Tiere einer Art', () => {
  const { g } = newGame();
  const b = g.boards[0];
  const l = g.addLand(b);
  for (let i = 0; i < 4; i++) l.animals.push({ type: 'sheep' });
  assert.equal(l.hasSpaceFor('sheep'), false);
  assert.equal(b.landFor('sheep'), null);
});

test('Bauen: Kosten werden bezahlt, Karte verschwindet, Gebäude gehört dem Spieler', async () => {
  const { g } = newGame();
  await g.intro();
  const b = g.boards[0];
  b.res.wood = 3; b.res.grain = 1;
  const before = g.cards.filter((c) => c === 'house').length;
  g.cards = ['house'].concat(g.cards.filter((c) => c !== 'house'));
  await g.build(b);
  assert.equal(b.houses().length, 3);
  assert.equal(b.res.wood, 0);
  assert.ok(g.cards.filter((c) => c === 'house').length < Math.max(1, before));
});

test('Ganze Partie KI gegen KI läuft fehlerfrei durch (mehrere Startwerte)', async () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const { g, errors } = newGame(seed);
    await g.run();
    assert.deepEqual(errors, [], 'Fehler bei Startwert ' + seed);
    assert.equal(g.round, 12);
    for (const b of g.boards) assert.ok(b.res.vp >= 0);
  }
});
