import { db } from "../database/database.js";

export function findAllGymExercises() {
    const exercises = db.prepare(`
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
    `).all();

    return exercises.map(exercise => ({
        ...exercise,
        isDefault: exercise.isDefault === 1
    }));
}
export function findGymExercise(id) {
    return findAllGymExercises().find(exercise => exercise.id === id);
}
export function findAlternatives(id) {
    const exercises = findAllGymExercises();
    const current = exercises.find(exercise => exercise.id === id);
    if (!current) return null;
    return exercises.filter(exercise => exercise.id !== id && exercise.equivalenceGroup === current.equivalenceGroup);
}
