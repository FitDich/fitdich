# FitDich – Projektstand und Übergabe

Stand: 03.12.2026 – Übergang zu Phase 4.3 (Anamnesebogen und Trainingsplananzeige).
Abgabe laut Prüfungsfolien: 06.12.2026; Präsentation: 16.12.2026. Abweichungen vom offiziellen Zeitplan sind nicht bekannt.

## 1. Maßgebliche Unterlagen

- Export Portfolio Prüfung.pdf – verbindliche Prüfungsanforderungen, insbesondere S. 4, 6, 7, 10, 12, 13, 14.
- Skizze.txt – ursprüngliche Produktidee; durch spätere abgestimmte Entscheidungen teilweise überholt (insbesondere Backend-Technologie und Funktionsumfang).
- REQUIREMENTS.md v0.3 – Produktumfang, funktionale und nichtfunktionale Anforderungen.
- TRAINING_RULES.md v1.0 – verbindliche fachliche Gym-Regeln TR01–TR10, 15 gültige Eingabekombinationen und Referenzfälle.
- SYSTEM.md v0.1 – Architekturentwurf, sieben Tabellen, REST-Verträge, Frontend, Tests und Startkonzept. Noch nicht vollständig umgesetzt; tatsächlichen Code bei Abweichungen prüfen und Dokumentation synchronisieren.
- Webengineering.pdf – ergänzendes Vorlesungsskript, insbesondere S. 39–41, 89, 95, 98, 397–402, 476 ff., 638–645 und 652–655 gemäß bisherigem Quellenabgleich und SYSTEM.md.

Die separate Prüfungsbeschreibung hat Vorrang. Punkteverteilung/Bonusanrechnung weichen teilweise vom Vorlesungsskript ab; keine bestimmte Punktzahl garantieren. Projektentscheidungen nicht als Dozentenvorgaben ausgeben.

## 2. Entwicklungsumgebung und Git

- MacBook Air M3, IntelliJ IDEA; Nutzer hat Java-Vorkenntnisse, lernt JavaScript, React, Node.js und Express.
- Node.js v24.23.0, npm 11.21.3, Git 2.50.1 laut bisherigen Terminalausgaben.
- Lokaler Projektstamm: `/Users/nico/IdeaProjects/fitdich`.
- Repository wurde vom persönlichen Konto in die GitHub-Organisation FitDich verschoben. Remote `origin`: `https://github.com/FitDich/fitdich.git`.
- Entwicklungsbranch: **`Test`** (großes T). Kollege reviewt Änderungen und mergt anschließend per Pull Request nach `main`. Nicht direkt auf `main` pushen. Kein Force-Push ohne Abstimmung.
- Browser-Authentifizierung über IntelliJ scheiterte an lokaler Weiterleitung (127.0.0.1). Anmeldung per Token eingerichtet; späterer `git fetch origin` erfolgreich. Speicherung über macOS-Schlüsselbund (`credential.helper osxkeychain`) empfohlen; keine wiederholte Abfrage im letzten vorgelegten Fetch. Keine Tokens in Chat, Code oder Dokumentation aufnehmen.
- Normaler Git-Ablauf: `git status`, bei ausschließlich beabsichtigten Änderungen `git add .`, `git commit -m "..."`, `git push`. Kein routinemäßiges `git diff --cached --stat`: der Pager hat den Nutzer gestört. Falls ein Pager geöffnet ist: `q` zum Beenden.
- Letzte Ausgabe: Branch `Test`, vor neuen Änderungen synchron mit `origin/Test`; `backend/server.js` und `package.json` geändert, `backend/services/` und `tests/` neu. Danach wurde `git add .` eingegeben. Der Commit und Push des Generators sind noch nicht durch eine Ausgabe bestätigt. Vor weiterem Arbeiten `git status` prüfen, nicht blind erneut committen.

## 3. Implementierungsstand

