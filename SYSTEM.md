# FitDich – Systemarchitektur

Version 0.4 – Implementierungskandidat, 06.12.2026

Verbindliche Produkt- und Trainingsregeln: REQUIREMENTS.md (v0.5), TRAINING_RULES.md (v1.0). Dieses Dokument konkretisiert sie technisch. Die beschriebenen Kernverträge sind im Quellcode umgesetzt.

## 1. Technologie und Laufzeit

- JavaScript mit ES Modules, React (funktionale Komponenten und Hooks), Vite, React Router, klassisches CSS, Fetch API.
- Node.js 24, Express, SQLite über `node:sqlite` (Verfügbarkeit mit verwendeter Node-Version bei Projektsetup prüfen), Node Test Runner (`node:test`).
- Eine zentrale package.json, ein Lockfile. npm-Pakete nur bei konkretem Bedarf. Git/GitHub, IntelliJ IDEA; lokale Nutzung ohne Accounts.
- Browser (React) -> HTTP/JSON -> Express -> Service -> Repository -> SQLite. Keine direkte DB-Verbindung aus dem Browser. Geschäftsregeln nicht in UI oder HTTP-Handlern duplizieren.
- `npm install`, `npm run dev`, `npm run build` aus Repository-Wurzel. Entwicklungsserver Vite (5173) und Express (3000, lokal gebunden) parallel über `concurrently`. Vite-Proxy leitet `/api` an Express. Im Produktionsbetrieb liefert Express zusätzlich den Vite-Build aus (SPA-Fallback nur für Nicht-API-Routen). `npm start` als vorgesehener Produktionsstart. Konkrete Skripte und Portkonflikte im Setup prüfen. Keine manuelle DB-Einrichtung, kein Cronjob, keine externen Zugangsdaten für Kernfunktionen.

## 2. Zielstruktur (Ordner erst bei Bedarf anlegen)

```text
fitdich/
  frontend/
    index.html
    src/
      main.jsx
      App.jsx
      pages/
      components/
      services/          # HTTP-Zugriff
      styles/
  backend/
    server.js
    routes/
    controllers/
    services/
    repositories/
    database/            # Initialisierung, Schema, Seed-Daten
      data/              # lokale SQLite-Datei, nicht versioniert
  tests/
  package.json
  package-lock.json
  vite.config.js
  .gitignore
  README.md
  REQUIREMENTS.md
  TRAINING_RULES.md
  SYSTEM.md
```

Routes definieren HTTP-Pfade und Methoden; Controller nehmen Requests entgegen, validieren deren Form und erzeugen Responses; Services wenden fachliche Regeln an und validieren fachliche Zusammenhänge; Repositories kapseln SQL. Bei kleinen Endpunkten dürfen Route und Controller in einem Modul liegen. `trainingRules.js` enthält die zentralen Trainingsregeln. Übungsstammdaten und AMRAP-Pool sind versionierte Seed-Daten.

## 3. Datenmodell (SQLite)

Konventionen: snake_case in SQL, camelCase in JavaScript und JSON; INTEGER PRIMARY KEY für IDs, TEXT für Namen, ISO-Datumswerte und nominale Kategorien. NOT NULL, CHECK, UNIQUE und FOREIGN KEY passend zu den Regeln. SQLite-Boolean als INTEGER 0/1. Fremdschlüsselprüfung explizit sicherstellen. SQL-Parameter binden statt Nutzereingaben in SQL-Strings einzusetzen.

```mermaid
erDiagram
    TRAINING_PLANS ||--|{ TRAINING_DAYS : contains
    TRAINING_DAYS ||--|{ TRAINING_PLAN_EXERCISES : contains
    EXERCISES ||--o{ TRAINING_PLAN_EXERCISES : references
    CHALLENGES ||--|{ CHALLENGE_EXERCISES : contains
    EXERCISES ||--o{ CHALLENGE_EXERCISES : references
    CHALLENGES ||--o{ CHALLENGE_RESULTS : records
```

