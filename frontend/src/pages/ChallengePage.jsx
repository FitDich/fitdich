import { useEffect, useState } from "react";
import {
    getCurrentChallenge,
    getChallengeResults,
    saveChallengeResult,
} from "../services/challengeApi.js";
import "./PlannerPage.css";

/** @typedef {import("../../../types.js").Challenge} Challenge */
/** @typedef {import("../../../types.js").ChallengeResult} ChallengeResult */

/**
 * Baut den Text für „Ergebnis kopieren“ (Challenge, Woche, Übungen, Score).
 * @param {Challenge}       challenge
 * @param {ChallengeResult} result
 * @returns {string}
 */
function shareText(challenge, result) {
    const exercises = challenge.exercises
        .map((exercise) =>
            `${exercise.repetitions} ${exercise.name} ${exercise.description ? `(${exercise.description})` : ""}`.trim(),
        )
        .join("\n");
    return `FitDich AMRAP #${challenge.id} – ${challenge.name}\nWoche ab ${result.weekStart} (Europe/Berlin)\n${challenge.durationSeconds / 60} Minuten\n${exercises}\nScore: ${result.rounds} vollständige Runden`;
}

/**
 * Wöchentliche AMRAP-Challenge: anzeigen, Runden eintragen, Historie, Ergebnis kopieren.
 * State: challenge, results, rounds (String!), loading, saving, error, message, historyError.
 * @returns {JSX.Element}
 */
export default function ChallengePage() {
    const [challenge, setChallenge] = useState(null);
    const [results, setResults] = useState([]);
    const [rounds, setRounds] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [historyError, setHistoryError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        /**
         * Lädt beim ersten Rendern die aktuelle Challenge und danach deren Historie.
         * @returns {Promise<void>}
         */
        async function load() {
            try {
                const current = await getCurrentChallenge(controller.signal);
                setChallenge(current);
                try {
                    setResults(
                        await getChallengeResults(
                            current.id,
                            controller.signal,
                        ),
                    );
                } catch (error) {
                    if (!controller.signal.aborted)
                        setHistoryError(error.message);
                }
            } catch (error) {
                if (!controller.signal.aborted) setError(error.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        load();
        return () => controller.abort();
    }, []);

    /**
     * Absenden: preventDefault, Runden prüfen (ganze Zahl ≥ 0), speichern, neues Ergebnis vorne einfügen.
     * @param {import("react").FormEvent<HTMLFormElement>} event
     * @returns {Promise<void>}
     */
    async function submit(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        const score = Number(rounds);
        if (rounds.trim() === "" || !Number.isSafeInteger(score) || score < 0) {
            setError("Bitte eine nichtnegative ganze Rundenzahl eingeben.");
            return;
        }
        setSaving(true);
        try {
            const result = await saveChallengeResult(challenge.id, {
                weekStart: challenge.weekStart,
                rounds: score,
            });
            setResults((previous) => [result, ...previous]);
            setRounds("");
            setMessage("Ergebnis gespeichert.");
        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    /**
     * Kopiert den Share-Text in die Zwischenablage (navigator.clipboard).
     * @param {ChallengeResult} result
     * @returns {Promise<void>}
     */
    async function copy(result) {
        const text = shareText(challenge, result);
        setMessage("");
        try {
            await navigator.clipboard.writeText(text);
            setMessage("Ergebnis kopiert.");
        } catch {
            setMessage(
                "Kopieren nicht möglich. Bitte prüfe die Zwischenablage-Berechtigung deines Browsers und versuche es erneut.",
            );
        }
    }

    return (
        <section className="planner-page">
            <h1>Wöchentliche AMRAP-Challenge</h1>
            <p>
                Absolviere innerhalb der vorgegebenen Zeit möglichst viele
                vollständige Runden. Trainiere nur im eigenen Leistungsbereich;
                unterbrich bei Beschwerden.
            </p>
            {loading && <p role="status">Challenge wird geladen …</p>}
            {error && (
                <p role="alert" className="planner-error">
                    {error}
                </p>
            )}
            {!loading && challenge && (
                <>
                    <article className="planner-panel">
                        <h2>{challenge.name}</h2>
                        <p>
                            Woche ab {challenge.weekStart} ·{" "}
                            {challenge.durationSeconds / 60} Minuten
                        </p>
                        <ol>
                            {challenge.exercises.map((exercise) => (
                                <li key={exercise.position}>
                                    {exercise.repetitions} {exercise.name}{" "}
                                    {exercise.description &&
                                        `(${exercise.description})`}
                                </li>
                            ))}
                        </ol>
                        <p>
                            Die Reihenfolge gilt für jede Runde. Nur
                            vollständige Runden zählen. Cindy ist ein
                            CrossFit-Benchmark, die anderen Workouts sind
                            FitDich-Varianten.
                        </p>
                    </article>
                    <form
                        className="planner-panel challenge-form"
                        onSubmit={submit}
                        noValidate
                    >
                        <h2>Ergebnis erfassen</h2>
                        <label>
                            Vollständige Runden{" "}
                            <input
                                type="number"
                                min="0"
                                step="1"
                                required
                                value={rounds}
                                disabled={saving}
                                onChange={(event) =>
                                    setRounds(event.target.value)
                                }
                            />
                        </label>
                        <button className="planner-submit" disabled={saving}>
                            {saving ? "Speichert …" : "Ergebnis speichern"}
                        </button>
                    </form>
                    {message && <p role="status">{message}</p>}
                    <section className="planner-panel">
                        <h2>Deine Historie für {challenge.name}</h2>
                        {historyError && <p role="alert">{historyError}</p>}
                        {!results.length && !historyError && (
                            <p>Noch keine Ergebnisse.</p>
                        )}
                        {results.map((result) => (
                            <div key={result.id} className="challenge-result">
                                <span>
                                    Woche ab {result.weekStart}:{" "}
                                    <strong>{result.rounds} Runden</strong> ·{" "}
                                    {new Date(result.createdAt).toLocaleString(
                                        "de-DE",
                                    )}
                                </span>
                                <button
                                    className="secondary-button"
                                    onClick={() => copy(result)}
                                >
                                    Ergebnis kopieren
                                </button>
                            </div>
                        ))}
                    </section>
                </>
            )}
        </section>
    );
}
