# FitDich – Anforderungsspezifikation

Version: 0.3 (konsolidierter Stand; offene Punkte siehe Abschnitt 7)
Stand: 02.12.2026

## 1. Produktziel

FitDich ist eine webbasierte Anwendung zur regelbasierten Trainingsplanung im Fitnessstudio. Nutzer erstellen einen individuellen Trainingsplan, passen Übungen an und erhalten Erklärungen zu den zugrunde liegenden Regeln. Eine wöchentlich wechselnde AMRAP-Challenge ermöglicht den privaten Vergleich von Leistungen ohne Benutzerkonten.

Ziel ist eine funktionsfähige, verständliche Prüfungsanwendung, kein marktreifes Fitnessprodukt.

## 2. Funktionale Anforderungen

Die folgenden Anforderungen sind interne Projektziele. Konkrete fachliche Regeln und als offen gekennzeichnete Details werden separat abgestimmt.

| ID | Anforderung | Abnahmekriterium |
|---|---|---|
| F01 | Landing Page | Zweck, Funktionsumfang und Einstieg in die Trainingsplanung werden erklärt. |
| F02 | Navigation | Startseite, Trainingsplanung, Übungsbibliothek und Challenge sind innerhalb der SPA erreichbar. |
| F03 | Anamnesebogen | Nutzer wählen Level, dafür zulässige Trainingstage und Trainingsziel. Anfänger: 2; Fortgeschrittene: 3–4; Athleten: 5–6. Ungültige oder fehlende Angaben werden im Frontend und Backend abgewiesen. |
| F04 | Plangenerierung | Aus gültigen Eingaben wird nach dem fachlichen Regelwerk ein Trainingsplan erzeugt und ohne Neuladen angezeigt. |
| F05 | Trainingsdauer | Zurückgestellt (optional): geschätzte Dauer als Ausgabewert; keine zusätzliche Nutzereingabe. Darstellung und Berechnung noch offen. |
| F06 | Übungsbibliothek | Ein begrenzter, kuratierter Übungsbestand für das Fitnessstudio kann angezeigt und nach Muskelgruppe gefiltert werden. |
| F07 | Übungsaustausch | Eine Planübung kann durch eine andere Übung derselben nominalen Äquivalenzgruppe ersetzt werden. Die Auswahl schließt die Ausgangsübung aus; ohne Alternative erscheint ein Hinweis. |
| F08 | Wissensvermittlung | Der generierte Plan erklärt die tatsächlich angewandten Regeln zu Split, Volumen, Trainingsparametern und Übungsauswahl bzw. Austausch. |
| F09 | Pläne speichern und laden | Mehrere Pläne können lokal über das Backend gespeichert und später wieder geladen werden (Architekturvorschlag). Austauschänderungen bleiben bei expliziter Speicherung erhalten; bereits gespeicherte Parameter werden nicht automatisch durch neue Regeln ersetzt. |
| F10 | Wöchentliche AMRAP-Challenge | Ein fester Pool von voraussichtlich vier Challenges rotiert automatisch nach Kalenderwochen. Jede Challenge besteht aus 3–5 unterschiedlichen Bodyweight-Übungen mit festgelegten Wiederholungen, Reihenfolge und Zeitspanne. In derselben Woche wird bei identischem Pool dieselbe Challenge angezeigt; nach dem letzten Eintrag beginnt die Rotation erneut. |
| F11 | AMRAP-Score | Nutzer geben ausschließlich vollständige Runden als nichtnegative Ganzzahl ein. Die Rundenzahl ist der Score; angebrochene Runden werden nicht berücksichtigt. Ungültige Werte werden abgewiesen. |
| F12 | Ergebnis teilen | Challenge-Kennung, Bedingungen, Wochenkennung und Rundenzahl können als Text kopiert werden, damit Nutzer vergleichbare Ergebnisse privat teilen können. |
| F13 | AMRAP-Ergebnisse speichern | Ergebnisse können einer konkreten Challenge und Kalenderwoche zugeordnet gespeichert werden. Eine lokale Ergebnishistorie je Challenge ist vorgesehen (Architekturvorschlag); mehrere Versuche zulassen, keine öffentliche Rangliste. |
| F14 | Externe API | Eine fachlich sinnvolle externe Schnittstelle ergänzt die Anwendung. Anbieter und Anwendungsfall sind offen. Ein Ausfall darf die Plangenerierung nicht verhindern. |

