// FitDich – zentrale Typdefinitionen (JSDoc)
//
// Diese Datei enthält nur Kommentare und erzeugt keinen Code.
// IntelliJ liest die Typen und zeigt sie beim Hovern und in der Autovervollständigung an.
//
// Ablegen im Projektstamm (neben package.json). Verwenden in einer anderen Datei:
//
//   /** @typedef {import("../types.js").Plan} Plan */            ← Pfad relativ zur Datei
//   /** @type {Plan} */
//   const plan = ...;
//
// Für useState-Startwerte (Cast, Klammern um den Wert sind Pflicht):
//
//   const [plan, setPlan] = useState(/** @type {Plan | null} */ (null));
//
// [feld] in eckigen Klammern = optional.  ?string = string oder null.


// ═════════════════════════════════════════════════════════════════════
// 1. GRUNDWERTE
// ═════════════════════════════════════════════════════════════════════

/** @typedef {"BEGINNER" | "INTERMEDIATE" | "ATHLETE"} Level */
/** @typedef {"HYPERTROPHY" | "STRENGTH" | "ENDURANCE"} Goal */
/** @typedef {"GK" | "OK" | "UK" | "PUSH" | "PULL" | "LEGS"} Template  GK = Ganzkörper, OK = Oberkörper, UK = Unterkörper */
/** @typedef {"GYM" | "AMRAP"} ExerciseCategory */
/** @typedef {1 | 2 | 3 | 4 | 5 | 6 | 7} Weekday  1 = Montag … 7 = Sonntag */


// ═════════════════════════════════════════════════════════════════════
// 2. ÜBUNGEN
// ═════════════════════════════════════════════════════════════════════

/**
 * Übung aus dem Katalog.
 * Quelle: exerciseRepository.findAllGymExercises() → GET /api/exercises
 * Auch: Elemente von GET /api/exercises/:id/alternatives, Variable `next` beim Tausch.
 *
 * @typedef {Object} Exercise
 * @property {number}           id               DIE Übungs-ID, z. B. 19
 * @property {string}           name             z. B. "Kreuzheben"
 * @property {ExerciseCategory} category         im Planer immer "GYM"
 * @property {string}           muscleGroup      z. B. "Beine"
 * @property {string}           equivalenceGroup z. B. "Beine_2" (tauschbar innerhalb der Gruppe)
 * @property {boolean}          isDefault        true = Standardübung der Gruppe (DB: 1/0)
 * @property {?string}          description
 *
 * @example
 * { id: 19, name: "Kreuzheben", category: "GYM", muscleGroup: "Beine",
 *   equivalenceGroup: "Beine_2", isDefault: true, description: "…" }
 */


// ═════════════════════════════════════════════════════════════════════
// 3. TRAININGSPLAN
// ═════════════════════════════════════════════════════════════════════

/**
 * Body von POST /api/plans/generate. Kommt aus dem Formular in PlannerPage.
 *
 * @typedef {Object} GenerateInput
 * @property {Level}  level        z. B. "BEGINNER"
 * @property {number} daysPerWeek  Zahl, nicht String! z. B. 2
 * @property {Goal}   goal         z. B. "HYPERTROPHY"
 */

/**
 * Trainingsparameter je Ziel. Quelle: trainingRules.GOAL_PARAMETERS
 *
 * @typedef {Object} GoalParameters
 * @property {number} sets            z. B. 3
 * @property {number} repsMin         z. B. 10
 * @property {number} repsMax         z. B. 12
 * @property {number} restMinSeconds  z. B. 90
 * @property {number} restMaxSeconds  z. B. 90
 */

