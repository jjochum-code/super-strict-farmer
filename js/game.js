'use strict';
/* Spielregeln und Ablauf – portiert aus Game.hx, Board.hx, ActionSpace.hx und seq/*.hx */

SSF.ABORT = { abort: true };

SSF.Game = (() => {
  const V = () => SSF.view, H = () => SSF.hud;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Feld (Land) ---------- */
  class Land {
    constructor(board, sqId) {
      this.kind = 'field'; this.board = board; this.owner = board.side; this.sq = SSF.sq(sqId);
      this.grain = 0; this.animals = []; this.spawn = 0;
    }
    hasSpaceFor(type) {
      if (this.grain > 0) return false;
      if (this.animals.length === 0) return true;
      return this.animals[0].type === type && this.animals.length < SSF.ANIMALS_PER_FIELD;
    }
    randomPos() { return { x: this.sq.x - 0.15 - Math.random() * 0.7, y: this.sq.y - 0.15 - Math.random() * 0.7 }; }
  }

  /* ---------- Spieler (Board) ---------- */
  class Board {
    constructor(game, side, ia) {
      this.game = game; this.side = side; this.ia = ia;
      this.res = { wood: 0, stone: 0, grain: 0, food: 0, vp: 0 };
      this.buildings = []; this.lands = []; this.folks = []; this.allFolks = [];
    }
    folkCount() { return this.allFolks.filter((f) => !f.dead).length; }
    animals(type) { const a = []; for (const l of this.lands) for (const an of l.animals) if (!type || an.type === type) a.push(an); return a; }
    landFor(type) { return this.lands.find((l) => l.hasSpaceFor(type)) || null; }
    emptyFields() { return this.lands.filter((l) => l.animals.length === 0 && l.grain === 0); }
    primeAnimal() { for (const l of this.lands) if (l.animals.length) return l.animals[0]; return null; }
    houses() { return this.buildings.filter((b) => b.type === 'house'); }
    getBuilding(t) { return this.buildings.find((b) => b.type === t) || null; }
    have(cost) {
      const r = { ...this.res, sheep: this.animals('sheep').length, cattle: this.animals('cattle').length };
      for (const c of cost) { if (!(r[c] > 0)) return false; r[c]--; }
      return true;
    }
    extractAnimals(types) {
      const out = [];
      for (const t of types) {
        const an = this.animals(t)[0]; if (!an) continue;
        an.land.animals.splice(an.land.animals.indexOf(an), 1); an.land = null; out.push(an);
      }
      return out;
    }
  }

  /* ---------- Aktionsplatz ---------- */
  class Space {
    constructor(game, data, building) {
      this.game = game; this.data = data; this.type = data.type; this.building = building || null;
      this.px = data.px; this.py = data.py; this.res = []; this.animals = [];
      this.occupant = null; this.priv = null; this.autoReturn = false;
    }
    isAvailableFor(bo) {
      if (this.occupant) return false;
      if (this.priv !== null && this.priv !== bo.side) return false;
      const g = this.game;
      const canBuild = () => g.cards.some((c) => bo.have(SSF.BUILDINGS[c].cost));
      switch (this.type) {
        case 'workshop': return canBuild();
        case 'watermill': return bo.have(['grain']);
        case 'bridge': return bo.have(['grain', 'sheep', 'cattle']);
        case 'plough': return (bo.res.grain > 0 && bo.emptyFields().length > 0) || bo.lands.length < SSF.MAX_LANDS;
        case 'use':
          switch (this.building.type) {
            case 'fireplace': return !!bo.primeAnimal();
            case 'bakery': return bo.have(['grain']);
            case 'slaughterhouse': return bo.have(['cattle']);
            case 'restaurant': return bo.have(['food', 'food', 'food']);
            case 'crane': return canBuild();
          }
      }
      return true;
    }
    refill() {
      switch (this.type) {
        case 'forest': this.res.push('wood', 'wood'); break;
        case 'fishing': this.res.push('food', 'food'); break;
        case 'granary': this.res.push('grain'); break;
        case 'quarry': this.res.push('stone'); break;
        case 'market': this.addAnimal(['cattle', 'sheep', 'sheep'][(Math.random() * 3) | 0]); break;
      }
    }
    addAnimal(type) {
      const an = V().addEnt({ kind: 'animal', type, px: this.px + 1, py: this.py, land: null });
      this.animals.push(an); this.layoutAnimals();
      V().sparks(an.px, an.py, 6, 0.4);
    }
    layoutAnimals() {
      const n = this.animals.length, ec = Math.max(0.25, 0.8 / n), my = 0.1 - (n - 1) * ec * 0.5;
      this.animals.forEach((an, i) => { an.px = this.px + 1; an.py = this.py + i * ec + my; });
    }
    name() { return this.building ? SSF.buildingText(this.building.type)[0] : SSF.actionText(this.type)[0]; }
  }

  /* ---------- Spiel ---------- */
  class Game {
    constructor(players, dif) {
      this.players = players; this.dif = dif; this.alive = true;
      this.round = 0; this.first = 0;
      this.boards = [new Board(this, 0, false), new Board(this, 1, players === 1)];
      this.spaces = SSF.ACTIONS.map((d) => new Space(this, d));
      const extra = shuffle(SSF.EXTRA_CARDS.slice()).slice(0, 4);
      this.cards = SSF.START_CARDS.concat(extra);
      this.pick = null; this.cardPick = null;
      const w = V().world; w.spaces = this.spaces; w.zones = []; w.turnFolk = null; w.flagSide = null;
    }
    ck() { if (!this.alive) throw SSF.ABORT; }
    space(type) { return this.spaces.find((s) => s.type === type); }

    /* ----- Punkte auf dem Bildschirm ----- */
    ptSpace(sp) { return V().clientFromIso(sp.px, sp.py, 10); }
    ptEnt(e) { return V().clientFromIso(e.px, e.py, 12); }
    ptLand(l) { return V().clientFromIso(l.sq.x - 0.5, l.sq.y - 0.5, 4); }
    ptBoard(b, r) { return H().resTarget(b, r); }

    /* Ressourcen fliegen zum Spieler; Zählung beim Ankommen */
    async give(board, list, from) {
      const jobs = list.map((r, i) => H().fly(r, typeof from === 'function' ? from() : from, this.ptBoard(board, r), i * 90).then(() => {
        board.res[r]++; H().updatePanel(board); SSF.sfx.play('get');
      }));
      if (list.length) SSF.sfx.play('res');
      await Promise.all(jobs); this.ck();
    }
    /* Spieler bezahlt: sofort abziehen, dann zum Ziel fliegen */
    async pay(board, list, to) {
      const res = list.filter((r) => !SSF.ANIMALS.includes(r));
      const ans = board.extractAnimals(list.filter((r) => SSF.ANIMALS.includes(r)));
      const target = typeof to === 'function' ? to() : to;
      const jobs = res.map((r, i) => { const from = this.ptBoard(board, r); board.res[r]--; return H().fly(r, from, target, i * 90); });
      H().updatePanel(board);
      for (const an of ans) {
        const w = V().worldFromClient(target.x, target.y);
        jobs.push(this.animalTo(an, w));
      }
      if (list.length) SSF.sfx.play('res');
      await Promise.all(jobs); this.ck(); H().updatePanel(board);
    }
    async animalTo(an, w) {
      // Zielpunkt in Iso-Koordinaten zurückrechnen
      const ix = ((w.x - 320) / SSF.CFG.BW + (w.y - 112) / SSF.CFG.BH) / 2, iy = ((w.y - 112) / SSF.CFG.BH - (w.x - 320) / SSF.CFG.BW) / 2;
      an.busy = true; await V().jump(an, ix, iy, 450, 16); V().removeEnt(an); V().sparks(ix, iy, 6, 0.3);
    }
    /* Tiere zum Spieler: auf freie Felder, sonst gehen sie verloren */
    async receiveAnimals(board, ans) {
      const jobs = ans.map((an, i) => new Promise((res) => setTimeout(res, i * 120)).then(async () => {
        const land = board.landFor(an.type);
        an.busy = true;
        if (land) {
          land.animals.push(an); an.land = land; const p = land.randomPos();
          await V().jump(an, p.x, p.y, 500, 18); an.busy = false; H().updatePanel(board);
        } else {
          const side = board.side === 0 ? { x: -1, y: 10 } : { x: 10, y: -1 };
          await V().jump(an, side.x, side.y, 600, 24); V().removeEnt(an);
        }
      }));
      await Promise.all(jobs); this.ck(); H().updatePanel(board);
    }

    /* ----- Gebäude & Felder ----- */
    addBuilding(board, type) {
      const id = SSF.LOC_BUILDINGS[board.side][board.buildings.length];
      const s = SSF.sq(id);
      const b = V().addEnt({ kind: 'building', type, owner: board.side, px: s.x, py: s.y, sq: s, spawn: 0 });
      board.buildings.push(b);
      V().tween(500, (k) => { b.spawn = V().ease.out(k); });
      V().sparks(s.x, s.y, 18, 1.2);
      if (this.round > 0) SSF.sfx.play('build');
      let sp = null;
      if (SSF.PUBLIC_ACTION_BUILDINGS.includes(type) || SSF.PRIVATE_ACTION_BUILDINGS.includes(type)) {
        sp = new Space(this, { type: 'use', squares: [id], px: s.x + 0.4, py: s.y + 0.4, anim: 'activate' }, b);
        if (SSF.PRIVATE_ACTION_BUILDINGS.includes(type)) { sp.priv = board.side; sp.autoReturn = true; }
        this.spaces.push(sp);
      }
      return { b, sp: SSF.PUBLIC_ACTION_BUILDINGS.includes(type) ? sp : null };
    }
    addLand(board) {
      if (board.lands.length >= SSF.MAX_LANDS) return null;
      const land = new Land(board, SSF.LOC_LANDS[board.side][board.lands.length]);
      board.lands.push(land); V().addGround(land);
      V().tween(450, (k) => { land.spawn = V().ease.out(k); });
      V().sparks(land.sq.x - 0.5, land.sq.y - 0.5, 28, 1.6, ['#ffffff', '#e8c28a', '#a5713f']);
      return land;
    }

    /* ----- Bauern ----- */
    addFolk(board, house) {
      const f = V().addEnt({ kind: 'folk', side: board.side, board, house, px: house.px + 0.5, py: house.py + 0.5, scale: 0, seed: Math.random() * 10 });
      f.bornAt = V().world.now;
      board.folks.push(f); board.allFolks.push(f);
      V().tween(400, (k) => { f.scale = V().ease.out(k); }).then(() => { f.scale = 1; });
      V().sparks(f.px, f.py, 16, 0.6); SSF.sfx.play('birth');
      H().updatePanel(board);
      return f;
    }
    snapshot(b) { return { ...b.res, sheep: b.animals('sheep').length, cattle: b.animals('cattle').length, folks: b.folkCount() }; }
    homePos(f) { return { x: f.house.px + 0.5, y: f.house.py + 0.5 }; }

    /* ================= Ablauf ================= */
    async run() {
      try {
        await this.intro();
        for (;;) {
          await this.playRound();
          if (this.round >= SSF.CFG.ROUNDS) break;
          await this.endOfRound();
        }
        await this.gameOver();
      } catch (e) { if (e !== SSF.ABORT) { console.error(e); } }
    }

    async intro() {
      const w = V().world;
      w.isleY = 340; H().setRound(1, SSF.CFG.ROUNDS);
      await V().tween(1100, (k) => { w.isleY = 340 * Math.pow(1 - k, 2); }); this.ck();
      w.isleY = 0;
      H().renderCards(this); document.querySelector('#cards').classList.add('deal');
      await V().wait(300); this.ck();
      for (const b of this.boards) {
        for (const r of SSF.RES) b.res[r] = 0;
        b.res.food = SSF.CFG.START_FOOD; H().updatePanel(b);
        for (let i = 0; i < SSF.CFG.START_HOUSES; i++) this.addBuilding(b, 'house');
      }
      SSF.sfx.play('build');
      await V().wait(500); this.ck();
      this.first = Math.random() < 0.5 ? 0 : 1;
      w.flagSide = this.first; SSF.sfx.play('jingle');
      const fl = this.space('flag');
      await this.give(this.boards[1 - this.first], Array(SSF.CFG.FLAG_BONUS_FOOD).fill('food'), () => this.ptSpace(fl));
      await V().wait(250); this.ck();
      for (const b of this.boards) for (const h of b.houses()) this.addFolk(b, h);
      await V().wait(600); this.ck();
    }

    async playRound() {
      this.round++;
      H().setRound(this.round, SSF.CFG.ROUNDS);
      this.roundStart = this.boards.map((b) => this.snapshot(b));
      for (const sp of this.spaces) sp.refill();
      let players = this.boards.filter((b) => b.folks.length > 0);
      let cid = this.first % players.length;
      while (players.length > 0) {
        const cur = players[cid];
        const folk = cur.folks[cur.folks.length - 1];
        H().setActive(cur.side);
        const sp = cur.ia ? await this.aiTurn(cur, folk) : await this.humanTurn(cur, folk);
        this.ck();
        cur.folks.pop();
        await this.place(cur, folk, sp); this.ck();
        if (cur.folks.length === 0) players.splice(cid, 1); else cid++;
        if (players.length) cid %= players.length;
      }
      H().setActive(-1);
      await this.returnHome();
    }

    async aiTurn(cur, folk) {
      H().setStatus(SSF.t('thinking', { p: H().playerName(this, cur) }));
      V().world.turnFolk = folk;
      await V().wait(650); this.ck();
      V().world.turnFolk = null;
      return SSF.ai.chooseSpace(this, cur);
    }
    humanTurn(cur, folk) {
      const avail = this.spaces.filter((s) => s.isAvailableFor(cur));
      V().world.turnFolk = folk;
      V().world.zones = avail.map((s) => ({ space: s, side: cur.side }));
      const who = this.players === 2 ? `<span class="who ${SSF.COLORS[cur.side].css}">${SSF.t('turnOf', { p: H().playerName(this, cur) })}</span> ` : '';
      H().setStatus(who + SSF.t('chooseSpace') + H().hungerWarning(cur));
      return new Promise((resolve) => { this.pick = { board: cur, spaces: avail, resolve }; });
    }
    resolvePick(sp) {
      if (!this.pick || !this.pick.spaces.includes(sp)) return;
      const r = this.pick.resolve; this.pick = null;
      V().world.zones = []; V().world.hover = null; V().world.turnFolk = null;
      SSF.sfx.play('fly'); r(sp);
    }

    /* Bauer setzen und Aktion ausführen */
    async place(cur, folk, sp) {
      sp.occupant = folk;
      await V().jump(folk, sp.px, sp.py, 420, 18); this.ck();
      await this.execute(cur, folk, sp); this.ck();
      if (sp.autoReturn && sp.occupant === folk) {
        sp.occupant = null; cur.folks.push(folk);
        const h = this.homePos(folk); folk.working = false;
        await V().jump(folk, h.x, h.y, 380, 16); this.ck();
      }
      H().updatePanel(cur);
    }

    async execute(cur, folk, sp) {
      folk.working = true; folk.task = sp.type === 'use' ? sp.building.type : sp.type;
      const at = () => this.ptSpace(sp);
      const takeAll = async () => {
        const jobs = [];
        if (sp.res.length) { const list = sp.res.splice(0); jobs.push(this.give(cur, list, at)); }
        if (sp.animals.length) { const ans = sp.animals.splice(0); jobs.push(this.receiveAnimals(cur, ans)); }
        await Promise.all(jobs);
      };
      const bonus = async (bt) => {
        const b = cur.getBuilding(bt);
        if (b) { V().sparks(b.px, b.py, 10, 0.6); await this.give(cur, ['food'], () => this.ptEnt(b)); }
      };
      switch (sp.type) {
        case 'forest': await Promise.all([bonus('grove'), takeAll()]); break;
        case 'fishing': await Promise.all([bonus('boat'), takeAll()]); break;
        case 'quarry': await takeAll(); break;
        case 'granary': {
          const jobs = [bonus('hen_house'), takeAll()];
          // Nachwuchs: ab 2 Tieren einer Art ein weiteres, falls Platz
          for (const t of SSF.ANIMALS) {
            if (cur.animals(t).length < 2) continue;
            const land = cur.landFor(t); if (!land) continue;
            const p = land.randomPos();
            const an = V().addEnt({ kind: 'animal', type: t, px: p.x, py: p.y, land });
            land.animals.push(an); V().sparks(p.x, p.y, 10, 0.3, ['#ff7eb0', '#ffffff']);
            V().floatText(p.x, p.y, '+1', '#ffffff');
          }
          H().updatePanel(cur);
          await Promise.all(jobs); break;
        }
        case 'plough':
          SSF.sfx.play('plow');
          if (cur.res.grain > 0 && cur.emptyFields().length > 0) {
            const fields = cur.emptyFields().slice(0, cur.res.grain);
            await Promise.all(fields.map(async (f, i) => {
              const from = this.ptBoard(cur, 'grain'); cur.res.grain--; H().updatePanel(cur);
              await H().fly('grain', from, this.ptLand(f), i * 120); f.grain = 3; V().sparks(f.sq.x - 0.5, f.sq.y - 0.5, 14, 1.4, ['#ffd95a', '#ffffff']);
            }));
            this.ck();
          } else {
            this.addLand(cur); await V().wait(500);
          }
          break;
        case 'workshop': {
          const free = await this.build(cur);
          if (free) await this.freeAction(cur, folk, free);
          break;
        }
        case 'watermill':
          await this.pay(cur, ['grain'], at); await this.give(cur, ['vp'], at); break;
        case 'market':
          if ((sp.animals.some((a) => a.type === 'sheep') && cur.landFor('sheep')) || (sp.animals.some((a) => a.type === 'cattle') && cur.landFor('cattle'))) await takeAll();
          else await this.give(cur, ['food', 'food'], at);
          break;
        case 'flag':
          if (this.first !== cur.side) {
            this.first = cur.side; V().world.flagSide = cur.side; SSF.sfx.play('jingle');
            V().sparks(8.0, 6.9, 20, 0.8);
          }
          await V().wait(400);
          break;
        case 'school': await this.give(cur, ['food', 'food'], at); break;
        case 'bridge':
          await this.pay(cur, ['grain', 'sheep', 'cattle'], at); await this.give(cur, ['vp', 'vp', 'vp', 'vp'], at); break;
        case 'use': await this.useBuilding(cur, folk, sp); break;
      }
      folk.working = false;
    }

    async useBuilding(cur, folk, sp) {
      const b = sp.building, at = () => this.ptEnt(b);
      switch (b.type) {
        case 'fireplace': {
          const an = cur.primeAnimal(); if (!an) break;
          an.land.animals.splice(an.land.animals.indexOf(an), 1); an.land = null; H().updatePanel(cur);
          an.busy = true; await V().jump(an, b.px, b.py, 450, 16); V().removeEnt(an);
          V().sparks(b.px, b.py, 12, 0.5, ['#ff8a1e', '#ffd23f']);
          await this.give(cur, ['food', 'food'], at); break;
        }
        case 'bakery': await this.pay(cur, ['grain'], at); await this.give(cur, ['food', 'food', 'food', 'food', 'food'], at); break;
        case 'church': await this.give(cur, ['vp'], at); break;
        case 'slaughterhouse': await this.pay(cur, ['cattle'], at); await this.give(cur, ['vp', 'food', 'food', 'food'], at); break;
        case 'restaurant': await this.pay(cur, ['food', 'food', 'food'], at); await this.give(cur, ['vp', 'vp'], at); break;
        case 'crane': {
          const free = await this.build(cur);
          if (free) await this.freeAction(cur, folk, free);
          break;
        }
      }
    }

    /* Gratis-Aktion direkt nach dem Bau (Bäckerei, Kirche, Schlachthof, Restaurant) */
    async freeAction(cur, folk, sp) {
      if (!sp.isAvailableFor(cur)) return;
      const prev = this.spaces.find((s) => s.occupant === folk);
      if (prev && prev.autoReturn) prev.occupant = null;   // Kran: Bauer bleibt im neuen Gebäude
      sp.occupant = folk;
      folk.working = false;
      SSF.sfx.play('fly');
      await V().jump(folk, sp.px, sp.py, 380, 16); this.ck();
      folk.working = true; folk.task = sp.building.type;
      await this.useBuilding(cur, folk, sp);
    }

    /* Bauen: Karte wählen, bezahlen, Gebäude erscheint */
    async build(cur) {
      const idx = cur.ia ? SSF.ai.chooseCard(this, cur) : await this.chooseCardHuman(cur);
      this.ck();
      if (idx < 0) return null;
      const type = this.cards[idx], d = SSF.BUILDINGS[type];
      const cardPt = H().center(H().cardEl(idx));
      H().cardEl(idx).classList.add('picked');
      await this.pay(cur, d.cost, cardPt);
      this.cards.splice(idx, 1); H().renderCards(this);
      const { b, sp } = this.addBuilding(cur, type);
      SSF.sfx.play('build');
      await V().wait(350); this.ck();
      if (d.vp) await this.give(cur, Array(d.vp).fill('vp'), () => this.ptEnt(b));
      if (type === 'weaver') {
        const n = cur.animals('sheep').length >> 1;
        if (n) await this.give(cur, Array(n).fill('vp'), () => this.ptEnt(b));
      }
      return sp;
    }
    chooseCardHuman(cur) {
      H().renderCards(this, { choosing: true, board: cur });
      H().setStatus(SSF.t('chooseCard'));
      document.querySelector('#cards').classList.add('choosing');
      if (SSF.kbMode) { const c = document.querySelector('#cards .card.can'); if (c) c.focus(); }
      return new Promise((resolve) => { this.cardPick = { board: cur, resolve }; });
    }
    resolveCard(i) {
      if (!this.cardPick) return;
      const type = this.cards[i]; if (!type || !this.cardPick.board.have(SSF.BUILDINGS[type].cost)) return;
      const r = this.cardPick.resolve; this.cardPick = null;
      document.querySelector('#cards').classList.remove('choosing');
      SSF.sfx.play('select'); H().restoreHint(); r(i);
    }

    /* ----- Rundenende: heimkehren, ernten, füttern, Nachwuchs ----- */
    async returnHome() {
      const jobs = [];
      SSF.sfx.play('fly');
      for (const sp of this.spaces) {
        const f = sp.occupant; if (!f) continue;
        sp.occupant = null;
        if (f.dead || f.board.folks.includes(f)) continue;
        f.board.folks.push(f); f.working = false;
        const h = this.homePos(f);
        jobs.push(V().jump(f, h.x, h.y, 500, 22));
      }
      await Promise.all(jobs); this.ck();
      await V().wait(250); this.ck();
    }

    async endOfRound() {
      H().setStatus('');
      const stats = this.boards.map(() => ({ harvest: 0, eat: { food: 0, grain: 0, vp: 0 }, starved: 0, born: 0 }));
      // Ernte
      const jobs = [];
      for (const b of this.boards) for (const l of b.lands) if (l.grain > 0) { l.grain--; stats[b.side].harvest++; jobs.push(this.give(b, ['grain'], () => this.ptLand(l))); }
      await Promise.all(jobs); this.ck();
      if (jobs.length) await V().wait(250);
      // Füttern & Nachwuchs
      for (const b of this.boards) {
        const free = b.houses().filter((h) => !b.allFolks.some((f) => !f.dead && f.house === h));
        Object.assign(stats[b.side], await this.feed(b)); this.ck();
        if (free.length) { stats[b.side].born = 1; this.addFolk(b, free[0]); H().toast(SSF.t('newFarmer'), b.side); await V().wait(450); this.ck(); }
      }
      await V().wait(300); this.ck();
      // Bilanz der Runde
      const net = this.boards.map((b, i) => { const a = this.snapshot(b), o = this.roundStart[i], d = {}; for (const k in a) d[k] = a[k] - o[k]; return d; });
      await H().roundReport(this, stats, net); this.ck();
    }

    async feed(b) {
      const jobs = [], st = { eat: { food: 0, grain: 0, vp: 0 }, starved: 0 };
      for (const f of b.folks.slice()) {
        let r = null;
        if (b.res.food > 0) r = 'food'; else if (b.res.grain > 0) r = 'grain'; else if (b.res.vp > 0) r = 'vp';
        if (r) {
          const from = this.ptBoard(b, r); b.res[r]--; st.eat[r]++;
          jobs.push(H().fly(r, from, this.ptEnt(f), jobs.length * 110, 450));
        } else {
          st.starved++; f.dead = true; b.folks.splice(b.folks.indexOf(f), 1);
          V().removeEnt(f); V().floatIcon(f.px, f.py, V().SKULL, 70); V().sparks(f.px, f.py, 10, 0.5, ['#bbbbbb', '#ffffff']);
          SSF.sfx.play('death'); H().toast(SSF.t('starve'), b.side);
        }
      }
      H().updatePanel(b);
      await Promise.all(jobs);
      return st;
    }

    /* ----- Spielende ----- */
    async gameOver() {
      H().setRound(SSF.CFG.ROUNDS + 1, SSF.CFG.ROUNDS);
      H().setStatus(''); V().world.zones = []; V().world.turnFolk = null;
      document.querySelector('#cards').classList.add('gone');
      const bonus = this.boards.map((b) => SSF.rules.finalBonus(b.res, b.animals('sheep').length, b.animals('cattle').length));
      await new Promise((res) => H().showFinal(this, bonus, res)); this.ck();
      await Promise.all(this.boards.map((b, i) => {
        const n = bonus[i].reduce((a, c) => a + c, 0);
        const from = SSF.view.clientFromIso(b.side ? 9 : 3, b.side ? 3 : 9, 30);
        return this.give(b, Array(n).fill('vp'), from);
      }));
      await V().wait(500); this.ck();
      const win = SSF.rules.winner(this.boards.map((b) => SSF.rules.scoreKey(b.res, b.animals().length)));
      const winner = this.boards[win], loser = this.boards[1 - win];
      for (const f of winner.allFolks) if (!f.dead) f.mood = 'happy';
      for (const f of loser.allFolks) if (!f.dead) f.mood = 'sad';
      SSF.sfx.play(this.players === 1 && winner.ia ? 'lose' : 'win');
      await V().wait(900); this.ck();
      H().showResult(this, winner, () => SSF.main.startGame(this.players, this.dif), () => SSF.main.toTitle());
    }
  }

  return Game;
})();