| Phase | Status | Nachweis bzw. verbleibende Prüfung |
|---|---|---|
| 1 – Technisches Grundgerüst | Implementiert | Erster Vite-Build erfolgreich; Express und Vite-Proxy eingerichtet; vollständiger erneuter Starttest noch offen. |
| 2.1 – SQLite | Bestätigt | Datenbankdatei erzeugt, Tabelle lesbar; DB-Datei durch Git ignoriert. |
| 2.2 – Übungsstammdaten | Bestätigt | 34 Gym-Übungen, 18 Äquivalenzgruppen, 7 Muskelgruppen, 18 Standardübungen; zwei aufeinanderfolgende DB-Abfragen mit identischer Anzahl. |
| 2.3–2.4 – Repository und GET-API | Implementiert laut Verlauf | Nutzer bestätigte Fortsetzung; konkretes HTTP-Testergebnis liegt nicht vor. |
| 2.5 – React-Übungsbibliothek | Laut Verlauf umgesetzt | Importfehler wegen fehlender Dateien wurde eingegrenzt; spätere erfolgreiche Browser-/Build-Ausgabe nicht vorgelegt. |
| 3 – Navigation und Landing Page | Laut Verlauf umgesetzt | React Router, Startseite, Navigation und Platzhalter bereitgestellt; explizite Abnahme nicht vorgelegt. |
| 4.1 – Trainingsregeln und Generator | Bestätigt | `npm test`: 24 Tests, 24 bestanden, 0 fehlgeschlagen (03.12.2026). |
| 4.2 – POST-Generierungs-API | Implementiert laut Verlauf | HTTP-Test mit realem SQLite-Katalog noch nicht bestätigt; Commit/Push offen bzw. nicht belegt. |
| 4.3 – Anamnesebogen und Plananzeige | Nächster Schritt | Nur Struktur skizziert, kein vollständiger Frontend-Code für den Planner geliefert oder umgesetzt. |
| 5 – Übungsaustausch und Speicherung | Offen | F07, F09; Alternativen-API, Austauschvalidierung, weitere Tabellen und Persistenz. |
| 6 – AMRAP-Challenges | Offen | F10–F13; konkrete Challenge-Daten noch erforderlich. |
| 7 – Externe API | Offen | F14; Anbieter und Anwendungsfall nicht entschieden. |
| 8 – Abnahme und Dokumentation | Offen | Produktionsstart, frischer Clone, Tests, README, Präsentation. |

Status unterscheidet bereitgestellten/laut Gespräch umgesetzten Code von tatsächlich vorgelegten Testergebnissen. Kein direkter Zugriff auf die aktuelle lokale Arbeitskopie; vor größeren Änderungen Ist-Stand kontrollieren.

### Technischer Stand

- Eine zentrale `package.json` mit `type: module`, React, Vite, Express, concurrently, React Router (in Phase 3 als `react-router` vorgesehen). SQLite über eingebautes `node:sqlite`; keine zusätzliche Datenbankinstallation.
- `npm run dev`: startet Vite auf 5173 und Express auf 127.0.0.1:3000 parallel. Vite-Proxy `/api` an Express. Vite-Root `frontend`, Ausgabe `frontend/dist`. `npm run build` und `npm test` (`node --test`) eingerichtet bzw. bestätigt. `npm start` und Express-Auslieferung des Builds mit SPA-Fallback sind noch offen.
- `.gitignore` schließt u. a. `node_modules`, Build-Ausgabe, IDE-Dateien und `backend/database/data/` aus. SQLite-Schema und Seed-Code werden versioniert, lokale DB nicht.
- `database.js` öffnet/erstellt SQLite, aktiviert Fremdschlüssel, erstellt `exercises` mit CHECK-Constraints und partiellem UNIQUE-Index für höchstens eine Standardübung je GYM-Gruppe. `seedExercises.js` befüllt die DB in einer Transaktion mit stabilen IDs 1–34 (`ON CONFLICT(id) DO NOTHING`). Existenz genau einer Standardübung je Gruppe zusätzlich prüfen; Stammdatenänderungen benötigen gezielte Aktualisierung. Übungsbeschreibungen derzeit `null`; Ergänzung nach TR05 noch offen. Die sechs weiteren Tabellen aus SYSTEM.md sind noch nicht implementiert.
- `exerciseRepository.js`: `findAllGymExercises()` liest nur GYM-Übungen, sortiert nach ID, mappt snake_case auf camelCase und `is_default` auf Boolean. API `GET /api/exercises` liefert Exercise[]. `GET /api/health` liefert `{status: "ok", application: "FitDich"}`.
- `trainingRules.js`: `ALLOWED_TRAINING_DAYS`, `GOAL_PARAMETERS`, `WEEK_TEMPLATES`, `EXERCISE_TEMPLATES`. Fachliche Konfiguration nach TR01–TR04.
- `trainingPlanService.js`: `ValidationError`, `validateInput(input)`, `generateTrainingPlan(input, exercises)`, `calculateMetrics(days)`. Generator unabhängig von HTTP und DB; deterministische Auswahl der Standardübung je Gruppe, feste Reihenfolge, Kennzahlen und Erklärungstexte. Fehlende oder mehrdeutige Standardübung ist ein Konfigurationsfehler.
- `server.js`: `express.json()` und `POST /api/plans/generate`; liest GYM-Katalog und ruft Generator auf. 200 bei Erfolg, 400 bei fachlich ungültiger Eingabe, 500 bei unerwartetem Fehler. Planentwurf wird nicht gespeichert. Einheitliche Behandlung von syntaktisch ungültigem JSON noch offen.
- Frontend: `ExerciseCard.jsx`, `ExercisesPage.jsx` und `ExercisesPage.css`; lokaler Muskelgruppenfilter, Fetch, Loading/Error/Empty. In Phase 3 vorgeschlagen/laut Verlauf integriert: `Navigation.jsx`, `HomePage.jsx`, Platzhalter `PlannerPage.jsx`, `PlansPage.jsx`, `ChallengePage.jsx`, `global.css`, `App.jsx` mit BrowserRouter, Routes und Route.

