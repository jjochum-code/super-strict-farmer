'use strict';
/* Reine Regelberechnungen ohne Grafik – vom Spiel, von der Hungerwarnung und von den Tests genutzt. */

SSF.rules = (() => {
  /* Was passiert beim Essen am Rundenende? Ernte kommt vorher, neue Bauern kommen danach. */
  function feedPlan(n, res, harvest = 0) {
    let food = res.food, grain = res.grain + harvest, vp = res.vp;
    const out = { need: n, food: 0, grain: 0, vp: 0, starve: 0 };
    for (let i = 0; i < n; i++) {
      if (food > 0) { food--; out.food++; } else if (grain > 0) { grain--; out.grain++; } else if (vp > 0) { vp--; out.vp++; } else out.starve++;
    }
    out.status = out.starve ? 'starve' : out.vp ? 'vp' : out.grain ? 'grain' : 'ok';
    return out;
  }
  /* Vorschau für einen Spieler: alle lebenden Bauern, Ernte der eingesäten Felder */
  function forecast(board) {
    const harvest = board.lands.filter((l) => l.grain > 0).length;
    return Object.assign(feedPlan(board.folkCount(), board.res, harvest), { harvest });
  }
  /* Bonus am Spielende: [Nahrung, Getreide, Schafe, Rinder] */
  function finalBonus(res, sheep, cattle) {
    return [Math.floor(res.food / 4), Math.floor(res.grain / 3), Math.floor(sheep / 2), cattle];
  }
  /* Wertungsreihenfolge: Siegpunkte, Tiere, Getreide, Nahrung, Holz+Stein */
  function scoreKey(res, animals) { return [res.vp, animals, res.grain, res.food, res.wood + res.stone]; }
  /* Index des Siegers (bei völligem Gleichstand Spieler 0) */
  function winner(keys) {
    for (let i = 0; i < keys[0].length; i++) {
      if (keys[0][i] > keys[1][i]) return 0;
      if (keys[0][i] < keys[1][i]) return 1;
    }
    return 0;
  }
  return { feedPlan, forecast, finalBonus, scoreKey, winner };
})();
