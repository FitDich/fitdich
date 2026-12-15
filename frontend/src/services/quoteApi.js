import { request } from "./api.js";

/** @typedef {import("../../../types.js").Quote} Quote */

/**
 * GET /api/quote – Spruch des Tages.
 * @param {AbortSignal} [signal]
 * @returns {Promise<Quote>}
 */
export function getDailyQuote(signal) {
    return request("/api/quote", { signal });
}
