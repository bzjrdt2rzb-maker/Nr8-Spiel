# Escape Room

Ein Escape-Room-Spiel im Browser mit fünf Häusern voller Rätsel, Geschichten zwischen den Leveln und einer Weltkarte.

Spielen: <https://bzjrdt2rzb-maker.github.io/Nr8-Spiel/>
Teil der [Spielesammlung](https://bzjrdt2rzb-maker.github.io/Nr5-spielesammlung/).

## Häuser

1. **Das Erfinderhaus** (6 Level) – Professor Quirin Klee ist verschwunden: Arbeitszimmer, Gewächshaus-Labor, Küche, Werkstatt, Uhrenkammer, Sternwarte
2. **Der Leuchtturm** (4 Level) – das Licht muss wieder brennen, bevor das Schiff kommt
3. **Burg Grauwacht** (3 Level) – Kerkerzelle mit vier Wänden, ein dunkler Fluchttunnel mit Abzweigungen und die Wachstube
4. **Das Forschungslabor** (3 Level) – Schleuse mit Dekontamination, Genlabor (Mikroskop, DNA-Schloss, Zentrifuge) und Kontrollraum mit Roboter Pixel
5. **Die alte Schule** (3 Level) – nachts eingeschlossen: Klassenzimmer, Turnhalle und Lüftungsschacht bis in den Uhrturm, mit Lupo, dem Klassenhamster

Viele Räume haben mehrere Wände: Mit den Pfeilen links und rechts (oder den Pfeiltasten) drehst du dich im Raum um.
Tunnel und Schächte bestehen aus Abschnitten, durch die du dich vorwärts bewegst.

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

Ohne Build-Schritt: `index.html`, `style.css`, `game.js` und je Haus eine Datei in `houses/` (Burg, Labor, Schule), die sich über `window.ESCAPE_HOUSES` einklinkt. Alle Grafiken sind SVG, alle Töne werden per WebAudio erzeugt.

## Veröffentlichen (GitHub Pages)

Repo → *Settings* → *Pages* → *Source: Deploy from a branch* → Branch mit `index.html` wählen → *Save*.