## 3. Geschäftsregeln

- G01: Die Anzahl der Trainingstage bestimmt den Trainingssplit.
- G02: Das Fitnesslevel bestimmt die zulässigen Trainingstage und damit indirekt den Gesamtumfang und die Übungsauswahl. Volumen wird berechnet; keine harte Zielvorgabe pro Muskelgruppe.
- G03: Das Trainingsziel bestimmt Sätze, Wiederholungsbereich und Satzpausen gemäß TRAINING_RULES.md (zunächst drei Arbeitssätze je Übung für alle Ziele).
- G04: Trainingsdauer ist optional und zurückgestellt. Schablonen bestimmen Anzahl und Reihenfolge der Kategorien; je Kategorie eine fest definierte Standardübung.
- G05: Übungen werden über nominale Äquivalenzgruppen klassifiziert. Gruppenkennungen müssen eindeutig sein; die konkrete Klassifikation folgt dem fachlichen Regelwerk.
- G06: Der Trainingsplaner berücksichtigt ausschließlich Gym-Training. AMRAP verwendet gesonderte Bodyweight-Übungen. Die gemeinsame Übungstabelle unterscheidet GYM und AMRAP; Muskelgruppe ist als eigenes Attribut für den GYM-Filter vorgesehen. AMRAP benötigt keine Äquivalenzgruppe.
- G07: Challenge-Scores sind nur bei vergleichbaren Workout-Bedingungen sinnvoll vergleichbar. Die Anwendung verifiziert keine tatsächlich erbrachten Leistungen.
- G08: Wochenregel: Montag 00:00 Uhr, Zeitzone Europe/Berlin. Eine feste Referenzwoche (Vorschlag: 30.11.2026) und stabile Pool-Reihenfolge bestimmen die Rotation. Konkreter Pool folgt.

Die konkreten Regeln zu Split, Volumen, Trainingsparametern, Übungsauswahl, Kategorien und Begründungen sind in TRAINING_RULES.md definiert. Diese Datei ist die maßgebliche fachliche Referenz für den Generator.

## 4. Nichtfunktionale Anforderungen und Prüfungsbezug

| ID | Anforderung | Abnahmekriterium |
|---|---|---|
| N01 | Startfähigkeit | Ein frischer Clone kann mit `npm install` und `npm run dev` aus dem Projektstamm gestartet werden. Notwendige Voraussetzungen sind dokumentiert. |
| N02 | Build-Fähigkeit | `npm run build` endet ohne Fehler und erzeugt den produktionsfähigen Frontend-Build; der Start der Backend-Anwendung ist dokumentiert. |
| N03 | SPA | Navigation und dynamische Kernfunktionen benötigen kein vollständiges Neuladen des Dokuments. |
| N04 | Komponenten und Struktur | Komponenten und Module besitzen klare Verantwortlichkeiten; fachliche Logik ist von Darstellung und Datenzugriff getrennt. |
| N05 | Responsiveness | Wesentliche Funktionen sind auf Desktop und Mobilgeräten bedienbar. |
| N06 | State Management | Eingaben, Plan und Ergebniszustände werden nachvollziehbar und konsistent verwaltet. |
| N07 | Validierung | Eingaben werden im Frontend geprüft; das Backend prüft relevante Anfragen unabhängig davon und liefert verständliche Fehler. |
| N08 | Persistenz | Die Anwendung liest und schreibt über das Backend in eine Datenbank; gespeicherte Daten bleiben nach Neustart erhalten. |
| N09 | Fehlerbehandlung | Lade-, Leer- und Fehlerzustände werden behandelt; externe API-Ausfälle legen die Kernfunktion nicht lahm. |
| N10 | Nachvollziehbarkeit | Jedes Gruppenmitglied kann die grundlegende Funktionsweise und die eigene Implementierung erklären. |
| N11 | Versionierung und Dokumentation | Quellcode, Lockfile und Startanleitung sind versioniert; Secrets, generierte Dateien und IDE-spezifische Daten werden nicht eingecheckt. |

