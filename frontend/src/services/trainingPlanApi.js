import { request } from "./api.js";

/** @typedef {import("../../../types.js").GenerateInput} GenerateInput */
/** @typedef {import("../../../types.js").Plan} Plan */
/** @typedef {import("../../../types.js").PlanSummary} PlanSummary */

/**
 * POST /api/plans/generate – lässt das Backend einen Plan erzeugen (nichts wird gespeichert).
 * Prüft zusätzlich, ob die Antwort die erwartete Form hat.
 * @param {GenerateInput} input  daysPerWeek als Zahl!
 * @returns {Promise<Plan>} Plan ohne ids
 */
export async function generateTrainingPlan(input) {
    const data = await request("/api/plans/generate", {
        method: "POST",
        body: input,
    });
    if (
        !Array.isArray(data.days) ||
        !data.days.length ||
        !data.days.every((day) => Array.isArray(day.exercises)) ||
        !data.metrics ||
        !Array.isArray(data.explanations)
    ) {
        throw new Error(
            "Das Backend hat keinen gültigen Trainingsplan zurückgegeben.",
        );
    }
    return data;
}

/**
 * GET /api/plans – alle gespeicherten Pläne in Kurzform.
 * @param {AbortSignal} [signal]
 * @returns {Promise<PlanSummary[]>}
 */
export const getPlans = (signal) => request("/api/plans", { signal });
/**
 * GET /api/plans/:id – ein kompletter gespeicherter Plan.
 * @param {number}      id
 * @param {AbortSignal} [signal]
 * @returns {Promise<Plan>}
 */
export const getPlan = (id, signal) => request(`/api/plans/${id}`, { signal });

/**
 * Speichert einen Plan. Entscheidet über plan.id:
 * - ohne id → POST /api/plans mit level, goal, daysPerWeek und substitutions (weekday + position + exerciseId)
 * - mit id  → PUT /api/plans/:id mit exercises (PlanEntry.id + exerciseId)
 * @param {Plan} plan
 * @returns {Promise<Plan>} gespeicherter Plan mit ids
 */
export function savePlan(plan) {
    if (plan.id) {
        const exercises = plan.days.flatMap((day) =>
            day.exercises.map((exercise) => ({
                id: exercise.id,
                exerciseId: exercise.exerciseId,
            })),
        );
        return request(`/api/plans/${plan.id}`, {
            method: "PUT",
            body: { exercises },
        });
    }
    const substitutions = plan.days.flatMap((day) =>
        day.exercises.map((exercise) => ({
            weekday: day.weekday,
            position: exercise.position,
            exerciseId: exercise.exerciseId,
        })),
    );
    return request("/api/plans", {
        method: "POST",
        body: {
            level: plan.level,
            goal: plan.goal,
            daysPerWeek: plan.daysPerWeek,
            substitutions,
        },
    });
}
