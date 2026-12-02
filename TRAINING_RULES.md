# FitDich – Trainingsregelwerk

Version 1.0 – Stand 02.12.2026

Dieses Regelwerk beschreibt das bewusst vereinfachte fachliche Modell der Prüfungsanwendung. Es ist keine individuell optimierte Trainingsempfehlung. Es ersetzt die früheren widersprüchlichen Wiederholungs- und Volumengrenzen aus der Entwurfsdatei. Die Regeln werden getrennt von UI, HTTP und SQL gehalten.

## TR01 – Eingaben und Validierung

Ausschließlich Gym-Training. Der Nutzer wählt zuerst das Level, dann eine dafür zulässige Anzahl wöchentlicher Trainingstage und das Trainingsziel.

| Level (technischer Schlüssel als Vorschlag) | Zulässige Tage |
|---|---|
| Anfänger (`BEGINNER`) | 2 |
| Fortgeschritten (`INTERMEDIATE`) | 3, 4 |
| Athlet (`ATHLETE`) | 5, 6 |

Ziele: Hypertrophie (`HYPERTROPHY`), Maximalkraft (`STRENGTH`), Kraftausdauer (`ENDURANCE`). 15 gültige Kombinationen. Ungültige, fehlende oder nicht ganzzahlige Tagesangaben sowie unbekannte Level/Ziele werden abgewiesen. Die Auswahl der Trainingstage wird nach einem Levelwechsel auf eine gültige Auswahl zurückgesetzt oder geleert.

Die Levelgrenzen sind FitDich-Planungsregeln, keine universelle Definition des Trainingsniveaus. Keine automatische Neueinstufung nach einer festen Anzahl von Monaten. Die Einstiegsphase soll unter anderem Zeit für Bewegungslernen und Belastungsgewöhnung lassen.

## TR02 – Wochenschablonen

| Tage | Mo | Di | Mi | Do | Fr | Sa | So |
|---|---|---|---|---|---|---|---|
| 2 | GK | – | – | – | GK | – | – |
| 3 | OK | UK | – | – | GK | – | – |
| 4 | OK | – | UK | – | OK | – | UK |
| 5 | Push | Pull | Legs | – | OK | UK | – |
| 6 | Push | Pull | Legs | Push | Pull | Legs | – |

GK = Ganzkörper; OK = Oberkörper; UK = Unterkörper. Wochentage sind Empfehlungen im wiederkehrenden Wochenplan, keine Kalendertermine. Die Schablonen verteilen die großen Muskelgruppen auf zwei wöchentliche Belastungen mit maximal vier Tagen Abstand im Wochenzyklus (bei gleicher Uhrzeit). Core und indirekte Armbelastung sind ausdrücklich ausgenommen; es gibt keine individuelle Regenerationsberechnung.

## TR03 – Geordnete Übungsschablonen

Die Reihenfolge ist verbindlich. Pro Kategorie wird genau eine Übung eingesetzt. Keine zusätzlichen Übungen im Ganzkörperplan, insbesondere keine isolierten Armübungen. Die Core-Einträge bleiben gemäß ursprünglicher Vorlage erhalten.

- GK: Beine_1, Beine_2, Rücken_1, Brust_1, Rücken_2, Schulter_1, Core_1, Core_2
- OK: Rücken_1, Brust_1, Rücken_2, Schulter_1, Bizeps_1, Trizeps_1, Core_1, Core_2
- UK: Beine_1, Beine_2, Beine_3, Beine_4, Beine_5, Core_1, Core_2
- Push: Brust_1, Brust_2, Brust_3, Schulter_1, Schulter_2, Trizeps_1, Core_1
- Pull: Rücken_1, Rücken_2, Rücken_3, Rücken_4, Bizeps_1, Core_2
- Legs: Beine_1, Beine_2, Beine_3, Beine_4, Beine_5, Core_1, Core_2

## TR04 – Trainingsparameter

| Ziel | Arbeitssätze je Übung | Wiederholungen min–max | Satzpause min–max (Sekunden) |
|---|---:|---|---|
| Hypertrophie | 3 | 10–12 | 90–90 |
| Maximalkraft | 3 | 5–8 | 180–300 |
| Kraftausdauer | 3 | 18–24 | 30–30 |