### exercises

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK |
| name | TEXT | Pflicht, nicht leer |
| category | TEXT | GYM oder AMRAP |
| muscle_group | TEXT | Pflicht für GYM, optional/NULL für AMRAP |
| equivalence_group | TEXT | Pflicht für GYM, NULL für AMRAP |
| is_default | INTEGER | 0/1; AMRAP immer 0 |
| description | TEXT | Optional; eigene kurze Beschreibung |

GYM: 34 Übungen, 18 Gruppen, 7 Muskelgruppen nach TRAINING_RULES.md. Muskelgruppe explizit speichern (Nutzerentscheidung); Konsistenz zwischen Muskel- und Äquivalenzgruppe beim Seed prüfen. Gruppenbezeichnungen eindeutig. Genau eine Standardübung je GYM-Gruppe (partieller UNIQUE-Index kann höchstens eine erzwingen; Existenz und vollständige Katalogabdeckung zusätzlich im Seed/Service prüfen). AMRAP-Übungen werden unabhängig von GYM-Übungen klassifiziert, auch bei ähnlichen Namen. Kein exercise_type.

### training_plans

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK |
| level | TEXT | BEGINNER, INTERMEDIATE, ATHLETE |
| goal | TEXT | HYPERTROPHY, STRENGTH, ENDURANCE |
| days_per_week | INTEGER | 2–6, levelabhängig validiert |
| created_at | TEXT | ISO-Zeitstempel in UTC |
| explanations_json | TEXT | JSON-Array mit Erklärungstexten zum gespeicherten Stand |

Mehrere lokale Pläne möglich; kein user_id. Erklärungen als Snapshot (kein eigenes relationales Suchkriterium). Anzeigename kann aus Level, Ziel und Erstellungsdatum abgeleitet werden. Kein separates Namensfeld nötig.

### training_days

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK |
| plan_id | INTEGER | FK -> training_plans.id |
| weekday | INTEGER | ISO-Wochentag 1 (Mo) bis 7 (So) |
| template | TEXT | GK, OK, UK, PUSH, PULL, LEGS |

UNIQUE(plan_id, weekday). Anzahl und Reihenfolge der Tage folgen TRAINING_RULES.md. Ruhetage werden bei Darstellung abgeleitet, nicht gespeichert.

### training_plan_exercises

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK |
| training_day_id | INTEGER | FK -> training_days.id |
| exercise_id | INTEGER | FK -> exercises.id (nur GYM) |
| position | INTEGER | >= 1 |
| sets | INTEGER | > 0 |
| reps_min, reps_max | INTEGER | > 0, min <= max |
| rest_min_seconds, rest_max_seconds | INTEGER | >= 0, min <= max |

UNIQUE(training_day_id, position). Parameter werden bewusst je Planeintrag als Snapshot gespeichert: spätere Änderungen des Regelwerks wirken nicht rückwirkend; später auch unterschiedliche Parameter pro Übung möglich. Austausch ändert nur exercise_id und lässt Position und Parameter unverändert. Die aktuell gespeicherte Übung bestimmt die zulässige Äquivalenzgruppe; neue Pläne werden anhand ihrer Schablone geprüft.

### challenges

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK, stabil |
| name | TEXT | Pflicht |
| duration_seconds | INTEGER | > 0 |
| rotation_order | INTEGER | UNIQUE, >= 1 |

Fester Pool von vier abgestimmten Challenges (siehe Abschnitt 9). Keine Gültigkeitsdatumsfelder pro Challenge nötig. Nach Aufnahme von Ergebnissen Challenge-Bedingungen und Reihenfolge nicht stillschweigend ändern; bei späterer Änderung neue Challenge-ID erwägen.

### challenge_exercises

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK |
| challenge_id | INTEGER | FK -> challenges.id |
| exercise_id | INTEGER | FK -> exercises.id (nur AMRAP) |
| position | INTEGER | >= 1 |
| repetitions | INTEGER | > 0 |

