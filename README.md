# FitDich – Wissenschaft statt Broscience

FitDich ist eine lokal nutzbare SPA für regelbasierte Gym-Trainingsplanung und eine wöchentlich rotierende AMRAP-Challenge. React, Vite, Express und SQLite; keine Konten, kein API-Schlüssel, keine manuelle Datenbankinstallation.

## Voraussetzungen

Node.js 24 (npm wird mitinstalliert), Git für den Clone und ein Browser. Installationsquelle: https://nodejs.org/en/download. Prüfen mit `node -v` und `npm -v`. Ein Schreibrecht im Projektordner ist erforderlich. Die Datenbank wird über `node:sqlite` automatisch initialisiert. Die Anwendung benötigt im Entwicklungsbetrieb die freien Ports 5173 und 3000.

## Installation und Start

Im Repository-Stamm:

```bash
npm install
npm run dev
```

Browser: http://localhost:5173 . Vite leitet `/api` an Express auf 127.0.0.1:3000 weiter.

## Tests und Produktionsstart

```bash
npm test
npm run build
npm start
```

Vor `npm start` den Entwicklungsserver mit Ctrl+C beenden. Im Produktionsbetrieb ist die Anwendung unter http://127.0.0.1:3000 erreichbar; Express liefert den gebauten SPA-Code einschließlich direkter Routen wie `/planner` aus. Ein Build ist vor dem ersten Produktionsstart notwendig. Zum Beenden Ctrl+C.

`npm test` enthält 24 Generator-, 12 Service-/SQLite- und 3 HTTP-Integrationstests sowie 3 Tests für die Zitat-API (42 Tests erwartet; die Zitat-Tests laufen ohne Internet). Die Tests benutzen eigene temporäre Datenbanken.

## Funktionen

- **Trainingsplanung:** Fitnesslevel, zulässige Trainingstage und Trainingsziel wählen, Plan erstellen. Anzeige von Trainingstagen, Ruhetagen, Übungen, Satz-/Wiederholungs-/Pausenparametern und Erklärungen.
- **Übungsaustausch:** Alternativen derselben Äquivalenzgruppe auswählen. Satzanzahl, Wiederholungen, Pausen und Position bleiben gleich. Speichern übernimmt Änderungen dauerhaft.
- **Meine Trainingspläne:** Mehrere Pläne laden, ändern und erneut speichern.
- **Übungsbibliothek:** 34 Gym-Übungen mit lokalen Beschreibungen nach Muskelgruppe filtern. Keine externe Artikelsuche.
- **AMRAP:** Cindy (20 Minuten), Full Body Burn (15), Explosive Power (12), Core & Conditioning (15). Automatische Rotation ab Montag 30.11.2026, jeweils Montag 00:00 Uhr Europe/Berlin. Nur vollständige Runden erfassen. Mehrere Versuche und Historie je aktuell angezeigter Challenge; privates Teilen als Text. Cindy ist ein CrossFit-Benchmark, die übrigen Workouts sind FitDich-Varianten.
- **Spruch des Tages (externe API):** Die Startseite zeigt einen Motivationsspruch von [ZenQuotes](https://zenquotes.io/). Das Backend ruft die API ohne Schlüssel ab und speichert den Spruch einen Tag zwischen. Ist die API nicht erreichbar, wird der Spruch ausgeblendet; alle anderen Funktionen bleiben nutzbar.

## Daten und Architektur

SQLite-Datei: `backend/database/data/fitdich.sqlite` (lokal, nicht versioniert). Der wiederholbare Seed ergänzt Stammdaten, überschreibt keine gespeicherten Pläne und Ergebnisse. Tests setzen `FITDICH_DB_PATH` auf eine eigene Datei. Löschen der echten DB löscht die gespeicherten Daten; für ein Backup zuerst Server beenden.

```text
fitdich/
├── backend/
│   ├── database/
│   ├── repositories/
│   ├── services/
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── styles/
├── tests/
├── package.json
├── package-lock.json
├── vite.config.js
├── REQUIREMENTS.md
├── TRAINING_RULES.md
└── SYSTEM.md
```

React sendet HTTP/JSON-Anfragen an Express; die Geschäftslogik liegt im Backend, SQL in den Repositories. 