Die Parameter sind vereinfachte Vorgaben, auch für kleinere Übungen. Keine 1RM-Berechnung, Trainingsgewichtsvorgabe, Periodisierung oder gesonderte Übungstypen. Aufwärmsätze sind nicht enthalten. Eine Dauerberechnung ist vorerst zurückgestellt.

## TR05 – Übungskatalog

Nominale Äquivalenzgruppen; genau eine explizit gekennzeichnete Standardübung je Gruppe. Die Reihenfolge der SQL-Datensätze darf nicht zur Standardauswahl dienen. Der Katalog umfasst 34 Übungen in 18 Gruppen. Jede Gruppe gehört genau einer Muskelgruppe an. Die Kategorien sind die anwendungsinterne Austauschdefinition und keine Aussage physiologisch vollständiger Gleichwertigkeit.

| Kategorie | Standardübung | Alternativen |
|---|---|---|
| Brust_1 | Bankdrücken | Brustpresse; Kurzhantel-Bankdrücken |
| Brust_2 | Schrägbankdrücken | Kurzhantel-Schrägbankdrücken |
| Brust_3 | Butterfly | Kabelzug (Brust-Flys) |
| Rücken_1 | Latzug | Langhantelrudern Untergriff; Klimmzüge |
| Rücken_2 | Rudermaschine enger Griff | Langhantelrudern Obergriff |
| Rücken_3 | Einarmiges Kurzhantelrudern | Einarmiges Kabelrudern |
| Rücken_4 | Reverse Butterfly | Facepulls |
| Beine_1 | Kniebeuge | Beinpresse |
| Beine_2 | Kreuzheben | Hip Thrusts; Rumänisches Kreuzheben |
| Beine_3 | Beinstrecker | – |
| Beine_4 | Beinbeuger | – |
| Beine_5 | Wadenheben | – |
| Schulter_1 | Militärdrücken | Schulterdrücken |
| Schulter_2 | Seitheben | – |
| Bizeps_1 | Kurzhantel-Bizepscurls | Kabel-Bizepscurls |
| Trizeps_1 | Trizepsdrücken mit Stange | Trizepsdrücken mit Seil |
| Core_1 | Beineheben | Sit-ups |
| Core_2 | Hyperextensions | – |

Muskelgruppen: Brust, Rücken, Beine, Schulter, Bizeps, Trizeps, Core. Keine separate Klassifikation `exerciseType`. Hip Thrusts bleiben als bisherige Alternative im vereinfachten Katalog, obwohl sich ihr Belastungsschwerpunkt vom Kreuzheben unterscheidet. Die Präzisierung der Namen dient der Lesbarkeit. Konkrete Übungsbeschreibungen werden bei der Erstellung der Seed-Daten ergänzt.

## TR06 – Generator und Austausch

1. Eingaben validieren.
2. Wochenstruktur anhand der Trainingstage bestimmen.
3. Je Trainingstag die geordnete Schablone laden.
4. Je Kategorie die Standardübung aus dem Katalog auswählen. Fehlende oder mehrdeutige Standardübungen sind ein Konfigurationsfehler, kein Anlass zu einer beliebigen Auswahl.
5. Zielabhängige Trainingsparameter auf jede Übung anwenden.
6. Kennzahlen berechnen und passende Erklärungstexte zusammenstellen.
7. Plan als Ergebnis zurückgeben. Identische Eingaben und identische Regel-/Katalogstände erzeugen dieselben fachlichen Planinhalte.

Der Austausch einer Übung ist nur gegen eine andere Übung derselben Äquivalenzgruppe zulässig. Keine Alternative: Hinweis bzw. deaktivierte Austauschfunktion. Sätze, Wiederholungen, Pausen, Tag und Position bleiben gleich. Die Ausgangsübung wird nicht als Alternative angeboten. Bei Speicherung prüft das Backend auch die zulässigen Austauschgruppen.

## TR07 – Volumen und Kennzahlen

Das Level bestimmt zulässige Trainingstage und damit indirekt Split, Übungsauswahl und Gesamtumfang. Es gibt keine zusätzlichen Level-Multiplikatoren und keine harten Einheits- oder Wochenvolumengrenzen.

