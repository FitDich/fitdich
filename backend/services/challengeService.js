import {
    listChallenges,
    readChallenge,
    listResults,
    addResult,
} from "../repositories/challengeRepository.js";
import { HttpError } from "./errors.js";

/** @typedef {import("../../types.js").Challenge} Challenge */
/** @typedef {import("../../types.js").ChallengeResult} ChallengeResult */
/** @typedef {import("../../types.js").ChallengeResultInput} ChallengeResultInput */
const WEEK_MS = 7 * 86400000;
const REFERENCE = Date.UTC(2026, 10, 30);
/**
 * Berechnet den Montag der aktuellen Woche in Europe/Berlin – ohne Cronjob, rein aus dem Datum.
 * @param {Date} [now]  Standard: jetzt (Parameter nur für Tests)
 * @returns {string} z. B. "2026-12-14"
 */
export function getWeekStart(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Berlin",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(now);
    const value = (type) => Number(parts.find((p) => p.type === type).value);
    // UTC wird nur als Rechenachse für lokale Kalenderdaten verwendet.
    const date = new Date(
        Date.UTC(value("year"), value("month") - 1, value("day")),
    );
    date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    return date.toISOString().slice(0, 10);
}
/**
 * Welche Challenge ist diese Woche dran? Wochen seit der Referenzwoche (30.11.2026) modulo Anzahl.
 * @param {string} weekStart  z. B. "2026-12-14"
 * @param {number} count      Anzahl Challenges, 4
 * @returns {number} Index 0 … count-1
 * @throws {HttpError} 503, wenn es keine Challenges gibt
 */
export function rotationIndex(weekStart, count) {
    if (count < 1) throw new HttpError(503, "Keine Challenges verfügbar.");
    const weeks = Math.round((Date.parse(weekStart) - REFERENCE) / WEEK_MS);
    return ((weeks % count) + count) % count;
}
/**
 * Liefert die Challenge der aktuellen Woche inklusive weekStart.
 * @param {Date} [now]
 * @returns {Challenge}
 */
export function currentChallenge(now = new Date()) {
    const pool = listChallenges();
    const weekStart = getWeekStart(now);
    return {
        ...readChallenge(pool[rotationIndex(weekStart, pool.length)].id),
        weekStart,
    };
}
/**
 * Liefert die Ergebnisse einer Challenge.
 * @param {number} id
 * @returns {ChallengeResult[]}
 * @throws {HttpError} 404, wenn es die Challenge nicht gibt
 */
export function challengeResults(id) {
    if (!readChallenge(id))
        throw new HttpError(404, "Challenge nicht gefunden.");
    return listResults(id);
}
/**
 * Speichert ein Ergebnis – nur für die Challenge der aktuellen Woche.
 * @param {number}               id
 * @param {ChallengeResultInput} input  z. B. { weekStart: "2026-12-14", rounds: 12 }
 * @param {Date}                 [now]
 * @returns {ChallengeResult}
 * @throws {HttpError} 404 (unbekannte Challenge), 400 (ungültige Runden), 409 (Woche hat inzwischen gewechselt)
 */
export function recordResult(id, input, now = new Date()) {
    if (!readChallenge(id))
        throw new HttpError(404, "Challenge nicht gefunden.");
    if (!Number.isSafeInteger(input?.rounds) || input.rounds < 0)
        throw new HttpError(
            400,
            "Bitte eine nichtnegative ganze Rundenzahl eingeben.",
        );
    const current = currentChallenge(now);
    if (current.id !== id || current.weekStart !== input.weekStart)
        throw new HttpError(
            409,
            "Die Challenge-Woche hat gewechselt. Bitte Seite aktualisieren.",
        );
    return addResult(id, current.weekStart, input.rounds);
}
