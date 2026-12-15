'use strict';
/* HTML-Oberfläche: Spielerpanels, Gebäudekarten, Hinweise, fliegende Ressourcen, Overlays. */

SSF.hud = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const icon = (r, cls = 'ico') => `<img class="${cls}" src="${SSF.px.iconURL[r]}" alt="${SSF.t(r)}">`;

  /* ---------- Spielerpanels ---------- */
  function buildPanels(game) {
    for (const b of game.boards) {
      const p = $('#panel' + b.side); p.innerHTML = '';
      p.className = 'panel ' + SSF.COLORS[b.side].css;
      const name = b.ia ? SSF.t('cpu') : (game.players === 1 ? SSF.t('you') : SSF.t(b.side ? 'red' : 'blue'));
      p.appendChild(el('div', 'pname', `<span class="dot"></span>${name}`));
      const res = el('div', 'res');
      for (const r of SSF.RES) res.appendChild(el('div', 'chip' + (r === 'vp' ? ' vp' : ''), `${icon(r)}<b data-res="${r}">0</b>`)).title = SSF.t(r);
      p.appendChild(res);
      const extra = el('div', 'extra');
      extra.appendChild(el('div', 'chip small', `<img class="ico" src="${SSF.px.folkSprites[b.side].idle.toDataURL()}" alt=""><b data-k="folks">0</b>`)).title = SSF.t('farmers');
      extra.appendChild(el('div', 'chip small', `${icon('sheep')}<b data-k="sheep">0</b>`)).title = SSF.t('sheep');
      extra.appendChild(el('div', 'chip small', `${icon('cattle')}<b data-k="cattle">0</b>`)).title = SSF.t('cattle');
      p.appendChild(extra);
      const meal = el('div', 'meal'); meal.title = SSF.t('mealTip'); p.appendChild(meal);
      b.panel = p;
    }
  }
  function updatePanel(b) {
    if (!b.panel) return;
    for (const r of SSF.RES) {
      const n = b.panel.querySelector(`[data-res="${r}"]`);
      if (n && n.textContent !== String(b.res[r])) { n.textContent = b.res[r]; bump(n.parentNode); }
    }
    const set = (k, v) => { const n = b.panel.querySelector(`[data-k="${k}"]`); if (n && n.textContent !== String(v)) { n.textContent = v; bump(n.parentNode); } };
    set('folks', b.folkCount()); set('sheep', b.animals('sheep').length); set('cattle', b.animals('cattle').length);
    updateMeal(b);
  }
  /* Vorschau aufs Essen am Rundenende – damit niemand überraschend verhungert */
  const folkImg = (side) => `<img class="ico" src="${SSF.px.folkSprites[side].idle.toDataURL()}" alt="${SSF.t('farmers')}">`;
  function updateMeal(b) {
    const m = b.panel.querySelector('.meal'); if (!m) return;
    const f = SSF.rules.forecast(b);
    const parts = ['food', 'grain', 'vp'].filter((r) => f[r]).map((r) => `−${f[r]}${icon(r)}`);
    let html = `<span class="ml">${SSF.t('meal')}</span><span class="mv">${f.need}×${folkImg(b.side)} → ${parts.join(' ') || '–'}</span>`;
    if (f.starve) html += `<span class="ms">${SSF.t('mealStarve', { n: f.starve })}</span>`;
    if (m.dataset.h !== html) { m.innerHTML = html; m.dataset.h = html; }
    m.className = 'meal ' + f.status;
  }
  function hungerWarning(b) {
    const f = SSF.rules.forecast(b);
    if (f.status === 'ok' || f.status === 'grain') return '';
    const key = f.starve ? 'warnStarve' : 'warnHunger';
    return ` <span class="warn">${SSF.t(key, { n: f.need, f: b.res.food, s: f.starve })}</span>`;
  }

  /* ---------- Bilanz am Rundenende ---------- */
  function roundReport(game, stats, net) {
    const delta = (k, v) => `<span class="dl ${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : '−'}${Math.abs(v)}${k === 'folks' ? folkImg(0) : icon(k)}</span>`;
    const col = (b) => {
      const s = stats[b.side], n = net[b.side], rows = [];
      if (s.harvest) rows.push([SSF.t('repHarvest'), delta('grain', s.harvest)]);
      const eat = ['food', 'grain', 'vp'].filter((r) => s.eat[r]).map((r) => delta(r, -s.eat[r])).join(' ');
      if (eat) rows.push([SSF.t('repEat'), eat]);
      if (s.starved) rows.push([SSF.t('repStarved'), `<span class="dl down">${s.starved}×${folkImg(b.side)}</span>`]);
      if (s.born) rows.push([SSF.t('repBorn'), `<span class="dl up">+1${folkImg(b.side)}</span>`]);
      const nk = ['wood', 'stone', 'grain', 'food', 'vp', 'sheep', 'cattle', 'folks'].filter((k) => n[k]);
      const netHtml = nk.length ? nk.map((k) => delta(k, n[k]).replace(folkImg(0), folkImg(b.side))).join(' ') : `<i>${SSF.t('repNothing')}</i>`;
      return `<div class="rcol ${SSF.COLORS[b.side].css}"><h3><span class="sym"></span>${playerName(game, b)}</h3>
        ${rows.map(([k, v]) => `<div class="rrow"><span>${k}</span><span>${v}</span></div>`).join('')}
        <div class="rrow net"><span>${SSF.t('repNet')}</span><span>${netHtml}</span></div></div>`;
    };
    const r = el('div', 'report', `<h2>${SSF.t('report', { r: game.round })}</h2><div class="rcols">${game.boards.map(col).join('')}</div>
      <div class="rfoot">${SSF.t('repAuto')}</div><div class="rbar"><i></i></div>`);
    r.tabIndex = -1;
    $('#stage').appendChild(r); r.focus({ preventScroll: true });
    const AUTO = 9000 / SSF.speed;
    r.querySelector('.rbar i').style.animationDuration = AUTO + 'ms';
    return new Promise((res) => {
      let done = false;
      const end = () => {
        if (done) return; done = true;
        clearInterval(iv); clearTimeout(to); window.removeEventListener('keydown', key, true);
        r.classList.add('out'); setTimeout(() => r.remove(), 250); SSF.sfx.play('toc'); res();
      };
      const key = (e) => { if ($('#overlay').classList.contains('show') || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); end(); };
      const to = setTimeout(end, AUTO);
      const iv = setInterval(() => { if (!game.alive) end(); }, 200);
      r.addEventListener('pointerup', end);
      window.addEventListener('keydown', key, true);
    });
  }
  function bump(n) { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }
  function setActive(side) { for (const s of [0, 1]) $('#panel' + s).classList.toggle('active', s === side); }
  function resTarget(b, r) {
    const key = SSF.RES.includes(r) ? `[data-res="${r}"]` : `[data-k="${r}"]`;
    return center(b.panel.querySelector(key).parentNode.querySelector('img'));
  }
  function center(n) { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* ---------- Karten ---------- */
  function renderCards(game, opts = {}) {
    const box = $('#cards'); box.innerHTML = '';
    game.cards.forEach((type, i) => {
      const d = SSF.BUILDINGS[type], [name] = SSF.buildingText(type);
      const c = el('button', 'card');
      c.type = 'button'; c.dataset.i = i;
      c.innerHTML = `<div class="cost">${d.cost.map((r) => icon(r)).join('')}</div>
        <img class="bimg" src="${SSF.px.buildingURL[type]}" alt="">
        <div class="vps">${Array(d.vp).fill(icon('vp', 'ico s')).join('')}</div>
        <div class="cname">${name}</div>`;
      if (opts.choosing) {
        const ok = opts.board.have(d.cost);
        c.classList.add(ok ? 'can' : 'cant'); c.disabled = !ok;
      }
      c.dataset.type = type;
      c.querySelectorAll('img').forEach((im) => { im.draggable = false; });
      c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showCardHint(type, '', c); });
      c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideTip(); });
      c.addEventListener('focus', () => showCardHint(type, '', c));
      c.addEventListener('blur', () => hideTip());
      box.appendChild(c);
    });
  }
  function cardEl(i) { return $(`#cards .card[data-i="${i}"]`); }

  /* ---------- Hinweiszeile: nur noch Status („Wer ist dran, was ist zu tun“) ---------- */
  let status = '';
  function setStatus(html) { status = html; $('#hint').innerHTML = html; }
  function restoreHint() { hideTip(); }

  /* ---------- Infobox beim Überfahren / Antippen ---------- */
  const REFILL = { forest: ['wood', 'wood'], fishing: ['food', 'food'], granary: ['grain'], quarry: ['stone'] };
  const GIVES = {   // [zahlst du, bekommst du]
    school: [[], ['food', 'food']], watermill: [['grain'], ['vp']], bridge: [['grain', 'sheep', 'cattle'], ['vp', 'vp', 'vp', 'vp']],
    bakery: [['grain'], ['food', 'food', 'food', 'food', 'food']], church: [[], ['vp']],
    slaughterhouse: [['cattle'], ['vp', 'food', 'food', 'food']], restaurant: [['food', 'food', 'food'], ['vp', 'vp']],
    fireplace: [['sheep'], ['food', 'food']],
  };
  function icons(list) {
    const counts = {}; list.forEach((r) => { counts[r] = (counts[r] || 0) + 1; });
    return Object.keys(counts).map((r) => `<span class="tq">${icon(r)}${counts[r] > 1 ? '×' + counts[r] : ''}</span>`).join('');
  }
  const row = (label, html) => `<div class="trow"><span>${label}</span><span class="tv">${html}</span></div>`;
  function tipEl() {
    let t = $('#tip');
    if (!t) { t = el('div', 'tip'); t.id = 'tip'; t.setAttribute('role', 'tooltip'); document.body.appendChild(t); }
    return t;
  }
  function showTip(title, body, anchor) {
    const t = tipEl();
    t.innerHTML = `<div class="th">${title}</div><div class="tb">${body}</div>`;
    t.classList.add('show');
    const w = t.offsetWidth, h = t.offsetHeight, m = 6;
    const x = Math.max(m, Math.min(window.innerWidth - w - m, anchor.x - w / 2));
    let y = anchor.y - h - 10;
    if (y < m) y = Math.min(window.innerHeight - h - m, (anchor.y2 || anchor.y) + 10);
    t.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  let tipSpace = null;   // offene Infobox eines Aktionsplatzes → wird laufend aktualisiert
  function hideTip() { tipSpace = null; const t = $('#tip'); if (t) t.classList.remove('show'); }
  setInterval(() => {
    if (!tipSpace) return;
    const t = $('#tip'); if (!t || !t.classList.contains('show')) return;
    const { sp, extra } = tipSpace, g = SSF.main.game;
    if (!g || !g.spaces.includes(sp)) { hideTip(); return; }
    const pickable = g.pick && !g.pick.board.ia && g.pick.spaces.includes(sp);
    showSpaceHint(sp, pickable ? extra : ''); tipSpace = { sp, extra };
  }, 350);
  const rectAnchor = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, y2: r.bottom }; };
  function spaceAnchor(sp) {
    const a = SSF.view.clientFromIso(sp.px, sp.py, 8), z = SSF.view.scale() * SSF.view.world.cam.z;
    return { x: a.x, y: a.y - 22 * z, y2: a.y + 10 * z };
  }

  function showSpaceHint(sp, extra) {
    const game = SSF.main.game; if (!game) return;
    tipSpace = { sp, extra };
    const typ = sp.building ? sp.building.type : sp.type;
    const [name, desc] = sp.building ? SSF.buildingText(typ) : SSF.actionText(typ);
    let rows = '';
    if (REFILL[typ] || typ === 'market') {
      const now = typ === 'market' ? sp.animals.map((a) => a.type) : sp.res;
      rows += row(SSF.t('tipHere'), now.length ? icons(now) : `<i>${SSF.t('tipEmpty')}</i>`);
      rows += row(SSF.t('tipRefill'), typ === 'market' ? icons(['sheep']) + '/' + icons(['cattle']) : icons(REFILL[typ]));
    }
    if (GIVES[typ]) {
      const [pay, get] = GIVES[typ];
      if (pay.length) rows += row(SSF.t('tipPay'), typ === 'fireplace' ? icons(['sheep']) + '/' + icons(['cattle']) : icons(pay));
      rows += row(SSF.t('tipGet'), icons(get));
    }
    const name_ = (side) => playerName(game, game.boards[side]);
    const st = [];
    if (sp.building) st.push(SSF.t('ownedBy', { p: name_(sp.building.owner) }));
    if (sp.occupant) st.push(SSF.t('occupiedBy', { p: name_(sp.occupant.side) }));
    else if (sp.priv !== null) st.push(SSF.t('onlyFor', { p: name_(sp.priv) }));
    else if (game.pick && !game.pick.board.ia && !game.pick.spaces.includes(sp)) st.push(SSF.t('notNow'));
    showTip(name, `${rows ? `<div class="trows">${rows}</div>` : ''}<p>${desc}</p>${st.length ? `<div class="tst">${st.join(' · ')}</div>` : ''}${extra ? `<div class="tex">${extra}</div>` : ''}`, spaceAnchor(sp));
  }
  function showCardHint(type, extra, node) {
    tipSpace = null;
    const [n, d] = SSF.buildingText(type), b = SSF.BUILDINGS[type];
    let rows = row(SSF.t('tipCost'), icons(b.cost));
    if (b.vp) rows += row(SSF.t('tipVp'), icons(Array(b.vp).fill('vp')));
    node = node || document.querySelector(`#cards .card[data-type="${type}"]`);
    const anchor = node ? rectAnchor(node) : { x: window.innerWidth / 2, y: window.innerHeight - 20 };
    showTip(n, `<div class="trows">${rows}</div><p>${d}</p>${extra ? `<div class="tex">${extra}</div>` : ''}`, anchor);
  }
  function showInfo(title, text, extra, node) {
    tipSpace = null;
    const anchor = node ? rectAnchor(node) : rectAnchor($('#hint'));
    showTip(title, `<p>${text}</p>${extra ? `<div class="tex">${extra}</div>` : ''}`, anchor);
  }
  function setRound(n, max) {
    $('#round').textContent = n > max ? SSF.t('finalCount') : `${SSF.t('round')} ${n}/${max}`;
    bump($('#round'));
  }

  /* ---------- fliegende Ressourcen (DOM-Overlay über allem) ---------- */
  function fly(r, from, to, delay = 0, dur = 520) {
    return new Promise((res) => {
      setTimeout(() => {
        const img = document.createElement('img');
        img.src = SSF.px.iconURL[r]; img.className = 'flyer';
        const size = Math.max(16, Math.round(SSF.view.scale() * 10));
        img.style.width = img.style.height = size + 'px';
        document.body.appendChild(img);
        const t0 = performance.now(), d = dur / SSF.speed, arc = -Math.min(80, Math.hypot(to.x - from.x, to.y - from.y) * 0.25);
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / d), q = SSF.view.ease.inOut(k);
          const x = from.x + (to.x - from.x) * q, y = from.y + (to.y - from.y) * q + Math.sin(Math.PI * k) * arc;
          img.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${1 + Math.sin(Math.PI * k) * 0.35})`;
          if (k < 1) requestAnimationFrame(tick); else { img.remove(); res(); }
        };
        requestAnimationFrame(tick);
      }, delay / SSF.speed);
    });
  }

  /* ---------- Overlays ---------- */
  function overlay(html, cls = '') {
    const o = $('#overlay'); o.className = 'overlay show ' + cls; o.innerHTML = `<div class="box">${html}</div>`; return o;
  }
  function closeOverlay() { const o = $('#overlay'); o.className = 'overlay'; o.innerHTML = ''; }

  function showRules() {
    const o = overlay(`<h2>${SSF.t('rules')}</h2><div class="rules">${SSF.t('rulesHtml')}</div><button class="btn" id="rulesClose">${SSF.t('close')}</button>`, 'rules-ov');
    o.querySelector('#rulesClose').onclick = closeOverlay;
  }

  function showFinal(game, bonus, onNext) {
    const rows = [['food', 'bonusFood'], ['grain', 'bonusGrain'], ['sheep', 'bonusSheep'], ['cattle', 'bonusCattle']];
    const col = (b, i) => `<div class="fcol ${SSF.COLORS[b.side].css}"><h3>${playerName(game, b)}</h3>
      ${rows.map(([r, k], j) => `<div class="frow">${icon(r)}<span>${SSF.t(k)}</span><b>+${bonus[i][j]}</b></div>`).join('')}</div>`;
    const o = overlay(`<h2>${SSF.t('finalCount')}</h2><div class="final">${game.boards.map(col).join('')}</div><button class="btn" id="fNext">${SSF.t('continue')}</button>`, 'final-ov');
    o.querySelector('#fNext').onclick = () => { closeOverlay(); onNext(); };
  }
  function showResult(game, winner, onAgain, onMenu) {
    let title;
    if (game.players === 1) title = winner.ia ? SSF.t('defeat') : SSF.t('victory');
    else title = SSF.t('wins', { p: playerName(game, winner) });
    const cols = game.boards.map((b) => `<div class="fcol ${SSF.COLORS[b.side].css} ${b === winner ? 'win' : ''}"><h3>${playerName(game, b)}</h3><div class="big">${icon('vp')} ${b.res.vp}</div></div>`).join('');
    const o = overlay(`<h2 class="result ${SSF.COLORS[winner.side].css}">${title}</h2><div class="final">${cols}</div>
      <div class="btns"><button class="btn" id="rAgain">${SSF.t('again')}</button><button class="btn alt" id="rMenu">${SSF.t('menu')}</button></div>`, 'result-ov');
    o.querySelector('#rAgain').onclick = () => { closeOverlay(); onAgain(); };
    o.querySelector('#rMenu').onclick = () => { closeOverlay(); onMenu(); };
  }
  function playerName(game, b) {
    if (game.players === 1) return b.ia ? SSF.t('cpu') : SSF.t('you');
    return SSF.t(b.side ? 'red' : 'blue');
  }
  function toast(text, side) {
    const t = el('div', 'toast ' + (side !== undefined ? SSF.COLORS[side].css : ''), text);
    $('#stage').appendChild(t); setTimeout(() => t.remove(), 2200);
  }

  return { buildPanels, updatePanel, hungerWarning, roundReport, setActive, resTarget, center, renderCards, cardEl, setStatus, showInfo, restoreHint, showSpaceHint, showCardHint, hideTip, setRound, fly, overlay, closeOverlay, showRules, showFinal, showResult, playerName, toast, icon };
})();
