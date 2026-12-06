import { useEffect, useState } from "react";
import ExerciseCard from "../components/ExerciseCard.jsx";
import "./ExercisesPage.css";

export default function ExercisesPage() {
    const [exercises, setExercises] = useState([]);
    const [selectedMuscle, setSelectedMuscle] = useState("all");
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        const controller = new AbortController();

        async function loadExercises() {
            try {
                const response = await fetch("/api/exercises", {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const data = await response.json();

                setExercises(data);
                setStatus("ready");
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(error);
                    setStatus("error");
                }
            }
        }

        loadExercises();

        return () => controller.abort();
    }, []);

    const muscleGroups = [
        ...new Set(exercises.map(exercise => exercise.muscleGroup))
    ];

    const filteredExercises = exercises.filter(exercise =>
        selectedMuscle === "all" ||
        exercise.muscleGroup === selectedMuscle
    );

    return (
        <section className="exercises-page">
            <h1>Übungsbibliothek</h1>

            <p>
                Entdecke die Übungen für deinen FitDich-Trainingsplan.
            </p>

            {status === "loading" && (
                <p role="status">Übungen werden geladen ...</p>
            )}

            {status === "error" && (
                <p role="alert">
                    Die Übungen konnten nicht geladen werden.
                </p>
            )}

            {status === "ready" && (
                <>
                    <div className="exercise-filter">
                        <label htmlFor="muscleGroup">
                            Muskelgruppe
                        </label>

                        <select
                            id="muscleGroup"
                            value={selectedMuscle}
                            onChange={event =>
                                setSelectedMuscle(event.target.value)
                            }
                        >
                            <option value="all">Alle</option>

                            {muscleGroups.map(muscle => (
                                <option key={muscle} value={muscle}>
                                    {muscle}
                                </option>
                            ))}
                        </select>
                    </div>

                    <p>{filteredExercises.length} Übungen</p>

                    {filteredExercises.length === 0 && (
                        <p>Keine Übungen gefunden.</p>
                    )}

                    <div className="exercise-grid">
                        {filteredExercises.map(exercise => (
                            <ExerciseCard
                                key={exercise.id}
                                exercise={exercise}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}