### Projektstruktur (erwarteter Stand, lokale Dateien nicht vollständig verifiziert)

```text
fitdich/
├── backend/
│   ├── database/
│   │   ├── data/                       # lokal, ignoriert
│   │   │   └── fitdich.sqlite
│   │   ├── database.js
│   │   └── seedExercises.js
│   ├── repositories/
│   │   └── exerciseRepository.js
│   ├── services/
│   │   ├── trainingRules.js
│   │   └── trainingPlanService.js
│   └── server.js
├── frontend/
│   ├── index.html
│   └── src/
│       ├── components/
│       │   ├── ExerciseCard.jsx
│       │   └── Navigation.jsx
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   ├── ExercisesPage.jsx
│       │   ├── ExercisesPage.css
│       │   ├── PlannerPage.jsx          # Platzhalter, als Nächstes ersetzen
│       │   ├── PlansPage.jsx
│       │   └── ChallengePage.jsx
│       ├── styles/
│       │   └── global.css
│       ├── App.jsx
│       └── main.jsx
├── tests/
│   └── trainingPlanService.test.js
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── REQUIREMENTS.md
├── TRAINING_RULES.md
├── SYSTEM.md
└── PROGRESS.md
```

## 4. Bestätigte Testergebnisse und fachliche Sollwerte

`npm test` am 03.12.2026: 24/24 bestanden, 0 Fehler, ca. 43,7 ms. Abgedeckt: 15 gültige Kombinationen, Anfänger-Wochentage und GK-Reihenfolge, sechs ungültige Eingaben, fehlende Standardübung, deterministische Generierung. Künstlicher Katalog; kein vollständiger DB-/HTTP-Integrationstest. Weitere Reihenfolgen, mehrdeutige Standardübungen, Ausschluss von AMRAP, tatsächliche Standard-IDs und Persistenz ergänzend prüfen (SYSTEM.md Abschnitt 7).

DB-Abfrage: 34 Übungen, 18 Gruppen, 7 Muskeln, 18 Defaults; Katalog entspricht TR05. Verteilung: Brust 7, Rücken 9, Beine 8, Schulter 3, Bizeps 2, Trizeps 2, Core 3.

| Level | Tage | Übungseinträge/Woche | Arbeitssätze/Woche |
|---|---:|---:|---:|
| BEGINNER | 2 | 16 | 48 |
| INTERMEDIATE | 3 | 23 | 69 |
| INTERMEDIATE | 4 | 30 | 90 |
| ATHLETE | 5 | 35 | 105 |
| ATHLETE | 6 | 40 | 120 |

Trainingsziele (TR04): HYPERTROPHY 3 × 10–12, 90 s; STRENGTH 3 × 5–8, 180–300 s; ENDURANCE 3 × 18–24, 30 s. Nicht in React duplizieren; vom Backend übernehmen. Keine Dauerberechnung und keine medizinische Anamnese.

## 5. Nächster Schritt – Phase 4.3