UNIQUE(challenge_id, position), UNIQUE(challenge_id, exercise_id). 3–5 unterschiedliche Bodyweight-Übungen je Challenge; Anzahl und Kategorie im Seed/Service prüfen. Reihenfolge verbindlich.

### challenge_results

| Attribut | Typ | Regel |
|---|---|---|
| id | INTEGER | PK |
| challenge_id | INTEGER | FK -> challenges.id |
| week_start | TEXT | Lokaler Montag als YYYY-MM-DD |
| rounds | INTEGER | Sichere nichtnegative Ganzzahl |
| created_at | TEXT | ISO-Zeitstempel in UTC |

Score = rounds. Kein extra_reps, kein separates score-Feld, kein user_id. Mehrere Versuche pro Woche zulassen (Vorschlag), lokale Historie, keine Rangliste. Neue Ergebnisse nur für die aktuelle Challenge/Woche annehmen; bei Wochenwechsel während der Eingabe freundlich zum Neuladen auffordern. Ergebnisse früherer Wochen bleiben lesbar.

### Konsistenz und Speicherung

- Anlegen eines Plans einschließlich Tage und Planeinträge in einer Transaktion. Bei einem Fehler vollständig zurückrollen.
- Löschung von Plan -> Tage -> Planeinträge mit CASCADE vorbereiten; Löschfunktion ist nicht Teil des vereinbarten Mindestumfangs. Referenzierte Übungen/Challenges nicht unbemerkt löschen.
- DB-Datei lokal, nicht committen. Schema und Seed-Code committen. Initialisierung wiederholbar, darf gespeicherte Ergebnisse/Pläne nicht überschreiben. Stabile Übungs- und Challenge-IDs. Keine personenbezogene Nutzerverwaltung.
- Gespeicherte Pläne behalten Parameter und Erklärungen. Kennzahlen aus gespeicherten Einträgen ableiten; keine zusätzlichen Gesamtvolumen-Spalten.

## 4. Fachliche Services

- ExerciseService: GYM-Katalog, Muskelgruppenfilter (Frontend darf die kleine Liste lokal filtern), Alternativen derselben Äquivalenzgruppe ohne Ausgangsübung. Kein Austausch für AMRAP.
- TrainingPlanService: TRAINING_RULES.md anwenden. 15 gültige Level/Tage/Ziel-Kombinationen; Standardübung pro Kategorie; feste Reihenfolge; drei Sätze je Übung. Erklärungstexte passend zu den tatsächlich angewandten Regeln. Generierung zunächst ohne Persistenz. Keine Dauerberechnung in erster Version.
- ChallengeService: Pool nach rotation_order sortieren; Montag 00:00 in Europe/Berlin als Wechsel. Referenzmontag 2026-11-30. Zahl der seitdem vergangenen Kalenderwochen aus lokalen Kalenderdaten bestimmen, nicht aus 7*24 Stunden tatsächlicher Zeit (Sommerzeit). Index = elapsedWeeks % pool.length; bei negativen Werten normalisieren. Leerer Pool: definierter Fehler/Leerzustand. Beim Teilen Name, Dauer, Workout-Kennung/Bedingungen, Wochenbeginn, vollständige Runden ausgeben.
- QuoteService (F14): ruft den Spruch des Tages von ZenQuotes ab (Timeout 3 s), speichert ihn einen Tag im Speicher und liefert bei Ausfall 503 bzw. bei ungültiger Antwort 502. Übungsbeschreibungen stammen weiterhin aus lokalen Stammdaten.

## 5. REST-API (implementierter Vertrag)

