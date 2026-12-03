export default function ExerciseCard({ exercise }) {
    return (
        <article className="exercise-card">
            <h2>{exercise.name}</h2>

            <p>{exercise.muscleGroup}</p>

            <span className="exercise-type">
                {exercise.isDefault
                    ? "Standardübung"
                    : "Alternativübung"}
            </span>

            {exercise.description && (
                <p>{exercise.description}</p>
            )}
        </article>
    );
}