/**
 * Eine Übung an einem Trainingstag. Im Code meist `exercise` oder `entry` genannt –
 * NICHT verwechseln mit Exercise (Katalog).
 * Entsteht in trainingPlanService.generateTrainingPlan bzw. trainingPlanRepository.readPlan.
 *
 * @typedef {Object} PlanEntry
 * @property {number} [id]              Zeile in training_plan_exercises – NUR nach dem Speichern, z. B. 10
 * @property {number} exerciseId        verweist auf Exercise.id, z. B. 19
 * @property {string} name              kopiert aus der Übung, z. B. "Kreuzheben"
 * @property {string} muscleGroup       z. B. "Beine"
 * @property {string} equivalenceGroup  z. B. "Beine_2"
 * @property {number} position          Reihenfolge am Tag, 1 … 8
 * @property {number} sets              aus GoalParameters
 * @property {number} repsMin           pro Satz
 * @property {number} repsMax           pro Satz
 * @property {number} restMinSeconds
 * @property {number} restMaxSeconds
 *
 * @example
 * { exerciseId: 19, name: "Kreuzheben", muscleGroup: "Beine", equivalenceGroup: "Beine_2",
 *   position: 2, sets: 3, repsMin: 10, repsMax: 12, restMinSeconds: 90, restMaxSeconds: 90 }
 */

/**
 * Ein Trainingstag. Element von Plan.days.
 *
 * @typedef {Object} TrainingDay
 * @property {number}      [id]       Zeile in training_days – NUR nach dem Speichern
 * @property {Weekday}     weekday    Zahl, z. B. 5 (Freitag). In TrainingDayCard ist `weekday` dagegen der TEXT "Freitag"!
 * @property {Template}    template   z. B. "GK"
 * @property {PlanEntry[]} exercises  8 Einträge bei GK
 */

/**
 * Kennzahlen über die ganze Woche. Quelle: trainingPlanService.calculateMetrics
 *
 * @typedef {Object} Metrics
 * @property {number} exerciseCount  z. B. 16
 * @property {number} totalSets      z. B. 48
 * @property {number} repsMin        SUMME pro Woche (Sätze × repsMin), z. B. 480 – nicht pro Satz!
 * @property {number} repsMax        z. B. 576
 */

/**
 * Kompletter Trainingsplan.
 * Ohne id: Antwort von POST /api/plans/generate (nur im React-State).
 * Mit id:  Antwort von POST /api/plans, GET /api/plans/:id, PUT /api/plans/:id.
 *
 * @typedef {Object} Plan
 * @property {number}        [id]          NUR nach dem Speichern. Entscheidet in savePlan: POST oder PUT
 * @property {string}        [createdAt]   ISO-Zeitstempel, z. B. "2026-12-14T19:45:02.123Z"
 * @property {Level}         level
 * @property {number}        daysPerWeek
 * @property {Goal}          goal
 * @property {TrainingDay[]} days          nur Trainingstage, keine Ruhetage
 * @property {Metrics}       metrics
 * @property {string[]}      explanations  Erklärtexte, z. B. 9 Stück
 */

/**
 * Kurzform eines gespeicherten Plans. Elemente von GET /api/plans.
 *
 * @typedef {Object} PlanSummary
 * @property {number} id
 * @property {Level}  level
 * @property {Goal}   goal
 * @property {number} daysPerWeek
 * @property {string} createdAt
 */

/**
 * Ein Tauschwunsch beim ersten Speichern. Identifiziert über Tag + Position, weil es noch keine ids gibt.
 *
 * @typedef {Object} Substitution
 * @property {Weekday} weekday     z. B. 5
 * @property {number}  position    z. B. 2
 * @property {number}  exerciseId  gewünschte Übung, z. B. 21
 */

/**
 * Body von POST /api/plans (erstes Speichern, Plan ohne id).
 * Sätze/Wdh./Pausen werden NICHT mitgeschickt – das Backend erzeugt den Plan neu.
 *
 * @typedef {Object} CreatePlanBody
 * @property {Level}          level
 * @property {Goal}           goal
 * @property {number}         daysPerWeek
 * @property {Substitution[]} substitutions  ein Eintrag je Planposition, z. B. 16
 */

/**
 * Body von PUT /api/plans/:id (erneutes Speichern, Plan mit id).
 *
 * @typedef {Object} UpdatePlanBody
 * @property {Array<{id: number, exerciseId: number}>} exercises  id = PlanEntry.id (DB-Zeile), exerciseId = gewünschte Übung
 */


// ═════════════════════════════════════════════════════════════════════
// 4. AMRAP-CHALLENGE
// ═════════════════════════════════════════════════════════════════════

/**
 * Übung innerhalb einer Challenge.
 *
 * @typedef {Object} ChallengeExercise
 * @property {number}  exerciseId   35 … 42
 * @property {string}  name         z. B. "Klimmzüge"
 * @property {?string} description  z. B. "5 je Bein"
 * @property {number}  position     Reihenfolge in der Runde
 * @property {number}  repetitions  Wiederholungen pro Runde, z. B. 5
 */

