import { useState } from "react";
import { getAlternatives } from "../services/exerciseApi.js";

/** @typedef {import("../../../types.js").ExerciseSwapProps} ExerciseSwapProps */

/**
 * Tauschknopf einer Planzeile.
 * alternatives: null → Button „Tauschen“, [] → „Keine Alternative“, [...] → Dropdown.
 * @param {ExerciseSwapProps} props
 * @returns {JSX.Element}
 */
export default function ExerciseSwap({ exercise, onReplace, disabled }) {
    const [alternatives, setAlternatives] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    /**
     * Klick auf „Tauschen“: lädt die Alternativen über exercise.exerciseId (nicht exercise.id!).
     * @returns {Promise<void>}
     */
    async function load() {
        setLoading(true);
        setError("");
        try {
            setAlternatives(await getAlternatives(exercise.exerciseId));
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    /**
     * Auswahl im Dropdown: sucht die Übung, meldet sie über onReplace nach oben und schließt das Dropdown.
     * event.target.value ist ein String ("21") → Number(...).
     * @param {import("react").ChangeEvent<HTMLSelectElement>} event
     * @returns {void}
     */
    function selectAlternative(event) {
        const next = alternatives.find(
            (e) => e.id === Number(event.target.value),
        );
        if (next) {
            onReplace(next);
            setAlternatives(null);
        }
    }

    return (
        <div className="swap-control">
            {alternatives === null && (
                <button
                    type="button"
                    className="secondary-button"
                    disabled={disabled || loading}
                    onClick={load}
                >
                    {loading ? "Lädt …" : "Tauschen"}
                </button>
            )}
            {alternatives?.length === 0 && <span>Keine Alternative</span>}
            {alternatives && alternatives.length > 0 && (
                <select
                    aria-label={`Alternative für ${exercise.name}`}
                    value=""
                    disabled={disabled}
                    onChange={selectAlternative}
                >
                    <option value="">Alternative wählen</option>
                    {alternatives.map((e) => (
                        <option key={e.id} value={e.id}>
                            {e.name}
                        </option>
                    ))}
                </select>
            )}
            {error && (
                <p role="alert" className="planner-error">
                    {error}
                </p>
            )}
        </div>
    );
}
