'use strict';
/* Texte (Deutsch / Englisch). Englische Texte folgen dem Original von 2012. */
window.SSF = window.SSF || {};

SSF.TEXT = {
  de: {
    onePlayer: '1 Spieler', twoPlayers: '2 Spieler', rules: 'Regeln', guide: 'Anleitung', back: 'Zurück',
    easy: 'Leicht', normal: 'Normal', hard: 'Schwer',
    blue: 'Blau', red: 'Rot', you: 'Du', cpu: 'KI',
    round: 'Runde', of: 'von', finalCount: 'Endwertung',
    turnOf: '{p} ist am Zug', chooseSpace: 'Wähle einen Aktionsplatz für deinen Bauern.',
    chooseCard: 'Wähle ein Gebäude zum Bauen.', tapAgain: 'Nochmal tippen zum Bestätigen.',
    tipHere: 'Liegt gerade hier', tipEmpty: 'gerade leer', tipRefill: 'Kommt jede Runde dazu', tipGet: 'Du bekommst', tipPay: 'Du zahlst',
    tipCost: 'Kosten', tipVp: 'Siegpunkte', occupiedBy: 'Besetzt von {p}', onlyFor: 'Nur für {p}', ownedBy: 'Gebäude von {p}', notNow: 'Gerade nicht nutzbar',
    clickToUse: 'Klicken zum Wählen.', zoomIn: 'Hineinzoomen', zoomOut: 'Herauszoomen', zoomReset: 'Ganze Insel zeigen',
    thinking: '{p} überlegt …', farmers: 'Bauern', animals: 'Tiere',
    wood: 'Holz', stone: 'Stein', grain: 'Getreide', food: 'Nahrung', vp: 'Siegpunkte', sheep: 'Schafe', cattle: 'Rinder',
    victory: 'Sieg!', defeat: 'Niederlage!', wins: '{p} gewinnt!', score: 'Punkte',
    bonusFood: 'Nahrung ÷ 4', bonusGrain: 'Getreide ÷ 3', bonusSheep: 'Schafe ÷ 2', bonusCattle: 'Rinder',
    again: 'Nochmal', menu: 'Hauptmenü', continue: 'Weiter', sound: 'Ton', close: 'Schließen',
    roundHint: 'Nach Runde 12 gewinnt der Bauer mit den meisten Siegpunkten.',
    starve: 'Ein Bauer ist verhungert!', newFarmer: 'Ein neuer Bauer zieht ein!',
    meal: 'Rundenende', mealTip: 'Am Rundenende isst jeder Bauer 1 Nahrung. Fehlt sie, isst er Getreide (die Ernte zählt schon mit), dann Siegpunkte – sonst verhungert er.',
    mealOk: 'satt', mealStarve: '{n} verhungert!',
    warnHunger: 'Achtung: {n} Bauern, nur {f} Nahrung.', warnStarve: 'Achtung: {n} Bauern, nur {f} Nahrung – {s} würde verhungern!',
    report: 'Bilanz Runde {r}', repHarvest: 'Ernte', repEat: 'Gegessen', repStarved: 'Verhungert', repBorn: 'Neuer Bauer', repNet: 'Ganze Runde', repNothing: 'keine Änderung', repAuto: 'Klicken oder Taste drücken zum Weiterspielen',
    kbHint: 'Pfeiltasten wählen, Enter bestätigt.', wheelHint: 'Strg + Mausrad oder Doppelklick zum Zoomen',
    rulesHtml: `
      <h3>Dein Ziel</h3><p>Du hast 12 Runden, um mehr Siegpunkte zu sammeln als dein Gegner. Am Spielende gibt es Extrapunkte für übrige Rinder, Schafe, Getreide und Nahrung.</p>
      <h3>Aktionsplätze</h3><p>Wenn du am Zug bist, setzt du einen deiner Bauern auf einen freien Aktionsplatz. Zu Beginn hast du 2 Bauern, also 2 Aktionen pro Runde. Wald, Steinbruch, Kornspeicher und Fischteich füllen sich jede Runde auf – je länger keiner hingeht, desto mehr liegt dort.</p>
      <h3>Bauern ernähren</h3><p>Am Rundenende isst jeder Bauer 1 Nahrung. Ohne Nahrung isst er Getreide, ohne Getreide Siegpunkte. Hast du nichts mehr, verhungert der Bauer.</p>
      <h3>Bauen!</h3><p>Mit genug Ressourcen kannst du die Werkstatt nutzen: Wähle eine Karte, das Gebäude kommt auf dein Land. Manche Gebäude haben besondere Kräfte oder bringen Siegpunkte. Achtung: Gebäude-Aktionen dürfen auch vom Gegner genutzt werden!</p>
      <h3>Familie vergrößern</h3><p>Beginnst du eine Runde mit einem leeren Haus, bekommst du einen neuen Bauern. Bau also so früh wie möglich ein drittes Haus – das kostet 3 Holz und 1 Getreide!</p>
      <h3>Felder &amp; Tiere</h3><p>Am Pflug pflügst du ein neues Feld oder säst Getreide auf leere Felder (1 Getreide wird zu 3). Tiere vom Markt leben auf leeren Feldern, höchstens 4 einer Art pro Feld. Am Kornspeicher vermehren sich Paare.</p>`,
    actions: {
      forest: ['Wald', 'Nimm alles Holz auf diesem Platz.'],
      quarry: ['Steinbruch', 'Nimm alle Steine auf diesem Platz.'],
      granary: ['Kornspeicher', 'Nimm alles Getreide auf diesem Platz. Hast du mindestens 2 Tiere einer Art, bekommst du ein weiteres dieser Art, falls Platz ist.'],
      plough: ['Pflug', 'Hast du mindestens 1 Getreide und ein leeres Feld, säst du auf deinen leeren Feldern. SONST pflügst du ein neues Feld.'],
      workshop: ['Werkstatt', 'Baue eines der Gebäude unten. Du bezahlst die Ressourcenkosten.'],
      market: ['Markt', 'Hast du freien Platz auf deinen Feldern, nimm alle Tiere hier. SONST erhältst du 2 Nahrung.'],
      school: ['Schule', 'Die Schule ist noch nicht fertig … :-/ Im Speisesaal gibt es trotzdem 2 Nahrung.'],
      watermill: ['Wassermühle', 'Zahle 1 Getreide für 1 Siegpunkt.'],
      flag: ['Fahne', 'Spiele ab der nächsten Runde als Erster.'],
      bridge: ['Brücke', 'Zahle 1 Getreide, 1 Schaf und 1 Rind für 4 Siegpunkte.'],
      fishing: ['Fischteich', 'Nimm alle Nahrung auf diesem Platz.'],
    },
    buildings: {
      house: ['Haus', 'Zu Beginn der nächsten Runde erhältst du einen weiteren Bauern.'],
      fireplace: ['Feuerstelle', 'Tausche jederzeit ein Tier gegen 2 Nahrung (dein Bauer kommt sofort zurück).'],
      boat: ['Boot', 'Am Fischteich erhältst du 1 Nahrung extra.'],
      grove: ['Obsthain', 'Im Wald erhältst du 1 Nahrung extra.'],
      bakery: ['Bäckerei', 'Neue Aktion: Zahle 1 Getreide für 5 Nahrung. Beim Bau darfst du sie sofort gratis nutzen.'],
      hen_house: ['Hühnerstall', 'Am Kornspeicher erhältst du 1 Nahrung extra.'],
      church: ['Kirche', 'Neue Aktion: Erhalte 1 Siegpunkt. Beim Bau darfst du sie sofort gratis nutzen.'],
      statue: ['Statue', 'Die Statue hat keinen Effekt.'],
      slaughterhouse: ['Schlachthof', 'Neue Aktion: Zahle 1 Rind für 3 Nahrung und 1 Siegpunkt. Beim Bau darfst du sie sofort gratis nutzen.'],
      weaver: ['Weberei', 'Beim Bau: 1 Siegpunkt für jedes Schafpaar.'],
      restaurant: ['Restaurant', 'Neue Aktion: Zahle 3 Nahrung für 2 Siegpunkte. Beim Bau darfst du sie sofort gratis nutzen.'],
      crane: ['Kran', 'Du kannst jederzeit bauen (dein Bauer kommt sofort zurück).'],
    },
  },
  en: {
    onePlayer: 'One player', twoPlayers: 'Two players', rules: 'Rules', guide: 'How to play', back: 'Back',
    easy: 'Easy', normal: 'Normal', hard: 'Difficult',
    blue: 'Blue', red: 'Red', you: 'You', cpu: 'CPU',
    round: 'Round', of: 'of', finalCount: 'Final count',
    turnOf: "{p}'s turn", chooseSpace: 'Choose an action space for your farmer.',
    chooseCard: 'Choose a building.', tapAgain: 'Tap again to confirm.',
    tipHere: 'Here right now', tipEmpty: 'empty right now', tipRefill: 'Added every round', tipGet: 'You get', tipPay: 'You pay',
    tipCost: 'Cost', tipVp: 'Victory points', occupiedBy: 'Taken by {p}', onlyFor: 'Only for {p}', ownedBy: 'Building of {p}', notNow: 'Not usable right now',
    clickToUse: 'Click to choose.', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Show whole island',
    thinking: '{p} is thinking …', farmers: 'Farmers', animals: 'Animals',
    wood: 'Wood', stone: 'Stone', grain: 'Grain', food: 'Food', vp: 'Victory points', sheep: 'Sheep', cattle: 'Cattle',
    victory: 'Victory!', defeat: 'Defeat!', wins: '{p} wins!', score: 'Score',
    bonusFood: 'Food ÷ 4', bonusGrain: 'Grain ÷ 3', bonusSheep: 'Sheep ÷ 2', bonusCattle: 'Cattle',
    again: 'Play again', menu: 'Main menu', continue: 'Continue', sound: 'Sound', close: 'Close',
    roundHint: 'At the end of round 12, the farmer with the most victory points wins the game.',
    starve: 'A farmer starved!', newFarmer: 'A new farmer moves in!',
    meal: 'End of round', mealTip: 'At the end of the round every farmer eats 1 food. Without food he eats grain (the harvest already counts), then victory points – otherwise he starves.',
    mealOk: 'fed', mealStarve: '{n} starve!',
    warnHunger: 'Careful: {n} farmers, only {f} food.', warnStarve: 'Careful: {n} farmers, only {f} food – {s} would starve!',
    report: 'Round {r} summary', repHarvest: 'Harvest', repEat: 'Eaten', repStarved: 'Starved', repBorn: 'New farmer', repNet: 'Whole round', repNothing: 'no change', repAuto: 'Click or press a key to continue',
    kbHint: 'Arrow keys choose, Enter confirms.', wheelHint: 'Ctrl + mouse wheel or double click to zoom',
    rulesHtml: `
      <h3>Your goal</h3><p>You have 12 rounds to accumulate more victory points than your opponent. At the end of the game you receive victory points for extra cattle, sheep, grain and food.</p>
      <h3>Using action spaces</h3><p>On your turn, place one of your farmers on a free action space. You start with 2 farmers, which means 2 actions each round. Forest, quarry, granary and fish pond refill every round.</p>
      <h3>Feeding your farmers</h3><p>At the end of the round each farmer eats one food. With no food they eat grain, with no grain they eat victory points. With nothing left, the farmer dies.</p>
      <h3>Building stuff!</h3><p>If you collect enough resources you can use the workshop: choose a card and the building is added to your territory. Some buildings have special powers or victory point value. Your opponent may use your building actions too!</p>
      <h3>Extend your family</h3><p>If you start a round with at least one empty house, you gain a new farmer. So build a third house as soon as you can – it costs 3 wood and 1 grain!</p>
      <h3>Fields &amp; animals</h3><p>The plough creates a new field or sows grain on empty fields (1 grain becomes 3). Animals from the market live on empty fields, up to 4 of one kind per field. At the granary, pairs breed.</p>`,
    actions: {
      forest: ['Forest', 'Get all the wood on this space.'],
      quarry: ['Quarry', 'Get all the stone on this space.'],
      granary: ['Granary', 'Get all the grain on this space. If you have at least 2 animals of a kind, you gain one extra animal of this kind if you have room for it.'],
      plough: ['Plough', 'If you have at least one grain and one empty field, sow grain on your empty fields OTHERWISE plough a new field.'],
      workshop: ['Workshop', 'Build one of the constructions below. You must pay the resource cost.'],
      market: ['Market', 'If you have free space on your fields get all the animals on this space OTHERWISE get 2 food.'],
      school: ['School', 'The school is not finished … :-/ You can still go there to get 2 food from the dining hall.'],
      watermill: ['Watermill', 'Pay 1 grain to gain 1 victory point.'],
      flag: ['Flag', 'Play first in the next rounds.'],
      bridge: ['Bridge', 'Pay 1 grain, 1 sheep and 1 cattle for 4 victory points.'],
      fishing: ['Fish pond', 'Get all the food on this space.'],
    },
    buildings: {
      house: ['House', 'At the beginning of the next round, you receive one more farmer.'],
      fireplace: ['Fireplace', 'Exchange one animal for 2 food at any time (your farmer returns at once).'],
      boat: ['Boat', 'When you go fishing, you gain one extra food.'],
      grove: ['Grove', 'When you go to the forest, you gain one extra food.'],
      bakery: ['Bakery', 'New action: pay 1 grain to get 5 food. You get this action for free when you build this.'],
      hen_house: ['Hen house', 'When you go to the granary, you gain one extra food.'],
      church: ['Church', 'New action: get 1 victory point. You get this action for free when you build this.'],
      statue: ['Statue', 'The statue has no effect.'],
      slaughterhouse: ['Slaughterhouse', 'New action: pay 1 cattle to get 3 food and 1 victory point. You get this action for free when you build this.'],
      weaver: ['Weaver', 'When you build this, gain one victory point for every sheep couple.'],
      restaurant: ['Restaurant', 'New action: pay 3 food to get 2 victory points. You get this action for free when you build this.'],
      crane: ['Crane', 'You can build a construction at any time (your farmer returns at once).'],
    },
  },
};

SSF.lang = (localStorage.getItem('ssf-lang') || (navigator.language || 'de')).slice(0, 2) === 'en' ? 'en' : 'de';

SSF.t = function (key, vars) {
  let s = SSF.TEXT[SSF.lang][key];
  if (s === undefined) s = SSF.TEXT.de[key] || key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
};
SSF.actionText = (type) => SSF.TEXT[SSF.lang].actions[type];
SSF.buildingText = (type) => SSF.TEXT[SSF.lang].buildings[type];