| Methode und Pfad | Eingabe | Erfolg |
|---|---|---|
| GET /api/exercises | optional keine; GYM-Liste | 200, Exercise[] |
| GET /api/exercises/:id/alternatives | GYM-Übungs-ID | 200, Exercise[] (auch leer) |
| POST /api/plans/generate | level, daysPerWeek, goal | 200, Planentwurf |
| POST /api/plans | level, daysPerWeek, goal, optional substitutions | 201, gespeicherter Plan |
| GET /api/plans | – | 200, Planübersicht |
| GET /api/plans/:id | – | 200, Plan mit Tagen, Übungen, Erklärungen |
| PUT /api/plans/:id | JSON-Objekt `exercises`: vollständiges Array aus `id` (Planeintrag) und `exerciseId` | 200, aktualisierter Plan |
| GET /api/challenges/current | – | 200, Challenge mit weekStart und geordneten Übungen |
| POST /api/challenges/:id/results | weekStart, rounds | 201, gespeichertes Ergebnis |
| GET /api/challenges/:id/results | – | 200, lokale Historie dieser Challenge |
| GET /api/quote | – | 200, `{ text, author }` (Spruch des Tages von ZenQuotes); 503, wenn die API nicht erreichbar ist |

Beispiel Generierungsanfrage: `{ "level": "BEGINNER", "daysPerWeek": 2, "goal": "HYPERTROPHY" }`.

Planantwort: level, daysPerWeek, goal, days[] (weekday, template, exercises[] mit exerciseId, name, equivalenceGroup, position, sets, repsMin, repsMax, restMinSeconds, restMaxSeconds), explanations[] und berechnete Kennzahlen. Gespeicherte Pläne/Einträge besitzen zusätzlich IDs. Optional substitutions beim neuen Speichern: Array aus weekday, position, exerciseId. Backend erzeugt den kanonischen Plan erneut und prüft jede Ersetzung gegen die ursprüngliche Gruppe; nimmt keine vom Client vorgegebenen Sätze/Pausen an. Bei PUT werden die existierenden Parameter nicht neu generiert; nur zulässige Ersetzungen gespeichert. Doppelte/fehlende/ungültige Positionen bzw. Eintrags-IDs abweisen. Validierung im Backend unabhängig vom Frontend.

HTTP-Fehler: 400 ungültige Eingaben, 404 unbekannte Ressourcen, 409 Konflikt beim Wochenwechsel, 500 unerwarteter Fehler (keine internen Details ausgeben). Einheitliches JSON-Fehlerformat, z.B. `{ "message": "Ungültige Eingabe" }`. Fetch muss neben Netzwerkfehlern auch nicht erfolgreiche HTTP-Statuscodes behandeln.

## 6. Frontend und State

Routen: `/` (Landing), `/planner` (Formular, generierter Plan, Erklärungen), `/exercises` (Bibliothek mit Muskelgruppenfilter), `/plans` (lokal gespeicherte Pläne), `/challenge` (aktuelle Challenge und lokale Historie). Konkrete Komponenten erst beim Entwickeln aufteilen. Gemeinsame Navigation, wiederverwendbare Karten/Formularfelder, responsive CSS. State möglichst lokal, nach Bedarf an gemeinsamen Elternknoten anheben; kein Redux. Loading/Empty/Error sichtbar behandeln. Clipboard für privates Teilen, kein öffentliches Ergebnis-Backend.

## 7. Tests und Abnahme

- Logiktests: 15 gültige Eingabekombinationen, ungültige Level/Tage/Ziele, Standardübungen (auch Core_1), Reihenfolge, Sollwerte TRAINING_RULES.md, keine AMRAP-Übungen im Plan, zulässige und unzulässige Alternativen, fehlende Alternativen.
- AMRAP: Wochenwechsel, Jahreswechsel, Sommerzeit, Rotation Woche 4 -> 1 bei vier Challenges, ungültige Rundenzahlen und falsche Woche, leere Liste.
- Persistenz/API: frische temporäre DB, Seed wiederholbar, Pläne speichern/laden/austauschen, Ergebnisse speichern/laden, ungültige IDs und Eingaben.
- Manuell: Landing, Routing ohne Neuladen, responsiv, Filter, Formular, Plan, Austausch, Erklärung, Challenge, Fehlerzustände.
- Prüfung: frischer Clone, `npm install`, `npm run dev`, `npm run build`; Zugriff auf privates Repository und notwendige Node-Version vorher klären. `npm test` führt 42 Tests aus (Generator, Service/SQLite, HTTP und Zitat-API mit gefälschtem fetch).