1. Generator-Commit/Push und REST-Test überprüfen, sofern noch nicht erfolgt. Bei laufendem `npm run dev` in zweitem Terminal:

   ```bash
   curl -s -w '\nHTTP-Status: %{http_code}\n' \
     -X POST http://localhost:5173/api/plans/generate \
     -H "Content-Type: application/json" \
     -d '{"level":"BEGINNER","daysPerWeek":2,"goal":"HYPERTROPHY"}'
   ```

   Erwartung: HTTP 200, Montag/Freitag GK, je 8 Übungen, 48 Sätze, 480–576 Wiederholungen. Ungültige Kombination BEGINNER/3 ergibt 400 mit JSON-Fehlermeldung. Danach ggf. Generator-Commit erstellen und pushen.
2. Formular und Plananzeige in React implementieren. Bestehende Navigation und Route `/planner` verwenden, nicht das Routing neu erstellen. Vorgeschlagene Dateien:

   ```text
   frontend/src/
   ├── components/
   │   └── TrainingPlanView.jsx       # neu
   ├── pages/
   │   ├── PlannerPage.jsx            # vorhandenen Platzhalter ersetzen
   │   └── PlannerPage.css            # neu
   └── services/
       └── trainingPlanApi.js        # neu
   ```

3. Level, zulässige Trainingstage und Trainingsziel auswählbar machen (F03, TR01). Nach Levelwechsel ungültige Tagesauswahl zurücksetzen oder leeren. Frontend validiert, Backend bleibt autoritativ. UI-Labels deutsch, API-Werte technische Schlüssel. Keine Duplikation von Split-, Übungs- und Zielparametern im Frontend. Lade-, Fehler- und Leerzustände berücksichtigen; veraltete Ergebnisse bei Eingabeänderungen nicht als aktuellen Plan ausgeben.
4. Über relative URL `/api/plans/generate` per POST mit JSON senden. Erfolg und nicht erfolgreiche HTTP-Antworten behandeln. Planentwurf, Tage, Übungen, Satz-/Wiederholungs-/Pausenparameter, Kennzahlen und Erklärungen ohne Seitenreload anzeigen (F04, F08). Geplante Werte als solche kennzeichnen. Eigene schematische SVGs für Wissensvermittlung sind nach TR08 vorgesehen, noch nicht umgesetzt; keine fremden Lehrbuchgrafiken übernehmen.
5. Browserabnahme (gültige/ungültige Eingaben, Levelwechsel, korrekte Werte, Fehlerzustand, responsives Layout), `npm test`, `npm run build`. Commit auf `Test`.

### Tatsächlicher API-Vertrag des bereitgestellten Generators

Anfrage:

```json
{"level":"BEGINNER","daysPerWeek":2,"goal":"HYPERTROPHY"}
```

Antwortfelder bei HTTP 200:

- `level`, `daysPerWeek`, `goal`.
- `days[]`: `weekday` (1 = Montag, 7 = Sonntag), `template` (GK, OK, UK, PUSH, PULL, LEGS), `exercises[]`.
- Jeder Übungseintrag: `exerciseId`, `name`, `muscleGroup`, `equivalenceGroup`, `position` (ab 1), `sets`, `repsMin`, `repsMax`, `restMinSeconds`, `restMaxSeconds`.
- `metrics`: `exerciseCount`, `totalSets`, `repsMin`, `repsMax` (über die Woche summiert).
- `explanations`: Array von Strings.
- Fehlerantwort des Handlers: `{ "message": "..." }`.

Das konkrete Antwortformat stammt aus dem bisher bereitgestellten Code; HTTP-Bestätigung steht noch aus. Keine Plan-ID oder Persistenz in Phase 4.3 voraussetzen.

## 6. Weitere offene Aufgaben und Entscheidungen

