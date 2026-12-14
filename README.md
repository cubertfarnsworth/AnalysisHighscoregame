# Funktionen-Challenge – Mathe-Highscorespiel

Ein browserbasiertes Lernspiel zu Potenzfunktionen und ganzrationalen Funktionen. Es benötigt keinen Server und keine Installation.

## Lokal starten

1. Lade den Ordner herunter bzw. entpacke das ZIP.
2. Öffne `index.html` in einem aktuellen Browser.
3. Klicke auf **Spiel starten**.

Alle Spieldateien sind statisch. Die extern eingebundene Google-Schrift ist optional; ohne Internet nutzt die Seite eine Systemschrift.

## Auf GitHub Pages veröffentlichen

1. Erstelle auf GitHub ein neues Repository, z. B. `funktionen-challenge`.
2. Lade `index.html`, `styles.css`, `game.js` und `README.md` in das Stammverzeichnis des Repositorys hoch.
3. Öffne im Repository **Settings → Pages**.
4. Wähle unter **Build and deployment** die Option **Deploy from a branch**.
5. Wähle den Branch `main` und den Ordner `/ (root)`, danach **Save**.
6. Nach dem GitHub-Pages-Deployment ist das Spiel unter `https://DEIN-BENUTZERNAME.github.io/funktionen-challenge/` erreichbar.

## Funktionen

- 30 gemischte Aufgaben pro Spielrunde
- Multiple Choice, Rechenfelder, Wertetabellen und Graphenanalysen
- SVG-Graphen direkt aus mathematischen Funktionsdefinitionen
- Sofortige Auswertung und kurze Erklärungen
- Punkte, Serienbonus und thematische Ergebnisauswertung
- Persönlicher Highscore via `localStorage` im jeweiligen Browser
- Responsives Layout für Desktop, Tablet und Smartphone

## Hinweis zu Java und JavaScript

GitHub Pages hostet statische Webseiten. Dieses Projekt verwendet HTML, CSS und JavaScript, das direkt im Browser läuft. Ein Java-Server ist dafür nicht erforderlich und wird von GitHub Pages nicht ausgeführt.

## Datenschutz

Das Spiel sendet keine Antworten oder Spielstände an einen Server. Der persönliche Highscore wird im lokalen Browserspeicher (`localStorage`) auf dem jeweiligen Gerät gespeichert.
