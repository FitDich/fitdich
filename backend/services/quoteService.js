import { HttpError } from "./errors.js";

/** @typedef {import("../../types.js").Quote} Quote */

// Externe API: Spruch des Tages von ZenQuotes (ohne API-Schlüssel).
const QUOTE_URL = "https://zenquotes.io/api/today";
const TIMEOUT_MS = 3000;

// Ein Spruch pro Tag reicht; spart Anfragen an das begrenzte API-Kontingent.
let cache = null;

/**
 * Holt den Spruch des Tages von ZenQuotes (ohne API-Schlüssel) und speichert ihn einen Tag im Speicher.
 * @param {typeof fetch} [fetchFn]  Standard: fetch (Parameter nur für Tests)
 * @param {string}       [today]    Datum als "YYYY-MM-DD" (Cache-Schlüssel)
 * @returns {Promise<Quote>}
 * @throws {HttpError} 503 (API nicht erreichbar, Timeout 3 s) oder 502 (ungültige Antwort)
 */
export async function getDailyQuote(
    fetchFn = fetch,
    today = new Date().toISOString().slice(0, 10),
) {
    if (cache?.date === today) return cache.quote;

    let data;
    try {
        const response = await fetchFn(QUOTE_URL, {
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
    } catch {
        throw new HttpError(503, "Motivationsspruch momentan nicht verfügbar.");
    }

    const entry = Array.isArray(data) ? data[0] : null;
    if (typeof entry?.q !== "string" || typeof entry?.a !== "string") {
        throw new HttpError(502, "Ungültige Antwort der Zitat-API.");
    }

    const quote = { text: entry.q, author: entry.a };
    cache = { date: today, quote };
    return quote;
}
