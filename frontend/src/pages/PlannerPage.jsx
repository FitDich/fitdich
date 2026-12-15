import { useState } from "react";
import EditableTrainingPlan from "../components/EditableTrainingPlan.jsx";
import { generateTrainingPlan } from "../services/trainingPlanApi.js";
import "./PlannerPage.css";

/** @typedef {import("../../../types.js").Plan} Plan */
/** @typedef {import("../../../types.js").Level} Level */
/** @typedef {import("../../../types.js").Goal} Goal */

const LEVELS = {
    BEGINNER: { label: "Anfänger", days: [2] },
    INTERMEDIATE: { label: "Fortgeschritten", days: [3, 4] },
    ATHLETE: { label: "Athlet", days: [5, 6] },
};
const GOALS = {
    HYPERTROPHY: "Hypertrophie",
    STRENGTH: "Maximalkraft",
    ENDURANCE: "Kraftausdauer",
};

/**
 * Anamnesebogen + generierter Plan. Besitzt den State `plan` (State Hoisting nach unten über Props).
 * State: level, daysPerWeek (String!), goal, plan, loading, error.
 * Abgeleitet: allowedDays = LEVELS[level]?.days ?? [].
 * @returns {JSX.Element}
 */
export default function PlannerPage() {
    const [level, setLevel] = useState("");
    const [daysPerWeek, setDaysPerWeek] = useState("");
    const [goal, setGoal] = useState("");
    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const allowedDays = LEVELS[level]?.days ?? [];

    /**
     * Entfernt alten Plan und Fehlermeldung (bei jeder Eingabeänderung und beim Absenden).
     * @returns {void}
     */
    function clearResult() {
        setPlan(null);
        setError("");
    }

    /**
     * Absenden des Formulars: preventDefault (kein Neuladen), Eingaben prüfen,
     * daysPerWeek in eine Zahl umwandeln, Plan beim Backend erzeugen lassen und in den State setzen.
     * @param {import("react").FormEvent<HTMLFormElement>} event
     * @returns {Promise<void>}
     */
    async function handleSubmit(event) {
        event.preventDefault();
        if (loading) return;
        clearResult();
        if (!Object.hasOwn(LEVELS, level)) {
            setError("Bitte wähle dein Fitnesslevel aus.");
            return;
        }
        const days = Number(daysPerWeek);
        if (!Number.isInteger(days) || !allowedDays.includes(days)) {
            setError("Bitte wähle eine zulässige Anzahl an Trainingstagen.");
            return;
        }
        if (!Object.hasOwn(GOALS, goal)) {
            setError("Bitte wähle dein Trainingsziel aus.");
            return;
        }
        setLoading(true);
        try {
            setPlan(
                await generateTrainingPlan({ level, daysPerWeek: days, goal }),
            );
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="planner-page">
            <h1>Dein Trainingsplan</h1>
            <p>
                Erstelle einen regelbasierten Trainingsplan für das
                Fitnessstudio.
            </p>
            <section className="planner-panel">
                <h2>Anamnesebogen</h2>
                <form onSubmit={handleSubmit} noValidate>
                    <fieldset className="planner-fields" disabled={loading}>
                        <label>
                            Fitnesslevel
                            <select
                                required
                                value={level}
                                onChange={(event) => {
                                    setLevel(event.target.value);
                                    setDaysPerWeek("");
                                    clearResult();
                                }}
                            >
                                <option value="">Bitte auswählen</option>
                                {Object.entries(LEVELS).map(([key, value]) => (
                                    <option key={key} value={key}>
                                        {value.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Trainingstage pro Woche
                            <select
                                required
                                disabled={!level}
                                value={daysPerWeek}
                                onChange={(event) => {
                                    setDaysPerWeek(event.target.value);
                                    clearResult();
                                }}
                            >
                                <option value="">
                                    {level
                                        ? "Bitte auswählen"
                                        : "Zuerst Fitnesslevel wählen"}
                                </option>
                                {allowedDays.map((days) => (
                                    <option key={days} value={days}>
                                        {days} Tage
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Trainingsziel
                            <select
                                required
                                value={goal}
                                onChange={(event) => {
                                    setGoal(event.target.value);
                                    clearResult();
                                }}
                            >
                                <option value="">Bitte auswählen</option>
                                {Object.entries(GOALS).map(([key, label]) => (
                                    <option key={key} value={key}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button className="planner-submit" type="submit">
                            {loading
                                ? "Wird erstellt …"
                                : "Trainingsplan erstellen"}
                        </button>
                    </fieldset>
                </form>
                {error && (
                    <p className="planner-error" role="alert">
                        {error}
                    </p>
                )}
            </section>
            {loading && <p role="status">Dein Trainingsplan wird erstellt.</p>}
            {!loading && !error && !plan && (
                <p>Fülle den Anamnesebogen aus, um deinen Plan anzuzeigen.</p>
            )}
            {plan && (
                <EditableTrainingPlan
                    plan={plan}
                    onChange={(next) =>
                        setPlan((current) =>
                            current === plan ? next : current,
                        )
                    }
                />
            )}
        </section>
    );
}
