/** @typedef {import("../../../types.js").ExerciseCardProps} ExerciseCardProps */

/**
 * Karte einer Übung in der Übungsbibliothek.
 * @param {ExerciseCardProps} props
 * @returns {JSX.Element}
 */
export default function ExerciseCard({ exercise }) {
    return (
        <article className="exercise-card">
            <h2>{exercise.name}</h2>
            <p>{exercise.muscleGroup}</p>
            <span className="exercise-type">
                {exercise.isDefault ? "Standardübung" : "Alternativübung"}
            </span>
            {exercise.description && <p>{exercise.description}</p>}
        </article>
    );
}
