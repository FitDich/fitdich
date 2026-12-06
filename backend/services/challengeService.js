import {
    listChallenges,
    readChallenge,
    listResults,
    addResult,
} from "../repositories/challengeRepository.js";
import { HttpError } from "./errors.js";
const WEEK_MS = 7 * 86400000;
const REFERENCE = Date.UTC(2026, 10, 30);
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
export function rotationIndex(weekStart, count) {
    if (count < 1) throw new HttpError(503, "Keine Challenges verfügbar.");
    const weeks = Math.round((Date.parse(weekStart) - REFERENCE) / WEEK_MS);
    return ((weeks % count) + count) % count;
}
export function currentChallenge(now = new Date()) {
    const pool = listChallenges();
    const weekStart = getWeekStart(now);
    return {
        ...readChallenge(pool[rotationIndex(weekStart, pool.length)].id),
        weekStart,
    };
}
export function challengeResults(id) {
    if (!readChallenge(id))
        throw new HttpError(404, "Challenge nicht gefunden.");
    return listResults(id);
}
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
