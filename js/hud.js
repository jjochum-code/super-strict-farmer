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
      c.addEventListener('pointerenter', () => showCardHint(type));
      c.addEventListener('pointerleave', () => restoreHint());
      c.addEventListener('focus', () => showCardHint(type));
      box.appendChild(c);
    });
  }
  function cardEl(i) { return $(`#cards .card[data-i="${i}"]`); }

  /* ---------- Hinweiszeile ---------- */
  let status = '';
  function setStatus(html) { status = html; $('#hint').innerHTML = html; $('#hint').classList.remove('info'); }
  function showInfo(title, text, extra = '') { $('#hint').innerHTML = `<b>${title}</b> ${text}${extra ? ' <em>' + extra + '</em>' : ''}`; $('#hint').classList.add('info'); }
  function restoreHint() { $('#hint').innerHTML = status; $('#hint').classList.remove('info'); }
  function showSpaceHint(sp, extra) {
    if (sp.building) { const [n, d] = SSF.buildingText(sp.building.type); showInfo(n, d, extra); }
    else { const [n, d] = SSF.actionText(sp.type); showInfo(n, d, extra); }
  }
  function showCardHint(type, extra) {
    const [n, d] = SSF.buildingText(type);
    const cost = SSF.BUILDINGS[type].cost.map((r) => icon(r)).join('');
    showInfo(n, d + ' <span class="hcost">' + cost + '</span>', extra);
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

  return { buildPanels, updatePanel, setActive, resTarget, center, renderCards, cardEl, setStatus, showInfo, restoreHint, showSpaceHint, showCardHint, setRound, fly, overlay, closeOverlay, showRules, showFinal, showResult, playerName, toast, icon };
})();
