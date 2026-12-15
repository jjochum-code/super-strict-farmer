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
    ['zIn', 'zOut', 'zReset'].forEach((id) => { const b = $('#' + id); b.title = b.ariaLabel = SSF.t(id.replace('z', 'zoom')); });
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
      add(SSF.t('guide'), () => SSF.guide.show());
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
    game = null; SSF.hud.hideTip();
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
    SSF.view.initDecor(); SSF.view.resetCam(); setTouchAction(); SSF.hud.hideTip();
    const cards = $('#cards'); cards.className = 'cards'; cards.innerHTML = '';
    game = new SSF.Game(players, dif);
    SSF.hud.buildPanels(game);
    for (const b of game.boards) SSF.hud.updatePanel(b);
    SSF.hud.setActive(-1); SSF.hud.setStatus('');
    touchSel = null; cardSel = null;
    requestAnimationFrame(fit);
    game.run();
  }

  /* ---------- Eingabe auf der Insel ----------
     Maus: Überfahren = Infobox, Klick = wählen, Ziehen = verschieben, Mausrad = zoomen.
     Touch: Tippen = Infobox, nochmal Tippen = wählen, Wischen = verschieben, zwei Finger = zoomen. */
  const ptrs = new Map();
  let gesture = null;          // { moved, pinch, d0, z0 }
  const V = () => SSF.view;
  const cvEl = () => $('#cv');

  function setTouchAction() { cvEl().style.touchAction = V().world.cam.z > 1.01 ? 'none' : 'pan-y'; }
  function zoomBy(f, cx, cy) { V().zoomAt(V().world.cam.z * f, cx, cy); setTouchAction(); SSF.hud.hideTip(); }

  function hoverAt(x, y) {
    if (!game) return;
    const w = V().world;
    const pickable = game.pick ? V().zoneAt(x, y) : null;
    const sp = pickable || V().spaceAt(x, y);
    if (sp !== w.hover) {
      w.hover = sp;
      if (sp) { if (pickable) SSF.sfx.play('toc'); SSF.hud.showSpaceHint(sp, pickable ? SSF.t('clickToUse') : ''); }
      else SSF.hud.hideTip();
    }
    cvEl().style.cursor = pickable ? 'pointer' : (w.cam.z > 1.01 ? 'grab' : 'default');
  }
  function tapAt(x, y, touch) {
    if (!game) return;
    const w = V().world;
    const pickable = game.pick ? V().zoneAt(x, y, touch ? 34 : 26) : null;
    if (pickable && (!touch || touchSel === pickable)) {
      touchSel = null; game.resolvePick(pickable); SSF.hud.hideTip(); return;
    }
    const sp = pickable || V().spaceAt(x, y, touch ? 30 : 22);
    if (!sp) { touchSel = null; w.hover = null; SSF.hud.hideTip(); return; }
    if (touch) {
      touchSel = pickable; w.hover = sp; SSF.sfx.play('toc');
      SSF.hud.showSpaceHint(sp, pickable ? SSF.t('tapAgain') : '');
    }
  }

  function onDown(e) {
    SSF.kbMode = false;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { cvEl().setPointerCapture(e.pointerId); } catch (_) { /* synthetische Zeiger */ }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    if (ptrs.size === 1) gesture = { moved: false, pinch: false };
    else if (ptrs.size === 2) {
      const [p, q] = [...ptrs.values()];
      gesture = { moved: true, pinch: true, d0: Math.hypot(p.x - q.x, p.y - q.y), z0: V().world.cam.z };
    }
  }
  function onMove(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') hoverAt(e.clientX, e.clientY); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (gesture && gesture.pinch && ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      V().zoomAt(gesture.z0 * d / Math.max(1, gesture.d0), (a.x + b.x) / 2, (a.y + b.y) / 2);
      V().panBy(dx / 2, dy / 2); setTouchAction(); SSF.hud.hideTip();
      return;
    }
    if (!gesture) return;
    if (!gesture.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 7) gesture.moved = true;
    if (gesture.moved && V().world.cam.z > 1.01) {
      V().panBy(dx, dy); SSF.hud.hideTip(); cvEl().style.cursor = 'grabbing';
    }
  }
  function onUp(e) {
    const p = ptrs.get(e.pointerId); if (!p) return;
    ptrs.delete(e.pointerId);
    if (e.type === 'pointerup' && gesture && !gesture.moved && ptrs.size === 0) tapAt(e.clientX, e.clientY, e.pointerType !== 'mouse');
    if (ptrs.size === 0) { gesture = null; if (e.pointerType === 'mouse') hoverAt(e.clientX, e.clientY); }
  }
  /* Mausrad: Zoom nur mit Strg (Trackpad-Pinch meldet sich ebenfalls mit ctrlKey). Ist hineingezoomt,
     verschiebt das Rad bzw. Zwei-Finger-Wischen die Insel; sonst scrollt die Seite ganz normal. */
  let wheelHintAt = 0;
  function onWheel(e) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const f = Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.012);
      zoomBy(f, e.clientX, e.clientY); return;
    }
    if (V().world.cam.z > 1.01) {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 16 : 1;
      V().panBy(-e.deltaX * k, -e.deltaY * k); SSF.hud.hideTip(); return;
    }
    if (performance.now() - wheelHintAt > 4000) { wheelHintAt = performance.now(); wheelHint(); }
  }
  function wheelHint() {
    const w = $('.cvwrap'); let h = w.querySelector('.whint');
    if (!h) { h = document.createElement('div'); h.className = 'whint'; w.appendChild(h); }
    h.textContent = SSF.t('wheelHint'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on');
  }

  /* ---------- Tastatur ---------- */
  function kbPickMove(dir) {
    const list = game.pick.spaces, w = V().world;
    const pt = (sp) => V().clientFromIso(sp.px, sp.py, 10);
    let cur = list.includes(w.hover) ? w.hover : null, next = null;
    if (!cur) {
      const r = cvEl().getBoundingClientRect(), c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      next = list.slice().sort((a, b) => Math.hypot(pt(a).x - c.x, pt(a).y - c.y) - Math.hypot(pt(b).x - c.x, pt(b).y - c.y))[0];
    } else {
      const c = pt(cur); let best = Infinity;
      for (const sp of list) {
        if (sp === cur) continue;
        const p = pt(sp), dx = p.x - c.x, dy = p.y - c.y;
        const along = dx * dir[0] + dy * dir[1], perp = Math.abs(dx * dir[1] - dy * dir[0]);
        if (along <= 2) continue;
        const sc = along + perp * 2.2;
        if (sc < best) { best = sc; next = sp; }
      }
    }
    if (!next) return;
    w.hover = next; SSF.sfx.play('toc');
    SSF.hud.showSpaceHint(next, SSF.t('kbHint'));
  }
  function onKey(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const ov = $('#overlay').classList.contains('show');
    if (e.key === 'Escape' && ov && $('#overlay').classList.contains('rules-ov')) { SSF.hud.closeOverlay(); return; }
    if (ov || !game || $('#title').classList.contains('show')) return;
    const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const ae = document.activeElement, free = !ae || ae === document.body || ae === cvEl();
    if (DIRS[e.key] || e.key === 'Enter') SSF.kbMode = true;
    if (game.pick && DIRS[e.key]) { e.preventDefault(); kbPickMove(DIRS[e.key]); return; }
    if (game.pick && (e.key === 'Enter' || e.key === ' ') && free) {
      e.preventDefault();
      const w = V().world;
      if (game.pick.spaces.includes(w.hover)) { const sp = w.hover; SSF.hud.hideTip(); game.resolvePick(sp); } else kbPickMove([1, 0]);
      return;
    }
    if (game.cardPick && DIRS[e.key]) {
      e.preventDefault();
      const cards = [...document.querySelectorAll('#cards .card:not(:disabled)')]; if (!cards.length) return;
      const i = cards.indexOf(ae), d = DIRS[e.key][0] || DIRS[e.key][1];
      cards[i < 0 ? 0 : (i + d + cards.length) % cards.length].focus();
      return;
    }
    if (ae && ae.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key === '+' || e.key === '=') zoomBy(1.5);
    else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.5);
    else if (e.key === '0') { V().resetCam(); setTouchAction(); SSF.hud.hideTip(); }
  }

  function onCard(e) {
    const c = e.target.closest('.card'); if (!c || !game) return;
    const i = +c.dataset.i;
    if (!game.cardPick) { SSF.hud.showCardHint(game.cards[i], '', c); return; }
    if (c.disabled) return;
    const touch = e.pointerType && e.pointerType !== 'mouse';
    if (touch && cardSel !== i) {
      cardSel = i;
      document.querySelectorAll('#cards .card').forEach((n) => n.classList.toggle('sel', n === c));
      SSF.hud.showCardHint(game.cards[i], SSF.t('tapAgain'), c); SSF.sfx.play('toc');
      return;
    }
    cardSel = null; SSF.hud.hideTip(); game.resolveCard(i);
  }

  function boot() {
    SSF.view.init($('#cv'));
    buildTitle();
    const cv = $('#cv');
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !ptrs.size) { SSF.view.world.hover = null; SSF.hud.hideTip(); } });
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('dblclick', (e) => { e.preventDefault(); zoomBy(V().world.cam.z > 1.6 ? 0 : 2, e.clientX, e.clientY); });
    $('#zIn').onclick = () => zoomBy(1.5);
    $('#zOut').onclick = () => zoomBy(1 / 1.5);
    $('#zReset').onclick = () => { V().resetCam(); setTouchAction(); SSF.hud.hideTip(); };
    setTouchAction();
    // Bilder sollen sich nicht wie Drag & Drop anfühlen
    document.addEventListener('dragstart', (e) => e.preventDefault());
    document.addEventListener('contextmenu', (e) => { if (e.target.closest('#cv, .card, img')) e.preventDefault(); });
    window.addEventListener('scroll', () => SSF.hud.hideTip(), { passive: true });
    $('#cards').addEventListener('click', onCard);
    $('#btnRules').onclick = () => SSF.hud.showRules();
    $('#btnMenu').onclick = () => toTitle();
    const snd = $('#btnSound');
    const setSnd = () => { snd.classList.toggle('off', SSF.sfx.muted); snd.setAttribute('aria-pressed', String(!SSF.sfx.muted)); };
    snd.onclick = () => { SSF.sfx.toggle(); setSnd(); SSF.sfx.play('menu'); };
    setSnd();
    $('#round').addEventListener('pointerenter', () => SSF.hud.showInfo(SSF.t('round'), SSF.t('roundHint'), '', $('#round')));
    $('#round').addEventListener('pointerleave', () => SSF.hud.hideTip());
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', () => setTimeout(fit, 200));
    new ResizeObserver(fit).observe($('#cards'));
    window.addEventListener('keydown', onKey);
    fit();
    $('#title').classList.add('show', 'intro');
  }

  document.addEventListener('DOMContentLoaded', boot);
  return { startGame, toTitle, fit, get game() { return game; } };
})();
