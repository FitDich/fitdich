import { db } from "../database/database.js";

/** @typedef {import("../../types.js").Exercise} Exercise */
/**
 * Liest den Übungskatalog (nur category = 'GYM').
 * SQL-Spalten werden mit AS in camelCase umbenannt, is_default (1/0) wird zu true/false.
 * @returns {Exercise[]} 34 Übungen, nach id sortiert
 */
export function findAllGymExercises() {
    const exercises = db
        .prepare(
            `
        SELECT
            id,
            name,
            category,
            muscle_group AS muscleGroup,
            equivalence_group AS equivalenceGroup,
            is_default AS isDefault,
            description
        FROM exercises
        WHERE category = 'GYM'
        ORDER BY id
    `,
        )
        .all();
    return exercises.map((exercise) => ({
        ...exercise,
        isDefault: exercise.isDefault === 1,
    }));
}
/**
 * Liefert alle Übungen derselben Äquivalenzgruppe, ohne die Übung selbst.
 * @param {number} id  Exercise.id, z. B. 19 (Kreuzheben)
 * @returns {Exercise[] | null} z. B. [Hip Thrusts (20), Rumänisches Kreuzheben (21)]; null, wenn die id nicht existiert → 404
 * @example findAlternatives(19) // → [{ id: 20, ... }, { id: 21, ... }]
 */
export function findAlternatives(id) {
    const exercises = findAllGymExercises();
    const current = exercises.find((exercise) => exercise.id === id);
    if (!current) return null;
    return exercises.filter(
        (exercise) =>
            exercise.id !== id &&
            exercise.equivalenceGroup === current.equivalenceGroup,
    );
}
