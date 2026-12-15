import { useState } from "react";
import TrainingPlanView from "./TrainingPlanView.jsx";
import { savePlan } from "../services/trainingPlanApi.js";

/** @typedef {import("../../../types.js").EditableTrainingPlanProps} EditableTrainingPlanProps */
/** @typedef {import("../../../types.js").Exercise} Exercise */
/** @typedef {import("../../../types.js").Weekday} Weekday */

const LEVELS = {
    BEGINNER: "Anfänger",
    INTERMEDIATE: "Fortgeschritten",
    ATHLETE: "Athlet",
};
const GOALS = {
    HYPERTROPHY: "Hypertrophie",
    STRENGTH: "Maximalkraft",
    ENDURANCE: "Kraftausdauer",
};

/**
 * Zeigt einen Plan mit Speichern-Button und Tauschfunktion.
 * Besitzt den Plan NICHT selbst – Änderungen gehen über onChange an die Seite (State Hoisting).
 * State: saving, message, error.
 * @param {EditableTrainingPlanProps} props
 * @returns {JSX.Element}
 */
export default function EditableTrainingPlan({ plan, onChange }) {
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    /**
     * Tauscht eine Übung im Plan – nur im State, nichts wird gespeichert.
     * Baut neue Objekte (Spread), damit React die Änderung erkennt; Sätze/Wdh./Pause bleiben erhalten.
     * @param {Weekday}  weekday   z. B. 5
     * @param {number}   position  z. B. 2
     * @param {Exercise} next      gewählte Katalog-Übung, z. B. Rumänisches Kreuzheben (21)
     * @returns {void}  ruft onChange({ ...plan, days }) auf
     */
    function replace(weekday, position, next) {
        setMessage("");
        setError("");
        // Nur den ausgewählten Planeintrag ersetzen; Trainingsparameter bleiben erhalten.
        const days = plan.days.map((day) => {
            if (day.weekday !== weekday) return day;
            const exercises = day.exercises.map((exercise) => {
                if (exercise.position !== position) return exercise;
                return {
                    ...exercise,
                    exerciseId: next.id,
                    name: next.name,
                    muscleGroup: next.muscleGroup,
                };
            });
            return { ...day, exercises };
        });
        onChange({ ...plan, days });
    }

    /**
     * Klick auf Speichern: savePlan (POST oder PUT), danach den gespeicherten Plan (mit ids) über onChange übernehmen.
     * @returns {Promise<void>}
     */
    async function save() {
        setSaving(true);
        setError("");
        setMessage("");
        try {
            const saved = await savePlan(plan);
            onChange(saved);
            setMessage("Trainingsplan gespeichert.");
        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <section className="planner-panel">
                <button
                    type="button"
                    className="planner-submit"
                    disabled={saving}
                    onClick={save}
                >
                    {saving
                        ? "Speichert …"
                        : plan.id
                          ? "Änderungen speichern"
                          : "Trainingsplan speichern"}
                </button>
                <p>
                    Übungen lassen sich innerhalb ihrer Äquivalenzgruppe
                    tauschen. Änderungen werden erst beim Speichern dauerhaft
                    übernommen.
                </p>
                {message && <p role="status">{message}</p>}
                {error && (
                    <p role="alert" className="planner-error">
                        {error}
                    </p>
                )}
            </section>
            <TrainingPlanView
                plan={plan}
                levelLabel={LEVELS[plan.level]}
                goalLabel={GOALS[plan.goal]}
                onReplace={replace}
                disabled={saving}
            />
        </>
    );
}
