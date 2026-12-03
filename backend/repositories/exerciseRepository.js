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