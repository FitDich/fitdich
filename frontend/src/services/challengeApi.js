import { request } from "./api.js";

/** @typedef {import("../../../types.js").Challenge} Challenge */
/** @typedef {import("../../../types.js").ChallengeResult} ChallengeResult */
/** @typedef {import("../../../types.js").ChallengeResultInput} ChallengeResultInput */

/**
 * GET /api/challenges/current
 * @param {AbortSignal} [signal]
 * @returns {Promise<Challenge>}
 */
export function getCurrentChallenge(signal) {
    return request("/api/challenges/current", { signal });
}

/**
 * GET /api/challenges/:id/results
 * @param {number}      id
 * @param {AbortSignal} [signal]
 * @returns {Promise<ChallengeResult[]>}
 */
export function getChallengeResults(id, signal) {
    return request(`/api/challenges/${id}/results`, { signal });
}

/**
 * POST /api/challenges/:id/results
 * @param {number}               id
 * @param {ChallengeResultInput} input
 * @returns {Promise<ChallengeResult>}
 */
export function saveChallengeResult(id, input) {
    return request(`/api/challenges/${id}/results`, {
        method: "POST",
        body: input,
    });
}