/**
 * Aktuelle Challenge. Antwort von GET /api/challenges/current.
 *
 * @typedef {Object} Challenge
 * @property {number}              id               1 … 4
 * @property {string}              name             z. B. "Cindy"
 * @property {number}              durationSeconds  z. B. 1200 (= 20 Minuten)
 * @property {ChallengeExercise[]} exercises
 * @property {string}              weekStart        Montag der Woche, Europe/Berlin, z. B. "2026-12-14"
 */

/**
 * Body von POST /api/challenges/:id/results.
 *
 * @typedef {Object} ChallengeResultInput
 * @property {string} weekStart  muss zur aktuellen Woche passen, sonst 409
 * @property {number} rounds     nichtnegative ganze Zahl
 */

/**
 * Gespeichertes Ergebnis. Elemente von GET /api/challenges/:id/results, Antwort von POST.
 *
 * @typedef {Object} ChallengeResult
 * @property {number} id
 * @property {number} challengeId
 * @property {string} weekStart   z. B. "2026-12-14"
 * @property {number} rounds      z. B. 12
 * @property {string} createdAt   ISO-Zeitstempel
 */


// ═════════════════════════════════════════════════════════════════════
// 5. SONSTIGE API-ANTWORTEN
// ═════════════════════════════════════════════════════════════════════

/**
 * Spruch des Tages. Antwort von GET /api/quote (Backend holt ihn von ZenQuotes).
 *
 * @typedef {Object} Quote
 * @property {string} text
 * @property {string} author
 */

/**
 * Fehlerantwort aller Endpunkte (400, 404, 409, 413, 500, 502, 503).
 * api.js wirft daraus `new Error(message)`.
 *
 * @typedef {Object} ErrorResponse
 * @property {string} message  z. B. "Ungültige Anzahl an Trainingstagen für dieses Fitnesslevel."
 */

/**
 * Optionen für api.js request().
 *
 * @typedef {Object} RequestOptions
 * @property {"GET" | "POST" | "PUT"} [method]  Standard "GET"
 * @property {Object}                 [body]    wird mit JSON.stringify gesendet
 * @property {AbortSignal}            [signal]  zum Abbrechen (AbortController)
 */


// ═════════════════════════════════════════════════════════════════════
// 6. REGEL-KONSTANTEN (backend/services/trainingRules.js)
// ═════════════════════════════════════════════════════════════════════

/** @typedef {Record<Level, number[]>}                        AllowedTrainingDays  z. B. { BEGINNER: [2], … } */
/** @typedef {Record<Goal, GoalParameters>}                  GoalParameterTable */
/** @typedef {Record<number, Array<[Weekday, Template]>>}     WeekTemplates        z. B. { 2: [[1, "GK"], [5, "GK"]], … } */
/** @typedef {Record<Template, string[]>}                     ExerciseTemplates    z. B. { GK: ["Beine_1", "Beine_2", …], … } */

// Anzeige-Konstanten im Frontend:
/** @typedef {Record<Level, {label: string, days: number[]}>} PlannerLevels   LEVELS in PlannerPage */
/** @typedef {Record<Level, string>}                          LevelLabels     LEVELS in EditableTrainingPlan / PlansPage, z. B. { BEGINNER: "Anfänger", … } */
/** @typedef {Record<Goal, string>}                           GoalLabels      GOALS, z. B. { HYPERTROPHY: "Hypertrophie", … } */
/** @typedef {Record<Template, string>}                       TemplateLabels  TEMPLATES in TrainingPlanView, z. B. { GK: "Ganzkörper", … } */


// ═════════════════════════════════════════════════════════════════════
// 7. STATE JE KOMPONENTE (Nachschlage-Typen)
//    Jedes Feld = ein useState in der Komponente. Werte aus <select>/<input> sind STRINGS.
// ═════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} HomePageState
 * @property {?Quote} quote  null bis der Spruch geladen ist
 */