- Arbeitssätze pro Woche = Summe der Arbeitssätze aller Planeinträge.
- Wiederholungsbereich pro Woche = Summe aus Sätze × jeweilige minimale bzw. maximale Wiederholungszahl.
- Optional je Muskelgruppe dieselbe Rechnung nur für die primäre nominale Zuordnung; indirekte Belastungen werden erläutert, nicht mitgerechnet.
- Die Kennzahlen beschreiben den Plan, nicht tatsächlich absolvierte Wiederholungen oder die mechanische Gesamtbelastung.

| Tage | Übungseinträge/Woche | Sätze/Woche |
|---:|---:|---:|
| 2 | 16 | 48 |
| 3 | 23 | 69 |
| 4 | 30 | 90 |
| 5 | 35 | 105 |
| 6 | 40 | 120 |

## TR08 – Wissensvermittlung

Textbausteine werden anhand der tatsächlich angewandten Regeln kombiniert: Level/Tagesauswahl, Split und Erholungsverteilung, Ziel und Trainingsparameter, Umfang, Austauschprinzip, Progression. Core und indirekte Armbelastung im GK erläutern, wenn relevant. Nicht versprechen, einen physiologisch optimalen Plan oder exakten Zeitpunkt der Superkompensation zu berechnen. Eigene schematische SVG-Grafiken sind vorgesehen; keine Übernahme der Lehrbuchabbildungen ohne geklärte Nutzungsrechte.

Fachliche Grundlage: Online Trainer Lizenz, Fitnesstrainer(in)-B-Lizenz, Version 2.5, bereitgestellte Auszüge: Kap. 7.2, S. 149–151 (Superkompensation, Abb. 7.1–7.3); Tab. 7.1 (Regenerationsrichtwerte, Seitenzahl im Ausschnitt nicht sichtbar); Kap. 7.3 (Trainingsprinzipien, Seitenzahl im Ausschnitt nicht sichtbar); S. 164–166 (Trainingsniveau); Kap. 9.2, S. 217–221 (Volumen, Intensität und Frequenz); Kap. 9.3, S. 221 (Progression). Die konkrete Parametermatrix und Level-/Tageszuordnung sind Projektentscheidungen, keine wörtlichen Lehrbuchvorgaben. Der ursprüngliche Anfänger-Richtwert 50–60 war ein Übertragungsfehler (Lehrbuch S. 217: 40–50 für große Muskelgruppen); Richtwerte sind nicht mehr harte Generatorvorgaben.

## TR09 – Referenzfälle für Tests

- Anfänger, 2 Tage, Hypertrophie: Montag/Freitag GK mit je 8 Übungen in der festgelegten Reihenfolge; 24 Sätze je Einheit, 48 je Woche, 480–576 geplante Wiederholungen/Woche. Beineheben ist Standard in Core_1.
- Fortgeschritten, 3 Tage, Maximalkraft: Mo OK (8 Übungen), Di UK (7), Fr GK (8); 69 Sätze/Woche, 345–552 geplante Wiederholungen, 180–300 s Satzpause.
- Athlet, 6 Tage, Kraftausdauer: 2 × (Push mit 7, Pull mit 6, Legs mit 7 Übungen); 120 Sätze/Woche, 2160–2880 geplante Wiederholungen, 30 s Satzpause.
- Anfänger mit 3 Tagen: ungültig. Bankdrücken → Brustpresse: gültig bei unveränderten Parametern; Bankdrücken → Schrägbankdrücken: ungültig. Hyperextensions: keine Alternative.

Alle 15 gültigen Eingabekombinationen sowie ungültige Kombinationen testen. Die Referenzwerte sind Sollwerte für spätere Tests, keine bereits ausgeführten Implementierungstests.

## TR10 – Änderbarkeit und offene Umsetzungspunkte

Regeln als zentrale JavaScript-Konfiguration, Übungsstammdaten als SQLite-Seed; keine Duplikation der Zielparameter in React. Konkrete Modul- und Feldnamen werden in SYSTEM.md festgelegt. Bereits gespeicherte Pläne sollen ihre ursprünglichen Parameter behalten (vorgeschlagenes Persistenzverhalten). Externe API, AMRAP-Regeln und Dauerberechnung sind nicht Gegenstand dieses Trainingsregelwerks.
