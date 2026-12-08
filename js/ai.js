'use strict';
/* Computergegner – portiert aus Board.getIAChoice / scoreActionSpace / scoreCards.
   Kleine Korrekturen: Fahne wird nicht mehr sinnlos genommen, Markt/Kornspeicher-Bugs behoben,
   Schlachthof/Restaurant/Kran werden bewertet. */

SSF.ai = (() => {
  function scoreCards(game, bo) {
    const house = bo.houses().length;
    return game.cards.map((type) => {
      const d = SSF.BUILDINGS[type];
      if (!bo.have(d.cost)) return -1;
      let score = d.cost.length + d.vp;
      if (house <= 2) score *= 0.5;
      if (type === 'house') score += 12 - game.round * 1.5;
      if (type === 'fireplace') score += 2;
      return score;
    });
  }

  function scoreSpaces(game, bo, cardScores, isCurrent) {
    const house = bo.houses().length;
    const food = bo.res.food;
    const foodCoef = food > 0 ? house / food : 3;
    const fc = (n) => n * foodCoef;
    const tc = (n) => n * (1 - game.round / SSF.CFG.ROUNDS);
    const animals = bo.animals().length;
    const folksLeft = bo.folks.length - (isCurrent ? 1 : 0);
    const out = new Map();
    for (const sp of game.spaces) {
      if (!sp.isAvailableFor(bo)) { out.set(sp, -1); continue; }
      let score = 0;
      switch (sp.type) {
        case 'forest':
          score += tc(sp.res.length);
          if (bo.getBuilding('grove')) score += tc(0.5);
          if (house <= 2 && bo.res.wood < 3) score += 1.5;
          break;
        case 'fishing':
          score += fc(sp.res.length);
          if (bo.getBuilding('boat')) score += fc(0.5);
          break;
        case 'quarry': score += tc(sp.res.length * 1.5); break;
        case 'granary':
          score += sp.res.length;
          if (bo.res.grain === 0) score += 3 - house;
          if (bo.animals('sheep').length >= 2 && bo.landFor('sheep')) score += 1.6;
          if (bo.animals('cattle').length >= 2 && bo.landFor('cattle')) score += 1.6;
          break;
        case 'workshop': score += Math.max(0, ...cardScores); break;
        case 'watermill': score += bo.res.grain; break;
        case 'plough': {
          score += 1;
          if (bo.lands.length === 0) score += 2.25;
          const a = game.space('market').animals.length;
          const b = Math.min(bo.emptyFields().length, bo.res.grain) * 2.5;
          score += Math.max(a, b);
          break;
        }
        case 'market': {
          const free = [0, 0, 0];
          for (const l of bo.lands) {
            if (l.grain > 0) continue;
            const f = SSF.ANIMALS_PER_FIELD - l.animals.length;
            if (f < SSF.ANIMALS_PER_FIELD) free[l.animals[0].type === 'sheep' ? 0 : 1] += f; else free[2] += f;
          }
          for (const an of sp.animals) {
            let id = an.type === 'sheep' ? 0 : 1;
            if (free[id] === 0) id = 2;
            if (free[id] > 0) { free[id]--; score += 1.5; }
          }
          if (score === 0) score = fc(2);
          break;
        }
        case 'school': score += -10; break;
        case 'flag':
          if (game.first !== bo.side) score += 3 + Math.random() * 2; else score -= 2;
          if (folksLeft > 1) score *= 0.5;
          break;
        case 'bridge': score += game.round * animals / 3; break;
        case 'use':
          switch (sp.building.type) {
            case 'fireplace': score += fc(3); break;
            case 'church': score += 4.5; break;
            case 'bakery': score += fc(2.5); break;
            case 'slaughterhouse': score += 2 + fc(1.5); break;
            case 'restaurant': score += food - 3 >= house ? 3.5 : -1; break;
            case 'crane': score += Math.max(0, ...cardScores) * 0.9; break;
          }
          break;
      }
      out.set(sp, score);
    }
    return out;
  }

  function chooseSpace(game, bo) {
    const cs = game.boards.map((b) => scoreCards(game, b));
    const ss = game.boards.map((b) => scoreSpaces(game, b, cs[b.side], b === bo));
    const noise = 3.5 - game.dif;
    let best = -Infinity, pick = null;
    for (const sp of game.spaces) {
      const mine = ss[bo.side].get(sp);
      if (mine === -1) continue;
      const score = mine + ss[1 - bo.side].get(sp) * 0.5 + Math.random() * noise;
      if (score > best) { best = score; pick = sp; }
    }
    return pick || game.spaces.find((s) => s.isAvailableFor(bo));
  }

  function chooseCard(game, bo) {
    const sc = scoreCards(game, bo);
    let best = 0, idx = -1;
    sc.forEach((s, i) => { if (s > best) { best = s; idx = i; } });
    return idx;
  }

  return { chooseSpace, chooseCard, scoreCards };
})();
