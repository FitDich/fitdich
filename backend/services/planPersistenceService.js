import {
    generateTrainingPlan,
    calculateMetrics,
} from "./trainingPlanService.js";
import { findAllGymExercises } from "../repositories/exerciseRepository.js";
import {
    insertPlan,
    readPlan,
    updateEntries,
} from "../repositories/trainingPlanRepository.js";
import { HttpError, ValidationError } from "./errors.js";

/** @typedef {import("../../types.js").Exercise} Exercise */
/** @typedef {import("../../types.js").Plan} Plan */
/** @typedef {import("../../types.js").PlanEntry} PlanEntry */
/** @typedef {import("../../types.js").CreatePlanBody} CreatePlanBody */
/** @typedef {import("../../types.js").UpdatePlanBody} UpdatePlanBody */
// Kennzahlen sind Fachlogik, nicht Teil des Datenbankzugriffs.
/**
 * Ergänzt die Kennzahlen (werden nicht gespeichert, sondern immer neu berechnet).
 * @param {Omit<Plan, "metrics">} plan
 * @returns {Plan}
 */
function withMetrics(plan) {
    return { ...plan, metrics: calculateMetrics(plan.days) };
}
/**
 * Tauscht die Übung eines Planeintrags – nur innerhalb derselben Äquivalenzgruppe.
 * Sätze, Wiederholungen, Pausen und Position bleiben erhalten.
 * @param {PlanEntry}  entry       z. B. Kreuzheben (19, "Beine_2")
 * @param {number}     exerciseId  gewünschte Übung, z. B. 21
 * @param {Exercise[]} catalog
 * @returns {PlanEntry} neuer Eintrag
 * @throws {ValidationError} wenn die Übung fehlt oder aus einer anderen Gruppe ist (→ 400)
 */
function replaceExercise(entry, exerciseId, catalog) {
    const replacement = catalog.find((e) => e.id === exerciseId);
    if (
        !replacement ||
        replacement.equivalenceGroup !== entry.equivalenceGroup
    ) {
        throw new ValidationError(
            "Übung gehört nicht zur zulässigen Äquivalenzgruppe.",
        );
    }
    return {
        ...entry,
        exerciseId: replacement.id,
        name: replacement.name,
        muscleGroup: replacement.muscleGroup,
    };
}
/**
 * Speichert einen neuen Plan (POST /api/plans).
 * Das Backend erzeugt den Plan selbst neu und übernimmt vom Frontend nur die Tauschwünsche –
 * so kann niemand manipulierte Sätze/Wiederholungen speichern.
 * @param {CreatePlanBody} input
 * @returns {Plan} gespeicherter Plan mit ids
 * @throws {ValidationError} bei ungültiger Eingabe, unbekannter oder doppelter Position, unzulässigem Tausch (→ 400)
 */
export function createPlan(input) {
    const catalog = findAllGymExercises();
    const plan = generateTrainingPlan(input, catalog);
    const substitutions =
        input.substitutions === undefined ? [] : input.substitutions;
    if (!Array.isArray(substitutions))
        throw new ValidationError("Ungültige Übungsauswahl.");
    const seen = new Set();
    for (const item of substitutions) {
        const day = plan.days.find((d) => d.weekday === item?.weekday);
        const index =
            day?.exercises.findIndex((e) => e.position === item?.position) ??
            -1;
        const key = `${item?.weekday}:${item?.position}`;
        if (index < 0 || seen.has(key))
            throw new ValidationError("Ungültige oder doppelte Planposition.");
        seen.add(key);
        day.exercises[index] = replaceExercise(
            day.exercises[index],
            item.exerciseId,
            catalog,
        );
    }
    return withMetrics(insertPlan(plan));
}
/**
 * Lädt einen gespeicherten Plan oder wirft 404.
 * @param {number} id
 * @returns {Plan}
 * @throws {HttpError} 404, wenn es den Plan nicht gibt
 */
export function requirePlan(id) {
    const plan = readPlan(id);
    if (!plan) throw new HttpError(404, "Trainingsplan nicht gefunden.");
    return withMetrics(plan);
}
/**
 * Ändert die Übungen eines gespeicherten Plans (PUT /api/plans/:id).
 * Es muss die vollständige Liste aller Einträge kommen; jeder Tausch wird gegen die Gruppe geprüft.
 * @param {number}         id
 * @param {UpdatePlanBody} input
 * @returns {Plan}
 * @throws {HttpError} 404, wenn es den Plan nicht gibt
 * @throws {ValidationError} bei unvollständiger Liste, unbekanntem/doppeltem Eintrag, unzulässigem Tausch (→ 400)
 */
export function changePlan(id, input) {
    const plan = requirePlan(id);
    const entries = plan.days.flatMap((d) => d.exercises);
    if (
        !Array.isArray(input?.exercises) ||
        input.exercises.length !== entries.length
    )
        throw new ValidationError("Vollständige Übungsliste erforderlich.");
    const catalog = findAllGymExercises();
    const seen = new Set();
    for (const item of input.exercises) {
        const entry = entries.find((e) => e.id === item?.id);
        if (!entry || seen.has(entry.id))
            throw new ValidationError("Ungültiger oder doppelter Planeintrag.");
        seen.add(entry.id);
        replaceExercise(entry, item.exerciseId, catalog);
    }
    return withMetrics(updateEntries(id, input.exercises));
}
