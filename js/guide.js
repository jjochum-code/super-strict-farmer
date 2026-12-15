'use strict';
/* Ausführliche Anleitung (Menüpunkt im Startbildschirm). Aktionsplätze und Gebäude
   werden aus den Spieldaten erzeugt, damit Text und Spiel nie auseinanderlaufen. */

SSF.GUIDE = {
  de: {
    title: 'Anleitung',
    tabs: { overview: 'Überblick', round: 'Eine Runde', actions: 'Aktionsplätze', buildings: 'Gebäude', fields: 'Felder & Tiere', scoring: 'Wertung', controls: 'Bedienung', tips: 'Tipps' },
    overview: `
      <p>Zwei Bauernfamilien teilen sich eine winzige, schwebende Insel: <b class="cb">Blau</b> wohnt am linken Rand, <b class="cr">Rot</b> am rechten. Beide wollen dasselbe – Holz, Stein, Getreide, Nahrung und vor allem <b>Siegpunkte</b>.</p>
      <p>Das Spiel dauert <b>12 Runden</b>. Danach gibt es noch Bonuspunkte, und wer insgesamt die meisten Siegpunkte hat, gewinnt.</p>
      <h4>So startest du</h4>
      <ul>
        <li>Jede Familie hat <b>2 Häuser</b>, <b>2 Bauern</b> und <b>4 Nahrung</b>.</li>
        <li>Per Zufall bekommt eine Seite die <b>Fahne</b> und beginnt. Die andere Seite erhält zum Ausgleich <b>2 Nahrung</b>.</li>
        <li>Unten liegen <b>9 Gebäudekarten</b> aus: 5 feste und 4 zufällige.</li>
      </ul>
      <h4>Deine Anzeige</h4>
      <p>Im Spielerpanel siehst du deine Vorräte: {wood} Holz, {stone} Stein, {grain} Getreide, {food} Nahrung und {vp} Siegpunkte. Darunter stehen deine Bauern, {sheep} Schafe und {cattle} Rinder. Ein gelber Rahmen zeigt, wer gerade am Zug ist.</p>`,
    round: `
      <p>Jede Runde läuft in sechs Schritten ab:</p>
      <ol>
        <li><b>Auffüllen.</b> Wald +2 {wood}, Steinbruch +1 {stone}, Kornspeicher +1 {grain}, Fischteich +2 {food}, Markt +1 Tier. Was niemand abholt, bleibt liegen und <b>sammelt sich an</b> – je länger ein Platz frei bleibt, desto wertvoller wird er.</li>
        <li><b>Bauern einsetzen.</b> Beginnend beim Spieler mit der Fahne setzt ihr abwechselnd je einen Bauern auf einen freien Aktionsplatz. Auf jeden Platz passt pro Runde nur ein Bauer. Hat einer keine Bauern mehr, setzt der andere seine restlichen nacheinander ein.</li>
        <li><b>Heimkehr.</b> Alle Bauern laufen zurück zu ihren Häusern.</li>
        <li><b>Ernte.</b> Jedes eingesäte Feld liefert 1 {grain}.</li>
        <li><b>Essen.</b> Jeder Bauer isst 1 {food}. Fehlt Nahrung, isst er 1 {grain}, sonst 1 {vp}. Ist nichts davon da, <b>verhungert</b> er und ist für immer weg.</li>
        <li><b>Zuwachs.</b> Steht eines deiner Häuser leer, zieht ein neuer Bauer ein (höchstens einer pro Runde).</li>
      </ol>`,
    actionsIntro: '<p>Diese Plätze gibt es von Anfang an. Fahre im Spiel über einen Platz (oder tippe ihn an), um zu sehen, was dort <b>gerade</b> liegt.</p>',
    buildingsIntro: `
      <p>In der <b>Werkstatt</b> (oder mit dem Kran) baust du eine der ausliegenden Karten. Du bezahlst die Kosten oben auf der Karte, das Gebäude erscheint auf deinem Land, und die Karte ist weg – jedes Gebäude gibt es also nur so oft, wie es Karten dafür gibt.</p>
      <ul>
        <li><b>Neue Aktionsplätze:</b> Bäckerei, Kirche, Schlachthof und Restaurant werden zu Plätzen, die <b>beide</b> Spieler nutzen dürfen. Beim Bau nutzt du die Aktion sofort einmal gratis.</li>
        <li><b>Private Plätze:</b> Feuerstelle und Kran nutzt nur ihr Besitzer. Dein Bauer kommt danach sofort zurück und kann in derselben Runde noch einmal eingesetzt werden.</li>
        <li><b>Dauerhafte Boni:</b> Obsthain, Boot und Hühnerstall geben dir bei bestimmten Plätzen 1 {food} extra.</li>
      </ul>`,
    fields: `
      <h4>Felder pflügen</h4>
      <p>Am <b>Pflug</b> legst du ein neues Feld an (höchstens 6 pro Spieler). Hast du aber Getreide <b>und</b> ein leeres Feld, säst du stattdessen.</p>
      <h4>Säen und ernten</h4>
      <p>Beim Säen kommt auf jedes leere Feld 1 {grain} aus deinem Vorrat. Ein eingesätes Feld trägt <b>3 Getreide</b> und gibt am Ende jeder Runde 1 davon ab. Aus 1 Getreide werden so 3.</p>
      <h4>Tiere</h4>
      <ul>
        <li>Tiere bekommst du am <b>Markt</b>. Sie brauchen Platz auf deinen Feldern: ein Feld hält bis zu <b>4 Tiere einer Art</b>. Eingesäte Felder haben keinen Platz.</li>
        <li>Hast du keinen Platz, gibt dir der Markt stattdessen 2 {food}.</li>
        <li><b>Nachwuchs:</b> Gehst du zum Kornspeicher und hast mindestens 2 Tiere einer Art, bekommst du eines dazu – wenn Platz ist.</li>
        <li>Tiere sind auch Zahlungsmittel: für Brücke, Schlachthof und Feuerstelle.</li>
      </ul>`,
    scoring: `
      <p>Nach Runde 12 gibt es Bonuspunkte für deine Vorräte:</p>
      <ul>
        <li>je 4 {food} Nahrung → 1 {vp}</li>
        <li>je 3 {grain} Getreide → 1 {vp}</li>
        <li>je 2 {sheep} Schafe → 1 {vp}</li>
        <li>jedes {cattle} Rind → 1 {vp}</li>
      </ul>
      <p>Wer dann die meisten Siegpunkte hat, gewinnt. Bei Gleichstand entscheiden nacheinander: mehr Tiere, mehr Getreide, mehr Nahrung, mehr Holz und Stein zusammen.</p>`,
    controls: `
      <h4>Maus</h4>
      <ul>
        <li><b>Überfahren</b> eines Platzes oder einer Karte öffnet eine Infobox: was dort gerade liegt, was jede Runde dazukommt, was du zahlst und bekommst und wer den Platz besetzt.</li>
        <li>Wenn du am Zug bist, markieren <b>Ringe</b> in deiner Farbe die Plätze, die du nutzen kannst. <b>Klicken</b> wählt.</li>
        <li>Beim Bauen leuchten die Karten, die du bezahlen kannst. Klick auf eine Karte baut sie.</li>
      </ul>
      <h4>Touch</h4>
      <ul>
        <li><b>Einmal tippen</b> zeigt die Infobox, <b>nochmal tippen</b> bestätigt.</li>
      </ul>
      <h4>Zoom</h4>
      <ul>
        <li><b>Strg + Mausrad</b> (oder Trackpad-Pinch), Doppelklick, zwei Finger oder die Buttons <b>+</b> und <b>−</b> an der Insel. Ohne Strg scrollt das Mausrad ganz normal die Seite.</li>
        <li>Ist hineingezoomt, verschiebst du die Insel durch Ziehen oder mit dem Mausrad. <b>⤢</b> zeigt wieder die ganze Insel.</li>
      </ul>
      <h4>Tastatur</h4>
      <ul>
        <li><b>Pfeiltasten</b> wählen einen Aktionsplatz, <b>Enter</b> bestätigt. Beim Bauen wechseln die Pfeiltasten zwischen den Karten.</li>
        <li><b>+</b> / <b>−</b> zoomen, <b>0</b> zeigt die ganze Insel, <b>Esc</b> schließt Fenster.</li>
      </ul>
      <h4>Hilfen</h4>
      <ul>
        <li>Unten im Spielerpanel steht, was deine Bauern am <b>Rundenende</b> essen werden. Gelb heißt: es wird Getreide gegessen, orange: Siegpunkte, rot: jemand verhungert.</li>
        <li>Nach jeder Runde zeigt eine <b>Bilanz</b>, was geerntet, gegessen und dazugewonnen wurde.</li>
        <li>Blau trägt das Zeichen <b>●</b>, Rot das Zeichen <b>✚</b> – auf Ringen, Wimpeln, Fahne und Panels. Rote Bauern tragen Hosenträger.</li>
      </ul>
      <h4>Oben rechts</h4>
      <p><b>?</b> Kurzregeln · <b>♪</b> Ton an/aus · <b>☰</b> zurück zum Hauptmenü. Die Sprache stellst du im Startbildschirm um.</p>`,
    tips: `
      <ul>
        <li><b>Früh ein drittes Haus bauen.</b> Es kostet 3 {wood} und 1 {grain}. Mehr Bauern heißt mehr Aktionen pro Runde – aber auch mehr hungrige Mäuler.</li>
        <li><b>Nahrung im Blick behalten.</b> Rechne vor jedem Rundenende kurz nach. Fischteich, Schule und Markt sind verlässliche Nahrungsquellen, die Bäckerei macht aus 1 Getreide sogar 5 Nahrung.</li>
        <li><b>Getreide säen statt essen.</b> Gesät wird aus 1 Getreide nach drei Runden 3.</li>
        <li><b>Volle Plätze lohnen sich.</b> Lässt dein Gegner den Wald zwei Runden liegen, warten dort 6 Holz.</li>
        <li><b>Die Fahne zur richtigen Zeit.</b> Nimm sie, wenn du nächste Runde unbedingt zuerst an einen bestimmten Platz willst.</li>
        <li><b>Siegpunkte sammeln.</b> Wassermühle (1 Getreide → 1 Siegpunkt), Brücke (4 Siegpunkte für Getreide, Schaf und Rind), Kirche und Statue bringen dich nach vorn. Denk daran: Kirche & Co. darf auch dein Gegner nutzen.</li>
        <li><b>Die Werkstatt blockieren.</b> Steht dort dein Bauer, kann der andere dort in dieser Runde nicht bauen.</li>
      </ul>`,
    worth: 'Wert', action: 'Aktion', refill: 'pro Runde', get: 'bekommst du', pay: 'zahlst du', cost: 'Kosten', vp: 'Siegpunkte', public: 'neuer Aktionsplatz für beide', private: 'nur für dich, Bauer kommt sofort zurück',
  },
  en: {
    title: 'How to play',
    tabs: { overview: 'Overview', round: 'A round', actions: 'Action spaces', buildings: 'Buildings', fields: 'Fields & animals', scoring: 'Scoring', controls: 'Controls', tips: 'Tips' },
    overview: `
      <p>Two farming families share a tiny floating island: <b class="cb">Blue</b> lives on the left edge, <b class="cr">Red</b> on the right. Both want the same things – wood, stone, grain, food and above all <b>victory points</b>.</p>
      <p>The game lasts <b>12 rounds</b>. Then bonus points are added, and whoever has the most victory points wins.</p>
      <h4>Setup</h4>
      <ul>
        <li>Each family has <b>2 houses</b>, <b>2 farmers</b> and <b>4 food</b>.</li>
        <li>One side randomly gets the <b>flag</b> and starts. The other side receives <b>2 food</b> to compensate.</li>
        <li><b>9 building cards</b> are laid out at the bottom: 5 fixed and 4 random.</li>
      </ul>
      <h4>Your panel</h4>
      <p>Your player panel shows your supplies: {wood} wood, {stone} stone, {grain} grain, {food} food and {vp} victory points. Below are your farmers, {sheep} sheep and {cattle} cattle. A yellow frame shows whose turn it is.</p>`,
    round: `
      <p>Every round has six steps:</p>
      <ol>
        <li><b>Refill.</b> Forest +2 {wood}, quarry +1 {stone}, granary +1 {grain}, fish pond +2 {food}, market +1 animal. Whatever nobody collects stays and <b>piles up</b> – the longer a space stays free, the more it is worth.</li>
        <li><b>Place farmers.</b> Starting with the flag holder, you take turns placing one farmer on a free action space. Each space takes only one farmer per round. When one player runs out of farmers, the other places the rest one after another.</li>
        <li><b>Return home.</b> All farmers walk back to their houses.</li>
        <li><b>Harvest.</b> Every sown field gives 1 {grain}.</li>
        <li><b>Feeding.</b> Every farmer eats 1 {food}. Without food he eats 1 {grain}, otherwise 1 {vp}. If there is nothing left, he <b>starves</b> and is gone for good.</li>
        <li><b>Growth.</b> If one of your houses is empty, a new farmer moves in (at most one per round).</li>
      </ol>`,
    actionsIntro: '<p>These spaces exist from the start. In the game, hover over a space (or tap it) to see what is there <b>right now</b>.</p>',
    buildingsIntro: `
      <p>At the <b>workshop</b> (or with the crane) you build one of the cards on display. You pay the cost shown at the top of the card, the building appears on your land, and the card is gone – so each building exists only as often as there are cards for it.</p>
      <ul>
        <li><b>New action spaces:</b> bakery, church, slaughterhouse and restaurant become spaces that <b>both</b> players may use. When you build one, you use its action once for free.</li>
        <li><b>Private spaces:</b> fireplace and crane can only be used by their owner. Your farmer comes back at once and can be placed again in the same round.</li>
        <li><b>Permanent bonuses:</b> grove, boat and hen house give you 1 extra {food} at certain spaces.</li>
      </ul>`,
    fields: `
      <h4>Ploughing</h4>
      <p>At the <b>plough</b> you create a new field (at most 6 per player). But if you have grain <b>and</b> an empty field, you sow instead.</p>
      <h4>Sowing and harvesting</h4>
      <p>When sowing, every empty field gets 1 {grain} from your supply. A sown field holds <b>3 grain</b> and gives 1 of it at the end of each round. So 1 grain turns into 3.</p>
      <h4>Animals</h4>
      <ul>
        <li>You get animals at the <b>market</b>. They need room on your fields: one field holds up to <b>4 animals of one kind</b>. Sown fields have no room.</li>
        <li>If you have no room, the market gives you 2 {food} instead.</li>
        <li><b>Breeding:</b> if you go to the granary with at least 2 animals of one kind, you get another one – if there is room.</li>
        <li>Animals are also a currency: for the bridge, the slaughterhouse and the fireplace.</li>
      </ul>`,
    scoring: `
      <p>After round 12 you get bonus points for your supplies:</p>
      <ul>
        <li>every 4 {food} food → 1 {vp}</li>
        <li>every 3 {grain} grain → 1 {vp}</li>
        <li>every 2 {sheep} sheep → 1 {vp}</li>
        <li>every {cattle} cattle → 1 {vp}</li>
      </ul>
      <p>Whoever then has the most victory points wins. Ties are broken in this order: more animals, more grain, more food, more wood and stone combined.</p>`,
    controls: `
      <h4>Mouse</h4>
      <ul>
        <li><b>Hovering</b> over a space or a card opens an info box: what is there right now, what is added each round, what you pay and get, and who has taken the space.</li>
        <li>On your turn, <b>rings</b> in your colour mark the spaces you can use. <b>Click</b> to choose.</li>
        <li>When building, the cards you can afford light up. Click a card to build it.</li>
      </ul>
      <h4>Touch</h4>
      <ul>
        <li><b>Tap once</b> to see the info box, <b>tap again</b> to confirm.</li>
      </ul>
      <h4>Zoom</h4>
      <ul>
        <li><b>Ctrl + mouse wheel</b> (or trackpad pinch), double click, two fingers or the <b>+</b> and <b>−</b> buttons next to the island. Without Ctrl the wheel scrolls the page as usual.</li>
        <li>When zoomed in, drag or use the wheel to move the island. <b>⤢</b> shows the whole island again.</li>
      </ul>
      <h4>Keyboard</h4>
      <ul>
        <li><b>Arrow keys</b> choose an action space, <b>Enter</b> confirms. When building, the arrow keys switch between cards.</li>
        <li><b>+</b> / <b>−</b> zoom, <b>0</b> shows the whole island, <b>Esc</b> closes windows.</li>
      </ul>
      <h4>Helpers</h4>
      <ul>
        <li>At the bottom of your player panel you see what your farmers will eat at the <b>end of the round</b>. Yellow means grain will be eaten, orange victory points, red: someone starves.</li>
        <li>After every round a <b>summary</b> shows what was harvested, eaten and gained.</li>
        <li>Blue carries the sign <b>●</b>, red the sign <b>✚</b> – on rings, pennants, the flag and the panels. Red farmers wear braces.</li>
      </ul>
      <h4>Top right</h4>
      <p><b>?</b> short rules · <b>♪</b> sound on/off · <b>☰</b> back to the main menu. Change the language on the title screen.</p>`,
    tips: `
      <ul>
        <li><b>Build a third house early.</b> It costs 3 {wood} and 1 {grain}. More farmers mean more actions per round – but also more mouths to feed.</li>
        <li><b>Watch your food.</b> Do a quick count before every round ends. Fish pond, school and market are reliable food sources, and the bakery even turns 1 grain into 5 food.</li>
        <li><b>Sow grain instead of eating it.</b> Sown, 1 grain becomes 3 over three rounds.</li>
        <li><b>Full spaces pay off.</b> If your opponent leaves the forest alone for two rounds, 6 wood are waiting there.</li>
        <li><b>Take the flag at the right time.</b> Take it when you really need to be first at a certain space next round.</li>
        <li><b>Collect victory points.</b> Watermill (1 grain → 1 victory point), bridge (4 victory points for grain, sheep and cattle), church and statue push you ahead. Remember: your opponent may use the church & co. as well.</li>
        <li><b>Block the workshop.</b> While your farmer stands there, the other player cannot build there this round.</li>
      </ul>`,
    worth: 'Worth', action: 'Action', refill: 'per round', get: 'you get', pay: 'you pay', cost: 'Cost', vp: 'Victory points', public: 'new action space for both', private: 'only for you, farmer returns at once',
  },
};

