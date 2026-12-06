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
// Kennzahlen sind Fachlogik, nicht Teil des Datenbankzugriffs.
function withMetrics(plan) {
    return { ...plan, metrics: calculateMetrics(plan.days) };
}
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
export function requirePlan(id) {
    const plan = readPlan(id);
    if (!plan) throw new HttpError(404, "Trainingsplan nicht gefunden.");
    return withMetrics(plan);
}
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
