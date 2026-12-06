import { useState } from "react";
import TrainingPlanView from "./TrainingPlanView.jsx";
import { savePlan } from "../services/trainingPlanApi.js";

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

export default function EditableTrainingPlan({ plan, onChange }) {
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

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