## 8. Quellen und Abgrenzung

- Export Portfolio Prüfung.pdf S. 4: erlaubte Technologien/Pakete; S. 6–7: Mindestanforderungen und Start; S. 10: Code Walkthrough; S. 13: Datenbankbonus, API und Validierung.
- Webengineering.pdf S. 89, 95, 98: Dokumentation, bewusste Stackwahl, KISS; S. 397–402: Node.js; S. 476 ff.: JS-Objekte; S. 638–645: DOM-Events; S. 652–655: HTTP-Client/Server. Express, Vite, node:sqlite, Schichtenarchitektur und konkretes Schema sind ergänzende Entwurfsentscheidungen, nicht vom Dozenten vorgeschrieben.
- TRAINING_RULES.md und Anforderungen v0.3, abgestimmte Projektskizze und AMRAP-Entscheidungen im Konzeptionschat.
- Noch offen: vollständige HTTP-/Browser-/Build-Abnahme, Detailgestaltung und optionale Dauerberechnung. Keine Bewertungspunkte garantiert.

## 9. Abgestimmte Challenge-Daten und tatsächliche Umsetzung

| ID | Name | Minuten | Reihenfolge und Wiederholungen |
|---|---|---:|---|
| 1 | Cindy | 20 | 5 Klimmzüge, 10 Liegestütze, 15 Kniebeugen |
| 2 | Full Body Burn | 15 | 5 Burpees, 10 Liegestütze, 10 Sit-ups, 15 Kniebeugen |
| 3 | Explosive Power | 12 | 5 Burpees, 10 Jump Squats, 10 Ausfallschritte (5 je Bein), 15 Sit-ups |
| 4 | Core & Conditioning | 15 | 10 Liegestütze, 15 Sit-ups, 20 Mountain Climbers (10 je Seite) |

Cindy ist ein CrossFit-Benchmark, die anderen drei sind eigene abgestimmte Varianten. Kein Zusatzgewicht, keine Kettlebell Swings. IDs 35–42 für AMRAP. Der Wochenwechsel erfolgt Montag 00:00 Europe/Berlin; Score = vollständige Runden.

Umsetzung: `database.js` initialisiert `schema.js` (alle sieben Tabellen), `seedExercises.js` (inklusive Beschreibungen mit stabilen IDs) und `seedChallenges.js`. Repositories kapseln SQL; `transaction.js` kapselt synchrone Transaktionen; `errors.js` enthält die gemeinsamen Fehlertypen. `planPersistenceService.js` ergänzt die Kennzahlen bei gespeicherten Plänen und prüft die Austauschgruppen beim Speichern und Aktualisieren. `challengeService.js` berechnet die Rotation mit lokalen Kalenderdaten. `server.js` stellt alle API-Routen und den SPA-Fallback bereit. `EditableTrainingPlan.jsx` kapselt Übungstausch und Speicherung für Planner und PlansPage; die API-Schicht liegt in `frontend/src/services/` (gemeinsamer HTTP-Client `api.js`, fachspezifische Module für Übungen, Trainingspläne und Challenges). Die Historie zeigt die Ergebnisse aller gespeicherten Wochen der aktuell angezeigten Challenge. Eine Auswahl anderer Challenge-Historien außerhalb ihrer Rotationswoche ist nicht umgesetzt.

Externe API: Spruch des Tages von ZenQuotes über `quoteService.js` und `GET /api/quote`; die Startseite blendet ihn bei einem Fehler aus.

`FITDICH_DB_PATH` kann für Tests eine alternative Datenbankdatei oder `:memory:` angeben. Ohne diese Variable bleibt der bestehende lokale SQLite-Pfad unverändert. Kein Austausch von Nutzerdaten beim Seed.