/**
 * @typedef {Object} PlannerPageState
 * @property {"" | Level} level        "" = nichts gewählt
 * @property {string}     daysPerWeek  STRING aus dem <select>, z. B. "2" → in handleSubmit Number(...)
 * @property {"" | Goal}  goal
 * @property {?Plan}      plan         null bis generiert; ohne id bis gespeichert
 * @property {boolean}    loading      true während des Requests
 * @property {string}     error        "" = kein Fehler
 *
 * Abgeleitet (KEIN State): allowedDays: number[] = LEVELS[level]?.days ?? []
 */

/**
 * @typedef {Object} PlansPageState
 * @property {PlanSummary[]} plans
 * @property {?Plan}         selected  geöffneter Plan, null = keiner
 * @property {boolean}       loading
 * @property {string}        error
 */

/**
 * @typedef {Object} ExercisesPageState
 * @property {Exercise[]}                        exercises       alle 34 Gym-Übungen
 * @property {string}                            selectedMuscle  "all" oder z. B. "Brust"
 * @property {"loading" | "error" | "ready"}     status
 *
 * Abgeleitet (KEIN State):
 *   muscleGroups: string[]        = [...new Set(exercises.map(e => e.muscleGroup))]
 *   filteredExercises: Exercise[] = exercises.filter(...)
 */

/**
 * @typedef {Object} ChallengePageState
 * @property {?Challenge}        challenge
 * @property {ChallengeResult[]} results       neueste zuerst
 * @property {string}            rounds        STRING aus dem <input>, z. B. "12"
 * @property {boolean}           loading
 * @property {boolean}           saving
 * @property {string}            error
 * @property {string}            message       z. B. "Ergebnis gespeichert."
 * @property {string}            historyError
 */

/**
 * @typedef {Object} EditableTrainingPlanState
 * @property {boolean} saving
 * @property {string}  message  z. B. "Trainingsplan gespeichert."
 * @property {string}  error
 */

/**
 * @typedef {Object} ExerciseSwapState
 * @property {?Exercise[]} alternatives  null = nicht geladen (Button), [] = keine (Text), [...] = Dropdown
 * @property {boolean}     loading
 * @property {string}      error
 */


// ═════════════════════════════════════════════════════════════════════
// 8. PROPS JE KOMPONENTE
//    Props = Parameter-Objekt der Komponentenfunktion, kommt von der Eltern-Komponente.
// ═════════════════════════════════════════════════════════════════════

/**
 * Gerendert von PlannerPage und PlansPage.
 *
 * @typedef {Object} EditableTrainingPlanProps
 * @property {Plan}                 plan
 * @property {(next: Plan) => void} onChange  meldet einen neuen Plan nach oben → setPlan in der Seite
 */

/**
 * Gerendert von EditableTrainingPlan.
 *
 * @typedef {Object} TrainingPlanViewProps
 * @property {Plan}   plan
 * @property {string} [levelLabel]  z. B. "Anfänger"
 * @property {string} [goalLabel]   z. B. "Hypertrophie"
 * @property {(weekday: Weekday, position: number, next: Exercise) => void} [onReplace]  = replace aus EditableTrainingPlan
 * @property {boolean} [disabled]   true während des Speicherns
 */

/**
 * Gerendert von TrainingPlanView, 7× (einmal je Wochentag). Steht in TrainingPlanView.jsx, nicht exportiert.
 *
 * @typedef {Object} TrainingDayCardProps
 * @property {string}               weekday   TEXT, z. B. "Freitag"
 * @property {TrainingDay | undefined} day    undefined = Ruhetag
 * @property {(weekday: Weekday, position: number, next: Exercise) => void} [onReplace]
 * @property {boolean}              [disabled]
 */

/**
 * Gerendert von TrainingDayCard, einmal je PlanEntry. key = exercise.exerciseId.
 *
 * @typedef {Object} ExerciseSwapProps
 * @property {PlanEntry}                exercise   Planeintrag, NICHT Katalog-Übung → exercise.exerciseId verwenden
 * @property {(next: Exercise) => void} onReplace  Adapter aus TrainingDayCard: (next) => onReplace(day.weekday, exercise.position, next)
 * @property {boolean}                  [disabled]
 */

/**
 * Gerendert von ExercisesPage, einmal je Übung.
 *
 * @typedef {Object} ExerciseCardProps
 * @property {Exercise} exercise  Katalog-Übung
 */

export {};