## 5. Technische Rahmenbedingungen

- Abgestimmt: React als Frontend, Node.js als Backend-Laufzeit, Git/GitHub, IntelliJ IDEA als lokale IDE.
- Vorlesungsvorgabe zur Entwicklungsumgebung: Node.js >= 24; für dieses Projekt wird Node.js 24 als gemeinsame Version vorgeschlagen.
- Abgestimmter Stack: JavaScript, Vite, Express, SQLite, React Router, React Hooks, klassisches CSS und Fetch API; Kommunikation über HTTP/JSON. Eine zentrale package.json, getrennte Frontend-/Backend-Ordner, gemeinsam startbare Entwicklungsserver. Node Test Runner für Logiktests.
- Prüfungsstart soll keine manuell einzurichtende Datenbank, keinen Cronjob und keinen externen API-Schlüssel für die Kernfunktion voraussetzen. Datenbankinitialisierung soll automatisiert erfolgen.
- Keine persönlichen Konten oder öffentliche Bereitstellung gemeinsam bearbeitbarer Pläne und Ergebnisse vorgesehen. Die genaue lokale Speicherstrategie wird im Architekturentwurf festgelegt.

## 6. Bewusste Abgrenzung

Keine Homegym-Planung, keine Benutzerauthentifizierung, keine Freundesverwaltung, keine Online-Rangliste, kein XP-System, keine Abzeichen, keine medizinische Anamnese, keine individuelle gesundheitliche Beratung, keine KI-generierte Kernlogik. Freies Bearbeiten von Satzanzahlen und Wiederholungen ist nicht vereinbart; zunächst ist der Übungsaustausch die vorgesehene Planbearbeitung.

## 7. Offene Entscheidungen vor der Implementierung

1. Trainingsregelwerk konsolidiert (TRAINING_RULES.md); Referenzfälle und konkrete Übungsbeschreibungen bei Umsetzung prüfen bzw. ergänzen.
2. Optionale Trainingsdauer zurückgestellt.
3. Konkrete AMRAP-Übungen, Namen, Dauer, Wiederholungen und Pool-Reihenfolge folgen vom Nutzer. Referenzwoche ist ein Architekturvorschlag.
4. Speicherumfang: mehrere Pläne und lokale AMRAP-Historie als Architekturvorschlag in SYSTEM.md.
5. Sinnvoller Anwendungsfall und Anbieter der externen API.
6. Detailliertes Datenmodell und API-Entwurf in SYSTEM.md v0.1; bei Implementierung prüfen.
7. Klärung, wie der Prüfungsrechner auf das Repository zugreifen kann.

## 8. Quellen und Prüfungsabgleich

- Export Portfolio Prüfung.pdf, S. 3–6: SPA, erlaubte Technologien, Mindestanforderungen, Start und Build, Landing Page, dynamische Funktion, Komponenten.
- Export Portfolio Prüfung.pdf, S. 7 und 10: Live-Demo, Code Walkthrough, State, Events, Backend/Datenbank und individuelles Verständnis.
- Export Portfolio Prüfung.pdf, S. 12–13: Ausschluss- und Bewertungskriterien; Routing sowie Bonus für Datenbank, externe API und Validierung.
- Webengineering.pdf, S. 39–41: Entwicklungswerkzeuge; S. 89, 95 und 98: Dokumentation, Technologieauswahl, KISS und Versionierung.
- Skizze.txt: ursprüngliche Produktidee; im Projektgespräch gemeinsam eingegrenzt und aktualisiert.
- FitDich_Trainingsregelwerk_Antworten.txt und anschließende Abstimmung vom 02.12.2026: Grundlage von TRAINING_RULES.md.

Hinweis: Die Bewertungsmatrix im Vorlesungsskript (S. 36) weicht von der separaten Prüfungsbeschreibung (S. 13) ab. Die Bonusanrechnung ist nicht eindeutig. Wir priorisieren die separate Prüfungsbeschreibung und betrachten die drei Bonuskriterien als interne Projektziele, ohne eine bestimmte Punktzahl zu garantieren.
