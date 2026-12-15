import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getPlans, getPlan } from "../services/trainingPlanApi.js";
import EditableTrainingPlan from "../components/EditableTrainingPlan.jsx";
import "./PlannerPage.css";

/** @typedef {import("../../../types.js").Plan} Plan */
/** @typedef {import("../../../types.js").PlanSummary} PlanSummary */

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
 * Liste der gespeicherten Pläne; ein Plan kann geöffnet und bearbeitet werden.
 * State: plans, selected, loading, error.
 * @returns {JSX.Element}
 */
export default function PlansPage() {
    const [plans, setPlans] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getPlans(controller.signal)
            .then(setPlans)
            .catch((error) => {
                if (!controller.signal.aborted) setError(error.message);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, []);

    /**
     * Klick auf „Plan öffnen“: lädt den kompletten Plan und setzt ihn als selected.
     * @param {number} id
     * @returns {Promise<void>}
     */
    async function open(id) {
        setLoading(true);
        setError("");
        setSelected(null);
        try {
            setSelected(await getPlan(id));
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="planner-page">
            <h1>Meine Trainingspläne</h1>
            <p>Hier findest du deine lokal gespeicherten Trainingspläne.</p>
            {error && (
                <p role="alert" className="planner-error">
                    {error}
                </p>
            )}
            {loading && <p role="status">Trainingspläne werden geladen …</p>}
            {!loading && !error && !plans.length && (
                <p>
                    Noch keine gespeicherten Pläne.{" "}
                    <Link to="/planner">Jetzt einen erstellen.</Link>
                </p>
            )}
            <div className="saved-plans">
                {plans.map((plan) => (
                    <article key={plan.id} className="planner-panel">
                        <h2>
                            Plan #{plan.id} – {LEVELS[plan.level]}
                        </h2>
                        <p>
                            {GOALS[plan.goal]} · {plan.daysPerWeek} Tage pro
                            Woche
                        </p>
                        <p>
                            {new Date(plan.createdAt).toLocaleString("de-DE")}
                        </p>
                        <button
                            className="secondary-button"
                            disabled={loading}
                            onClick={() => open(plan.id)}
                        >
                            Plan öffnen
                        </button>
                    </article>
                ))}
            </div>
            {selected && (
                <EditableTrainingPlan
                    key={selected.id}
                    plan={selected}
                    onChange={(next) =>
                        setSelected((current) =>
                            current === selected ? next : current,
                        )
                    }
                />
            )}
        </section>
    );
}
