'use strict';
/* Start, Titelbildschirm und Eingabe (Maus, Touch, Tastatur). */

SSF.main = (() => {
  const $ = (s) => document.querySelector(s);
  let game = null;
  let touchSel = null;       // erste Berührung (Touch: zweimal tippen bestätigt)
  let cardSel = null;

  /* ---------- Layout: Canvas so groß wie möglich, Pixel möglichst ganzzahlig ---------- */
  function fit() {
    const cv = $('#cv'), stage = $('#stage');
    const V = SSF.CFG.VIEW;
    const used = $('header.top').offsetHeight + $('#hint').offsetHeight + $('#cards').offsetHeight + ($('.layout').classList ? 0 : 0);
    const narrow = window.matchMedia('(max-width: 860px), (orientation: portrait)').matches;
    const panels = narrow ? $('#panel0').offsetHeight : 0;
    const availH = window.innerHeight - used - panels - 28;
    const availW = stage.clientWidth;
    let s = Math.min(availW / V.w, Math.max(120, availH) / V.h);
    if (s >= 2 && s - Math.floor(s) < 0.35) s = Math.floor(s);
    cv.style.width = Math.floor(V.w * s) + 'px';
    cv.style.height = Math.floor(V.h * s) + 'px';
  }

  /* ---------- Titelbildschirm ---------- */
  function buildTitle() {
    const t = $('#title');
    $('#heroL').src = SSF.px.hero(0).toDataURL();
    $('#heroR').src = SSF.px.hero(1).toDataURL();
    $('#menu').style.setProperty('--sheep', `url(${SSF.px.iconURL.sheep})`);
    renderMenu('main');
    t.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => { SSF.lang = b.dataset.lang; localStorage.setItem('ssf-lang', SSF.lang); applyLang(); renderMenu('main'); });
    applyLang();
  }
  function applyLang() {
    document.documentElement.lang = SSF.lang;
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('on', b.dataset.lang === SSF.lang));
    $('#btnRules').title = SSF.t('rules'); $('#btnSound').title = SSF.t('sound'); $('#btnMenu').title = SSF.t('menu');
  }
  function renderMenu(which) {
    const m = $('#menu'); m.innerHTML = '';
    const add = (label, fn, cls = '') => {
      const b = document.createElement('button'); b.className = 'mbtn ' + cls; b.type = 'button'; b.textContent = label;
      b.addEventListener('pointerenter', () => SSF.sfx.play('toc'));
      b.addEventListener('focus', () => SSF.sfx.play('toc'));
      b.onclick = () => { SSF.sfx.unlock(); SSF.sfx.play('menu'); fn(); };
      m.appendChild(b); return b;
    };
    if (which === 'main') {
      add(SSF.t('onePlayer'), () => renderMenu('dif'));
      add(SSF.t('twoPlayers'), () => startGame(2, 1));
      add(SSF.t('rules'), () => SSF.hud.showRules(), 'small');
    } else {
      add(SSF.t('easy'), () => startGame(1, 0));
      add(SSF.t('normal'), () => startGame(1, 1));
      add(SSF.t('hard'), () => startGame(1, 2));
      add('← ' + SSF.t('back'), () => renderMenu('main'), 'small');
    }
    const first = m.querySelector('button'); if (first && document.activeElement && document.activeElement.closest('#title')) first.focus();
  }
  function toTitle() {
    if (game) game.alive = false;
    game = null;
    SSF.hud.closeOverlay();
    document.body.classList.remove('playing');
    const t = $('#title'); t.classList.remove('leave'); t.classList.add('show');
    t.classList.remove('intro'); void t.offsetWidth; t.classList.add('intro');
    renderMenu('main');
  }

  function startGame(players, dif) {
    if (game) game.alive = false;
    SSF.sfx.unlock(); SSF.sfx.play('select');
    SSF.hud.closeOverlay();
    const t = $('#title'); t.classList.add('leave');
    setTimeout(() => t.classList.remove('show'), 600);
    document.body.classList.add('playing');
    SSF.view.initDecor();
    const cards = $('#cards'); cards.className = 'cards'; cards.innerHTML = '';
    game = new SSF.Game(players, dif);
    SSF.hud.buildPanels(game);
    for (const b of game.boards) SSF.hud.updatePanel(b);
    SSF.hud.setActive(-1); SSF.hud.setStatus('');
    touchSel = null; cardSel = null;
    requestAnimationFrame(fit);
    game.run();
  }

  /* ---------- Eingabe auf der Insel ---------- */
  function onMove(e) {
    if (!game || e.pointerType !== 'mouse') return;
    const w = SSF.view.world;
    if (game.pick) {
      const z = SSF.view.zoneAt(e.clientX, e.clientY);
      if (z !== w.hover) {
        w.hover = z;
        if (z) { SSF.sfx.play('toc'); SSF.hud.showSpaceHint(z); } else SSF.hud.restoreHint();
      }
      $('#cv').style.cursor = z ? 'pointer' : 'default';
    } else {
      $('#cv').style.cursor = 'default';
    }
  }
  function onDown(e) {
    if (!game || !game.pick) return;
    const touch = e.pointerType !== 'mouse';
    const z = SSF.view.zoneAt(e.clientX, e.clientY, touch ? 36 : 26);
    const w = SSF.view.world;
    if (!z) { if (touch) { touchSel = null; w.hover = null; SSF.hud.restoreHint(); } return; }
    e.preventDefault();
    if (!touch || touchSel === z) { touchSel = null; game.resolvePick(z); SSF.hud.restoreHint(); return; }
    touchSel = z; w.hover = z; SSF.sfx.play('toc');
    SSF.hud.showSpaceHint(z, SSF.t('tapAgain'));
  }
  function onCard(e) {
    const c = e.target.closest('.card'); if (!c || !game) return;
    const i = +c.dataset.i;
    if (!game.cardPick) { SSF.hud.showCardHint(game.cards[i]); return; }
    if (c.disabled) return;
    const touch = e.pointerType && e.pointerType !== 'mouse';
    if (touch && cardSel !== i) {
      cardSel = i;
      document.querySelectorAll('#cards .card').forEach((n) => n.classList.toggle('sel', n === c));
      SSF.hud.showCardHint(game.cards[i], SSF.t('tapAgain')); SSF.sfx.play('toc');
      return;
    }
    cardSel = null; game.resolveCard(i);
  }

  function boot() {
    SSF.view.init($('#cv'));
    buildTitle();
    const cv = $('#cv');
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointerleave', () => { if (game && game.pick && SSF.view.world.hover && !touchSel) { SSF.view.world.hover = null; SSF.hud.restoreHint(); } });
    $('#cards').addEventListener('click', onCard);
    $('#btnRules').onclick = () => SSF.hud.showRules();
    $('#btnMenu').onclick = () => toTitle();
    const snd = $('#btnSound');
    const setSnd = () => { snd.classList.toggle('off', SSF.sfx.muted); snd.setAttribute('aria-pressed', String(!SSF.sfx.muted)); };
    snd.onclick = () => { SSF.sfx.toggle(); setSnd(); SSF.sfx.play('menu'); };
    setSnd();
    $('#round').addEventListener('pointerenter', () => SSF.hud.showInfo(SSF.t('round'), SSF.t('roundHint')));
    $('#round').addEventListener('pointerleave', () => SSF.hud.restoreHint());
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', () => setTimeout(fit, 200));
    new ResizeObserver(fit).observe($('#cards'));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#overlay').classList.contains('rules-ov')) SSF.hud.closeOverlay(); });
    fit();
    $('#title').classList.add('show', 'intro');
  }

  document.addEventListener('DOMContentLoaded', boot);
  return { startGame, toTitle, fit, get game() { return game; } };
})();
