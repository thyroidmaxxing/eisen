# Eisen

Trainings- und Gesundheits-App fürs Handy, läuft offline als Web-App.

- `src/` ist der Quelltext. Die Module in `src/js` werden nach Nummer aneinandergehängt.
- `python3 build.py` baut daraus `index.html`. Die fertige Datei nie von Hand ändern.
- `npm install && npx playwright install chromium && npm test` spielt alle Abläufe im Browser durch. Die Tests nutzen nur erfundene Daten aus `tests/daten`.
- Bei jeder Änderung an der App die Version in `sw.js` erhöhen.
