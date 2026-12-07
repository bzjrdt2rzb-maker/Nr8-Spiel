# Das Erfinderhaus – Escape Room

Ein Escape-Room-Spiel im Browser: Professor Quirin Klee ist verschwunden, und du bist in seinem Haus eingeschlossen.
Löse die Rätsel in drei Räumen und finde den Weg nach draußen.

Spielen: <https://bzjrdt2rzb-maker.github.io/Nr8-Spiel/>
Teil der [Spielesammlung](https://bzjrdt2rzb-maker.github.io/Nr5-spielesammlung/).

## Räume

1. **Arbeitszimmer** – Gemälde, Bücherregal, Zahlenschloss, UV-Lampe und ein Tastenfeld
2. **Gewächshaus-Labor** – Lichterfeld, Gießkanne, Riesenknospe und eine Maschine mit Drehscheiben
3. **Sternwarte** – Glockenspiel, Fernrohr und eine Luke mit Symbol-Ringen

## Bedienung

- Dinge im Raum antippen, um sie zu untersuchen
- Gegenstand unten im Inventar auswählen und dann auf eine Stelle im Raum tippen, um ihn zu benutzen
- Gegenstand auswählen und auf einen anderen Gegenstand tippen, um beide zu kombinieren
- Notizbuch sammelt alle gefundenen Hinweise
- Tipp-Knopf gibt zweistufige Hilfe (erst ein Hinweis, beim zweiten Mal die Lösung) – kostet aber Sterne
- Auge-Knopf zeigt kurz alle Stellen, die man anklicken kann
- Komplett mit Tastatur spielbar (Tab, Enter, Esc)

Fortschritt, Bestzeit und Einstellungen (Ton, Bewegung reduzieren) werden im Browser gespeichert.

## Technik

Ohne Build-Schritt: `index.html`, `style.css`, `game.js`. Alle Grafiken sind SVG, alle Töne werden per WebAudio erzeugt.

## Veröffentlichen (GitHub Pages)

Repo → *Settings* → *Pages* → *Source: Deploy from a branch* → Branch mit `index.html` wählen → *Save*.
