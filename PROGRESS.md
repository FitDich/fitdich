# FitDich – Projektstand und Übergabe

Stand: 02.12.2026, Ende der Konzeptionsphase. Abgabe laut Prüfungsfolien 06.12.2026, Präsentation 16.12.2026. Abweichungen vom offiziellen Zeitplan sind nicht bekannt.

## Erledigt bzw. abgestimmt

- Prüfungsanforderungen und Vorlesungsinhalte grob analysiert. Separate Prüfungsfolien sind maßgeblich; Punkteverteilung/Bonusanrechnung widersprüchlich zum Skript.
- Produktumfang, Gym-Trainingsregelwerk v1.0, Stack und Grobarchitektur abgestimmt. Datenmodell und API in SYSTEM.md v0.1 als konkreter Entwurf dokumentiert.
- GitHub-Repository `Kelleff/fitdich` angelegt und lokal geklont; IntelliJ IDEA auf MacBook Air M3. Node v24.23.0, npm 11.21.3, Git 2.50.1 laut letzter Terminalausgabe vorhanden. Git-Push über IntelliJ eingerichtet; letzter bestätigter Commit 9cd6391 (`gitignore angepasst`). Neuere Dokumentationscommits und Einladung des Kollegen nicht überprüft.
- Keine Implementierung der FitDich-Anwendung nachgewiesen. Keine ausgeführten App- oder Build-Tests. Chat-Prototypen sind keine Projektimplementierung.

## Maßgebliche Unterlagen

1. Export Portfolio Prüfung.pdf – insbesondere S. 4, 6, 7, 10, 12, 13, 14.
2. REQUIREMENTS.md – Version 0.3 (Datei REQUIREMENTS_v0.3.md beim Einfügen ins Repo umbenennen).
3. TRAINING_RULES.md – Version 1.0; konsolidierte Trainingsregeln, 15 gültige Eingabekombinationen, Referenzfälle, Lehrbuchquellen.
4. SYSTEM.md – Version 0.1; Stack, 7 Tabellen, API-Verträge, Startkonzept, Tests und offene Entwurfsentscheidungen.
5. Webengineering.pdf – Vorlesungsskript, ergänzende Grundlage; Skizze.txt ist die ursprüngliche Idee, durch spätere Entscheidungen teilweise überholt.

## Offene Punkte

- Nutzer liefert 4 AMRAP-Challenges (Name, Dauer, 3–5 verschiedene Bodyweight-Übungen in Reihenfolge, Wiederholungen). Score = vollständige Runden; kein extra_reps. Pool zyklisch wöchentlich. Referenzmontag 30.11.2026 als Vorschlag, Zeitzone Europe/Berlin. GYM/AMRAP in gemeinsamer Übungstabelle; muscle_group für GYM behalten. Historie und mehrere gespeicherte Pläne als schlanke Architekturvorschläge.
- Externe API sinnvoll auswählen; noch nicht entschieden. Bonusziel, Ausfall darf Kernfunktionen nicht blockieren. Keine unnötige KI-Schnittstelle.
- Trainingsdauer optional zurückgestellt. Keine Nutzerverwaltung, keine Online-Rangliste, kein Homegym. Optionaler AMRAP-Timer nicht vereinbart.
- Prüfungszugriff auf privates Repository, Node-Version, Start und Build auf fremdem Rechner sicherstellen.
- Dokumentation ins Repo übernehmen und aktuelle Dateien zusätzlich im ChatGPT-Projekt bereitstellen, damit neue Chats sie verwenden können. Bei Abweichungen Dokumentation aktualisieren.

## Nächster Schritt: Projektinitialisierung

1. Ist-Stand im IntelliJ-Terminal mit `git status`, `ls -la`, `node --version`, `npm --version` prüfen. Nicht blind ein bestehendes Repository überschreiben.
2. Zentrale package.json und React/Vite-Grundgerüst einrichten. Start und Build sofort prüfen. Keine unnötigen Pakete/Ordner hinzufügen.
3. Einfachen Express-Endpunkt und gemeinsame Startskripte/Vite-Proxy ergänzen; Request/Response erklären und testen.
4. SQLite initialisieren, kleines vertikales Feature (Übungsbibliothek: Seed -> Repository -> API -> React -> Filter) umsetzen; dann Trainingsformular/Generator/Erklärungen/Übungsaustausch/Planspeicherung, AMRAP, externe API. Regelmäßig testen und committen. Reihenfolge bei Bedarf anpassen.
5. Abnahme auf frischem Clone; Präsentation und Fragen anhand der Prüfungsfolien und markierten Vorlesungsfolien vorbereiten.

## Arbeitsweise für den neuen Chat

Der Nutzer hat bisher vor allem Java programmiert, noch wenig JavaScript-/React-/Node-/Express-Erfahrung. Er möchte Code selbst implementieren und erklären können. Pro Schritt: Ziel und Abnahmekriterien, Vorlesungsbezug mit echten Seitenangaben, Theorie mit Java-Vergleich, kleiner technischer Entwurf, eigene Implementierung durch Nutzer, Hinweise statt Komplettlösung, Code Review, Tests, Prüfungsfragen, Commit. Bei konkreter Bitte sind kleine Codebeispiele erlaubt. Keine erfundenen Quellen und keine stillschweigenden Scope-Erweiterungen. Kritisch hinterfragen, verbindliche Prüfungsanforderungen von eigenen Empfehlungen unterscheiden. Die Frist ist kurz; lauffähige Kernfunktion und Start/Build haben Vorrang. Dieser Projektstand ist zu Beginn jedes neuen Entwicklungsabschnitts zu aktualisieren.