- Phase 5: Alternativen derselben Äquivalenzgruppe unter Ausschluss der aktuellen Übung; bei keiner Alternative Hinweis. Tag, Position und Trainingsparameter unverändert. Persistenz von mehreren Plänen, inklusive Ersetzungen und Erklärungssnapshot, über Backend und Transaktion. API und DB-Schema gemäß SYSTEM.md Abschnitte 3–5. Backend generiert beim Speichern kanonischen Plan erneut und validiert Ersetzungen; keine ungeprüften Trainingsparameter vom Client übernehmen.
- Phase 6: Nutzer liefert vier AMRAP-Challenges (Name, Dauer, 3–5 verschiedene Bodyweight-Übungen in Reihenfolge, Wiederholungen). Score = vollständige Runden als nichtnegative Ganzzahl, kein extra_reps. Pool zyklisch wöchentlich; Referenzmontag 30.11.2026 als Vorschlag, Zeitzone Europe/Berlin. Private Textfreigabe und lokale Historie, keine Rangliste. Wochenwechsel und Sommerzeit testen. Optionaler Timer nicht vereinbart.
- Phase 7: Fachlich sinnvolle externe API auswählen. Ausfall darf Kernfunktionen nicht blockieren. Keine unnötige KI-Schnittstelle oder Secrets im Repository. Keine Punktegarantie.
- Phase 8: Fehlende DB- und API-Integrationstests, Fehlerzustände, Abnahme aller F-/N-Anforderungen, Produktionsstart (`npm start`, statische Auslieferung, SPA-Fallback ohne API-Routen), README, frischer Clone mit `npm install`, `npm run dev`, `npm run build`. Prüferzugriff auf privates Organisationsrepository klären; Node-Version dokumentieren. Präsentation und individuelles Verständnis anhand Prüfungsfolien vorbereiten.
- Temporäres Railway-SPA-Deployment wurde im Setup ausprobiert (`RAILPACK_SPA_OUTPUT_DIR=frontend/dist`); kein bestätigtes produktionsfähiges Fullstack-Deployment, kein neues Pflichtziel.
- Bewusste Abgrenzung beibehalten: lokale Nutzung, keine Nutzerverwaltung, keine Online-Rangliste, kein Homegym, keine freie Bearbeitung der Trainingsparameter, keine verpflichtende Trainingsdauer.

## 7. Arbeitsweise für neue Chats (Nutzervorgaben)

- Deutsch, sachlich, direkt und übersichtlich. Keine unnötigen grafischen Elemente, interaktiven Checklisten, Fortschrittsanzeigen oder dekorativen Komponenten. Normaler Text, Markdown, Codeblöcke und Tabellen nur bei tatsächlichem Nutzen.
- **Alle Projekt- und Ordnerstrukturen ausschließlich als eindeutig eingerückte Verzeichnisbäume in Text-Codeblöcken** (`├──`, `└──`, `│`, `/` für Ordner). Neue und zu ändernde Dateien markieren. Pfad jeder Datei vor dem Code nennen.
- Ursprüngliches Lernziel: Nutzer implementiert selbst, versteht Code und kann ihn in der Prüfung begründen. Wegen knapper Frist wurde für die aktuelle Arbeit ausdrücklich direkte Codevorgabe gewünscht. Im neuen Chat diese Arbeitsweise fortsetzen, sofern der Nutzer nichts anderes verlangt: vollständige Dateiinhalte, klare Angabe, ob Datei neu/zu ersetzen/nur zu ergänzen ist, knappe Erklärungen zentraler Konzepte (ggf. Java-Vergleich), konkrete Tests und einfache Git-Befehle. Keine unnötige Wiederholung bereits abgeschlossener Schritte.
- Priorität: Prüfungsanforderungen, abgestimmte Projektskizze und Anforderungen, Vorlesungsskript, ergänzendes Fachwissen. Quellen, Kapitel und echte Seitenzahlen angeben, keine erfinden. Bindende Anforderungen von Empfehlungen und Umsetzungsvorschlägen trennen. Widersprüche, Annahmen, offene Tests und fehlende Informationen kennzeichnen.
- KISS: keine zusätzlichen Pakete oder Architekturschichten ohne Bedarf; Konsistenz zwischen Anforderungen, Code, Tests und Dokumentation. Lauffähige Kernfunktionen und Start/Build haben angesichts der Frist Vorrang.
- Erst nach bestätigten Tests einen Schritt als abgenommen markieren. Kurze Rückmeldung des Nutzers nicht als vollständigen Testnachweis ausgeben. Nicht behaupten, lokale Dateien selbst geprüft oder ausgeführt zu haben, wenn nur Terminalausgaben oder vorgeschlagener Code vorliegen.
- PROGRESS.md vor Chatwechsel aktualisieren, lokal versionieren und aktuelle Fassung in Projektquellen bereitstellen. Alte Fassung ersetzen, um widersprüchliche Übergaben zu vermeiden. Neuer Chat pro größerem Entwicklungsabschnitt.
