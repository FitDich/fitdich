import { request } from "./api.js";

/** @typedef {import("../../../types.js").Exercise} Exercise */

/**
 * GET /api/exercises – Übungskatalog.
 * @param {AbortSignal} [signal]
 * @returns {Promise<Exercise[]>}
 */
export function getExercises(signal) {
    return request("/api/exercises", { signal });
}

/**
 * GET /api/exercises/:id/alternatives – Übungen derselben Gruppe.
 * @param {number} id  Exercise.id bzw. PlanEntry.exerciseId, z. B. 19
 * @returns {Promise<Exercise[]>}
 */
export function getAlternatives(id) {
    return request(`/api/exercises/${id}/alternatives`);
}
