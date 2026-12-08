# Escape Room

Ein Escape-Room-Spiel im Browser mit fünf Häusern voller Rätsel und einer durchgehenden Geschichte: Die Meisterdiebin „die Elster“ hat Professor Klees Sternenkompass gestohlen – die Spur führt vom Leuchtturm über Burg, Forschungslabor und Seilbahn bis hinauf in den Uhrturm der alten Schule.

Spielen: <https://bzjrdt2rzb-maker.github.io/Nr8-Spiel/>
Teil der [Spielesammlung](https://bzjrdt2rzb-maker.github.io/Nr5-spielesammlung/).

## Häuser

1. **Das Erfinderhaus** (6 Level) – Professor Quirin Klee ist verschwunden: Arbeitszimmer, Gewächshaus-Labor, Küche, Werkstatt, Uhrenkammer, Sternwarte
2. **Der Leuchtturm** (4 Level) – das Licht muss wieder brennen, bevor das Schiff kommt
3. **Burg Grauwacht** (5 Level, jedes mit 5–6 Räumen) – Zellentrakt mit Nachbarzelle, Wärterkammer und Vorratskammer; Fluchttunnel mit Fledermaushöhle und Schmugglerlager; Wachstube mit Küche, Schlafsaal, Waffenkammer und Torwinde; der nächtliche Burghof mit Brunnen, Stall, Schmiede und Kapelle; der Rabenturm mit Archiv, Schreibstube, Taubenschlag und Wehrgang
4. **Das Forschungslabor** (4 Level) – Schleuse mit Dekontamination, Genlabor (Mikroskop, DNA-Schloss, Zentrifuge), Kontrollraum mit Roboter Pixel und die Bergstation der Seilbahn
5. **Die alte Schule** (4 Level) – nachts eingeschlossen: Klassenzimmer, Turnhalle, Lüftungsschacht bis auf den Dachboden und das Finale im Uhrturm, mit Lupo, dem Klassenhamster

Viele Räume haben mehrere Wände: Mit den Pfeilen links und rechts (oder den Pfeiltasten) drehst du dich im Raum um. In der Burg besteht jedes Level aus mehreren Räumen mit Tiefe; Schilder an Türen und Durchgängen führen von Raum zu Raum. Codes stehen nicht an der Wand: Sie verstecken sich in Tagebüchern, Logbüchern, Gebetbüchern und Chroniken zum Durchblättern, unter Schubladen und im Licht eines Kirchenfensters.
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

Ohne Build-Schritt: `index.html`, `style.css`, `game.js` und je Haus eine Datei in `houses/` (Burg, Labor, Schule, dazu `elster.js` für die Figur der Elster), die sich über `window.ESCAPE_HOUSES` einklinkt. Hinweise liegen dort, wo man sie wirklich findet: unter Schubladen, auf der Rückseite von Klemmbrettern, unter einem Kaffeebecher. Viele Dinge lassen sich umdrehen, aufziehen oder verschieben. Wenn ein Haus neue Level bekommt, ziehen gespeicherte Sterne und Spielstände automatisch mit um. Alle Grafiken sind SVG, alle Töne werden per WebAudio erzeugt.

## Veröffentlichen (GitHub Pages)

Repo → *Settings* → *Pages* → *Source: Deploy from a branch* → Branch mit `index.html` wählen → *Save*.
