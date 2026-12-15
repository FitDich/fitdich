import ExerciseSwap from "./ExerciseSwap.jsx";

/** @typedef {import("../../../types.js").TrainingPlanViewProps} TrainingPlanViewProps */
/** @typedef {import("../../../types.js").TrainingDayCardProps} TrainingDayCardProps */
const WEEKDAYS = [
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag",
    "Sonntag",
];
const TEMPLATES = {
    GK: "Ganzkörper",
    OK: "Oberkörper",
    UK: "Unterkörper",
    PUSH: "Push",
    PULL: "Pull",
    LEGS: "Legs",
};

/**
 * Formatiert einen Bereich für die Anzeige.
 * @param {number} min
 * @param {number} max
 * @returns {string} "10–12" oder "90", wenn min === max
 */
function formatRange(min, max) {
    return min === max ? String(min) : `${min}–${max}`;
}

/**
 * Karte eines Wochentags: Tabelle der Übungen oder „Ruhetag“. Nicht exportiert (nur in dieser Datei nutzbar).
 * Gibt jedem ExerciseSwap einen Adapter: (next) => onReplace(day.weekday, exercise.position, next).
 * @param {TrainingDayCardProps} props
 * @returns {JSX.Element}
 */
function TrainingDayCard({ weekday, day, onReplace, disabled }) {
    if (!day) {
        return (
            <article className="planner-panel planner-rest">
                <h3>{weekday}</h3>
                <p>Ruhetag</p>
            </article>
        );
    }
    return (
        <article className="planner-panel">
            <h3>
                {weekday} – {TEMPLATES[day.template] ?? day.template}
            </h3>
            <div
                className="planner-table-scroll"
                role="region"
                aria-label={`Übungen am ${weekday}`}
                tabIndex={0}
            >
                <table className="planner-table">
                    <thead>
                        <tr>
                            <th scope="col">Nr.</th>
                            <th scope="col">Übung</th>
                            <th scope="col">Muskelgruppe</th>
                            <th scope="col">Sätze</th>
                            <th scope="col">Wdh.</th>
                            <th scope="col">Pause</th>
                            {onReplace && <th scope="col">Austausch</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {day.exercises.map((exercise) => (
                            <tr key={exercise.position}>
                                <td>{exercise.position}</td>
                                <td>{exercise.name}</td>
                                <td>{exercise.muscleGroup}</td>
                                <td>{exercise.sets}</td>
                                <td>
                                    {formatRange(
                                        exercise.repsMin,
                                        exercise.repsMax,
                                    )}
                                </td>
                                <td>
                                    {formatRange(
                                        exercise.restMinSeconds,
                                        exercise.restMaxSeconds,
                                    )}{" "}
                                    s
                                </td>
                                {onReplace && (
                                    <td>
                                        <ExerciseSwap
                                            key={exercise.exerciseId}
                                            exercise={exercise}
                                            disabled={disabled}
                                            onReplace={(next) =>
                                                onReplace(
                                                    day.weekday,
                                                    exercise.position,
                                                    next,
                                                )
                                            }
                                        />
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </article>
    );
}

/**
 * Anzeige eines Plans: Kennzahlen, 7 Wochentage (TrainingDayCard), Erklärungen.
 * Ohne onReplace gibt es keine Tauschknöpfe.
 * @param {TrainingPlanViewProps} props
 * @returns {JSX.Element}
 */
export default function TrainingPlanView({
    plan,
    levelLabel,
    goalLabel,
    onReplace,
    disabled,
}) {
    return (
        <section className="planner-result">
            <h2>Dein Trainingsplan</h2>
            <p>
                {levelLabel ?? plan.level} · {goalLabel ?? plan.goal} ·{" "}
                {plan.daysPerWeek} Trainingstage pro Woche
            </p>
            <p>
                {plan.id
                    ? `Gespeicherter Plan #${plan.id}`
                    : "Noch nicht gespeicherter Entwurf."}
            </p>
            <section className="planner-panel">
                <h3>Geplanter Wochenumfang</h3>
                <dl className="planner-metrics">
                    <div>
                        <dt>Trainingstage</dt>
                        <dd>{plan.daysPerWeek}</dd>
                    </div>
                    <div>
                        <dt>Übungseinträge</dt>
                        <dd>{plan.metrics.exerciseCount}</dd>
                    </div>
                    <div>
                        <dt>Arbeitssätze</dt>
                        <dd>{plan.metrics.totalSets}</dd>
                    </div>
                    <div>
                        <dt>Wiederholungen</dt>
                        <dd>
                            {formatRange(
                                plan.metrics.repsMin,
                                plan.metrics.repsMax,
                            )}
                        </dd>
                    </div>
                </dl>
                <p>
                    Die Werte beschreiben die geplante Woche, nicht absolvierte
                    Trainingsleistungen.
                </p>
            </section>
            <h2>Deine Trainingswoche</h2>
            {WEEKDAYS.map((weekday, index) => (
                <TrainingDayCard
                    key={weekday}
                    weekday={weekday}
                    day={plan.days.find((day) => day.weekday === index + 1)}
                    onReplace={onReplace}
                    disabled={disabled}
                />
            ))}
            <section className="planner-panel planner-explanations">
                <h2>Warum ist dein Plan so aufgebaut?</h2>
                <ul>
                    {plan.explanations.map((explanation, index) => (
                        <li key={index}>{explanation}</li>
                    ))}
                </ul>
            </section>
            <p>
                FitDich verwendet ein vereinfachtes Trainingsmodell und ersetzt
                keine individuelle Beratung.
            </p>
        </section>
    );
}
