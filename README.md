# Super Strict Farmer

[![CI](https://github.com/jjochum-code/super-strict-farmer/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jjochum-code/super-strict-farmer/actions/workflows/ci.yml)
[![Codequalität](https://jjochum-code.github.io/super-strict-farmer/badges/qualitaet.svg)](https://github.com/jjochum-code/super-strict-farmer/actions/workflows/ci.yml?query=branch%3Amain)
[![Testabdeckung](https://jjochum-code.github.io/super-strict-farmer/badges/abdeckung.svg)](https://github.com/jjochum-code/super-strict-farmer/actions/workflows/ci.yml?query=branch%3Amain)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/jjochum-code/super-strict-farmer/badge)](https://scorecard.dev/viewer/?uri=github.com/jjochum-code/super-strict-farmer)
[![Version](https://jjochum-code.github.io/super-strict-farmer/badges/version.svg)](https://github.com/jjochum-code/super-strict-farmer/releases)
[![Lizenz](https://jjochum-code.github.io/super-strict-farmer/badges/lizenz.svg)](LICENSE)

**▶ Direkt im Browser spielen: <https://jjochum-code.github.io/super-strict-farmer/>**

![Die schwebende Insel von Super Strict Farmer](docs/screenshot.png)

Zwei Bauernfamilien, eine winzige schwebende Insel und zwölf Runden, um mehr Siegpunkte zu sammeln als der Nachbar. Man fällt Holz im Wald, bricht Stein am Berg, pflügt Felder, holt Fisch aus dem Teich, züchtet Schafe und Rinder und baut Häuser, Bäckereien und Kirchen. Ganz nebenbei müssen alle Bauern satt werden, denn wer nichts zu essen hat, verhungert. Daher der Name: Dieser Bauer ist *super strict*.

## Hinweis: die Geschichte des Spiels

Super Strict Farmer entstand im April 2012 in 48 Stunden beim Game-Jam **Ludum Dare 23** zum Thema „Tiny World“. Damals war es in Haxe geschrieben und lief als Flash-Spiel. Seit dem Ende von Flash war es nicht mehr spielbar, und die Projektseite ist offline.

Diese Neuauflage holt das Spiel zurück:

- **Quellcode:** Der Haxe-Code von 2012 ist nicht Teil dieses Repos. Er ist im Internet Archive erhalten: [sources.zip](https://web.archive.org/web/20141213192804/https://dl.dropboxusercontent.com/u/5708192/LD23/sources.zip) und die [Original-Regelseite](https://web.archive.org/web/20141213192802/https://dl.dropboxusercontent.com/u/5708192/LD23/index2.html). Regeln, Spieldaten, Karten und KI dieser Neuauflage sind daraus portiert.
- **Grafik:** Die Original-Grafiken steckten in der SWF-Datei, die nirgends archiviert ist. Deshalb sind alle Sprites neu gezeichnet. Vorlage war das Gameplay-Video [„Casual Friday: Super Strict Farmer (Ludum Dare Special)“](https://youtu.be/-3zKdXk8ZUg): Strohdächer, dunkle Laubbäume, grauer Berg mit Wasserfall, Teich als Wasserwürfel an der Inselkante, Titelbildschirm mit den beiden Helden.
- **Technik:** reines HTML, CSS und JavaScript, ohne Build-Schritt, ohne Abhängigkeiten und ohne Bilddateien. Alle Sprites werden zur Laufzeit gezeichnet, alle Sounds per WebAudio erzeugt.

## Features

- **1 Spieler** gegen die KI in drei Stufen (Leicht, Normal, Schwer) oder **2 Spieler** an einem Gerät
- **Responsiv:** Desktop, Tablet und Handy, im Hoch- und Querformat
- **Infoboxen:** Überfahren (oder einmal Antippen) zeigt zu jedem Platz und jeder Karte, was es gerade gibt: was dort liegt, was jede Runde dazukommt, was man zahlt und bekommt, und wer den Platz besetzt
- **Zoom:** Strg + Mausrad, Trackpad-Pinch, Doppelklick, zwei Finger oder die Buttons +/−; ist hineingezoomt, verschiebt man die Insel per Ziehen oder Mausrad. Ohne Strg scrollt das Mausrad die Seite
- **Maus, Touch und Tastatur:** Klicken bzw. ein zweites Tippen bestätigt die Wahl; mit Pfeiltasten und Enter geht es ganz ohne Maus
- **Hungerwarnung:** Jedes Spielerpanel zeigt, was die Bauern am Rundenende essen werden, und warnt rechtzeitig, bevor jemand verhungert
- **Rundenbilanz:** Nach jeder Runde eine kurze Übersicht pro Spieler mit Ernte, Essen, Verhungerten, neuen Bauern und allen Änderungen der Runde
- **Lebendige Insel:** Bauern hacken Holz, hämmern, angeln, schwenken die Fahne, winken und denken nach; Rauch steigt aus den Schornsteinen, das Mühlrad dreht sich, Fische springen, Vögel und Schmetterlinge ziehen vorbei
- **Farbunabhängig:** Blau trägt ●, Rot ✚ – auf Ringen, Wimpeln, Fahne und Panels
- **Ausführliche Anleitung** im Startmenü: Ablauf einer Runde, alle Aktionsplätze und Gebäude mit Kosten und Ertrag, Felder und Tiere, Wertung, Bedienung und Tipps
- **Deutsch und Englisch**, auswählbar im Titelbildschirm
- Soundeffekte, die sich abschalten lassen; die Einstellung wird gespeichert

## Regeln in Kürze

Das Spiel dauert 12 Runden. Die Spieler setzen abwechselnd je einen Bauern auf einen freien Aktionsplatz: Wald, Steinbruch, Kornspeicher, Fischteich, Pflug, Markt, Werkstatt, Wassermühle, Brücke, Schule oder Fahne. Auf leeren Plätzen sammeln sich jede Runde neue Rohstoffe an. Mit Gebäudekarten baut man neue Häuser, Siegpunkt-Gebäude und Gebäude mit eigenen Aktionen.

Am Rundenende wird geerntet. Danach isst jeder Bauer 1 Nahrung, ersatzweise Getreide, ersatzweise einen Siegpunkt. Bleibt nichts davon übrig, verhungert er. Ein leeres Haus bringt einen neuen Bauern, und Tierpaare bekommen Nachwuchs, wenn auf den Feldern Platz ist.

Am Ende gibt es Bonuspunkte: je 4 Nahrung, je 3 Getreide, je 2 Schafe und jedes Rind zählen einen Punkt. Wer die meisten Siegpunkte hat, gewinnt. Die Kurzregeln stehen im Spiel unter **?**, die ausführliche Anleitung im Startmenü.

## Lokal spielen

`index.html` einfach im Browser öffnen. Wer lieber einen lokalen Server nutzt:

```bash
python3 -m http.server 8000
```

Danach <http://localhost:8000> öffnen.

## Projektstruktur

```
index.html        Seite und Layout
css/style.css     responsives Design
js/i18n.js        Texte Deutsch/Englisch
js/data.js        Spieldaten aus dem Original (Aktionsplätze, Gebäude, Karten)
js/rules.js       reine Regelberechnungen (Essen, Endwertung, Gleichstand)
js/pixel.js       Pixel-Art-Sprites, prozedural gezeichnet
js/audio.js       Soundeffekte per WebAudio
js/view.js        Canvas-Renderer der Iso-Insel, Animationen
js/hud.js         HTML-Oberfläche: Panels, Karten, Infoboxen, Overlays
js/guide.js       ausführliche Anleitung (Menüpunkt im Startbildschirm)
js/ai.js          Computergegner
js/game.js        Regeln und Spielablauf
js/main.js        Start, Titelbildschirm, Eingabe
tests/            automatische Tests der Spiellogik (Node, ohne Abhängigkeiten)
.github/          automatische Prüfungen und Veröffentlichung
docs/             Screenshot für diese Seite
```

## Tests

Die Spiellogik läuft in den Tests ohne Browser; Grafik und Oberfläche werden durch Platzhalter ersetzt. Geprüft werden Start, Auffüllen, Pflügen und Säen, Markt, Platz für Tiere, Bauen, Rundenende mit Ernte, Essen und Verhungern, Endwertung und Gleichstand – und mehrere komplette Partien KI gegen KI. Bei jedem Push laufen sie auch auf GitHub, zusammen mit der Code-Prüfung durch ESLint. Nur wenn beides grün ist, wird das Spiel veröffentlicht.

```bash
npm test
```

(oder ohne npm: `node --test 'tests/*.test.js'`, Node 20 oder neuer)

Code-Prüfung (ESLint, nur für die Entwicklung – das Spiel selbst braucht keine Pakete):

```bash
npm ci
npm run lint
```

Bei jedem Push berechnet die CI außerdem Codequalität (CodeQL) und Testabdeckung und zeichnet daraus die Badges oben. Die Funde stehen in der Zusammenfassung des CI-Laufs, die Berechnung in `scripts/score.js`.

Neue Version veröffentlichen: auf GitHub **Actions → Release → Run workflow**.

## Unterschiede zum Original

- Grafiken und Sounds sind neu, weil die Originale verloren sind.
- Bekannte Bugs aus den Kommentaren im Originalcode (siehe Archiv-Link oben) sind behoben:
  - Das 5. und 6. Feld von Blau lag auf den Bauplätzen von Rot.
  - Der Pflug lässt sich nicht mehr wählen, wenn er nichts bewirkt.
  - Nach einer Gratis-Aktion kehrt ein Bauer nicht mehr doppelt heim.
- Die KI ist etwas klüger:
  - Sie nimmt die Fahne nicht mehr, wenn sie schon Startspieler ist.
  - Sie nutzt jetzt auch Schlachthof, Restaurant und Kran.

## Lizenz

MIT, wie schon das Original. Siehe [LICENSE](LICENSE).