SSF.guide = (() => {
  const G = () => SSF.GUIDE[SSF.lang] || SSF.GUIDE.de;
  const ic = (r) => `<img class="ico" src="${SSF.px.iconURL[r]}" alt="${SSF.t(r)}">`;
  const fill = (html) => html.replace(/\{(\w+)\}/g, (m, k) => (SSF.px.iconURL[k] ? ic(k) : m));
  const many = (list) => list.map(ic).join('');

  const ACTION_ICON = { forest: 'wood', quarry: 'stone', granary: 'grain', plough: 'grain', market: 'sheep', school: 'food', watermill: 'vp', bridge: 'vp', fishing: 'food' };
  const REFILL = { forest: ['wood', 'wood'], quarry: ['stone'], granary: ['grain'], fishing: ['food', 'food'] };
  const TRADE = {   // [zahlst du, bekommst du]
    watermill: [['grain'], ['vp']], bridge: [['grain', 'sheep', 'cattle'], ['vp', 'vp', 'vp', 'vp']], school: [[], ['food', 'food']],
    bakery: [['grain'], ['food', 'food', 'food', 'food', 'food']], church: [[], ['vp']],
    slaughterhouse: [['cattle'], ['vp', 'food', 'food', 'food']], restaurant: [['food', 'food', 'food'], ['vp', 'vp']],
  };
  function chips(type, act = '') {
    const g = G(), out = [];
    if (REFILL[type]) out.push(`<span class="gchip">+${many(REFILL[type])} ${g.refill}</span>`);
    if (type === 'market') out.push(`<span class="gchip">+${ic('sheep')}/${ic('cattle')} ${g.refill}</span>`);
    if (TRADE[type]) {
      const [pay, get] = TRADE[type];
      out.push(`<span class="gchip">${act}${pay.length ? many(pay) + ' → ' : ''}${many(get)}</span>`);
    }
    if (type === 'fireplace') out.push(`<span class="gchip">${act}${ic('sheep')}/${ic('cattle')} → ${many(['food', 'food'])}</span>`);
    return out.join('');
  }

  function actionList() {
    const order = ['forest', 'quarry', 'granary', 'fishing', 'plough', 'market', 'workshop', 'watermill', 'school', 'bridge', 'flag'];
    return order.map((t) => {
      const [name, desc] = SSF.actionText(t);
      let pic;
      if (t === 'workshop') pic = `<img class="gpic" src="${SSF.px.buildingURL.house}" alt="">`;
      else if (t === 'flag') pic = `<img class="gpic small" src="${SSF.px.folkSprites[0].idle.toDataURL()}" alt="">`;
      else pic = `<img class="gpic small" src="${SSF.px.iconURL[ACTION_ICON[t]]}" alt="">`;
      return `<div class="gitem">${pic}<div><b>${name}</b> ${chips(t)}<p>${desc}</p></div></div>`;
    }).join('');
  }
  function buildingList() {
    const g = G();
    const types = [...new Set(SSF.START_CARDS.concat(SSF.EXTRA_CARDS))];
    return types.map((t) => {
      const [name, desc] = SSF.buildingText(t), b = SSF.BUILDINGS[t];
      const tag = SSF.PUBLIC_ACTION_BUILDINGS.includes(t) ? g.public : SSF.PRIVATE_ACTION_BUILDINGS.includes(t) ? g.private : '';
      return `<div class="gitem"><img class="gpic" src="${SSF.px.buildingURL[t]}" alt="">
        <div><b>${name}</b> <span class="gchip">${g.cost}: ${many(b.cost)}</span>${b.vp ? `<span class="gchip">${g.worth}: ${many(Array(b.vp).fill('vp'))}</span>` : ''}${chips(t, g.action + ': ')}
        ${tag ? `<span class="gtag">${tag}</span>` : ''}<p>${desc}</p></div></div>`;
    }).join('');
  }

  function show() {
    const g = G();
    const secs = [
      ['overview', fill(g.overview)], ['round', fill(g.round)],
      ['actions', g.actionsIntro + `<div class="glist">${actionList()}</div>`],
      ['buildings', fill(g.buildingsIntro) + `<div class="glist">${buildingList()}</div>`],
      ['fields', fill(g.fields)], ['scoring', fill(g.scoring)], ['controls', fill(g.controls)], ['tips', fill(g.tips)],
    ];
    const o = SSF.hud.overlay(`<h2>${g.title}</h2>
      <nav class="gtabs">${secs.map(([k]) => `<button type="button" data-g="${k}">${g.tabs[k]}</button>`).join('')}</nav>
      <div class="gbody">${secs.map(([k, h]) => `<section id="g-${k}"><h3>${g.tabs[k]}</h3>${h}</section>`).join('')}</div>
      <button class="btn" id="guideClose" type="button">${SSF.t('close')}</button>`, 'rules-ov guide-ov');
    const body = o.querySelector('.gbody'), tabs = [...o.querySelectorAll('.gtabs button')];
    const mark = (k) => tabs.forEach((b) => b.classList.toggle('on', b.dataset.g === k));
    tabs.forEach((b) => b.onclick = () => { SSF.sfx.play('toc'); body.scrollTo({ top: o.querySelector('#g-' + b.dataset.g).offsetTop - body.offsetTop, behavior: 'smooth' }); });
    body.addEventListener('scroll', () => {
      let cur = secs[0][0];
      for (const [k] of secs) if (o.querySelector('#g-' + k).offsetTop - body.offsetTop - 30 <= body.scrollTop) cur = k;
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) cur = secs[secs.length - 1][0];
      mark(cur);
    }, { passive: true });
    mark('overview');
    o.querySelector('#guideClose').onclick = () => { SSF.sfx.play('menu'); SSF.hud.closeOverlay(); };
    o.querySelector('#guideClose').focus({ preventScroll: true });
  }
  return { show };
})();
