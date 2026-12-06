import {
    ALLOWED_TRAINING_DAYS,
    GOAL_PARAMETERS,
    WEEK_TEMPLATES,
    EXERCISE_TEMPLATES
} from "./trainingRules.js";

export class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

export function validateInput(input) {
    if (!input || typeof input !== "object") {
        throw new ValidationError("Trainingsdaten fehlen.");
    }

    const { level, daysPerWeek, goal } = input;

    if (
        typeof level !== "string" ||
        !Object.hasOwn(ALLOWED_TRAINING_DAYS, level)
    ) {
        throw new ValidationError("Ungültiges Fitnesslevel.");
    }

    if (
        !Number.isInteger(daysPerWeek) ||
        !ALLOWED_TRAINING_DAYS[level].includes(daysPerWeek)
    ) {
        throw new ValidationError(
            "Ungültige Anzahl an Trainingstagen für dieses Fitnesslevel."
        );
    }

    if (
        typeof goal !== "string" ||
        !Object.hasOwn(GOAL_PARAMETERS, goal)
    ) {
        throw new ValidationError("Ungültiges Trainingsziel.");
    }
}

function findDefaultExercise(exercises, equivalenceGroup) {
    const matches = exercises.filter(exercise =>
        exercise.category === "GYM" &&
        exercise.equivalenceGroup === equivalenceGroup &&
        exercise.isDefault === true
    );

    if (matches.length !== 1) {
        throw new Error(
            `Keine eindeutige Standardübung für ${equivalenceGroup}.`
        );
    }

    return matches[0];
}

export function calculateMetrics(days) {
    let exerciseCount = 0;
    let totalSets = 0;
    let repsMin = 0;
    let repsMax = 0;

    for (const day of days) {
        for (const exercise of day.exercises) {
            exerciseCount++;
            totalSets += exercise.sets;
            repsMin += exercise.sets * exercise.repsMin;
            repsMax += exercise.sets * exercise.repsMax;
        }
    }

    return {
        exerciseCount,
        totalSets,
        repsMin,
        repsMax
    };
}

function createExplanations(input, metrics) {
    const { level, daysPerWeek, goal } = input;
    const parameters = GOAL_PARAMETERS[goal];

    const levelNames = {
        BEGINNER: "Anfänger",
        INTERMEDIATE: "Fortgeschritten",
        ATHLETE: "Athlet"
    };

    const goalNames = {
        HYPERTROPHY: "Hypertrophie",
        STRENGTH: "Maximalkraft",
        ENDURANCE: "Kraftausdauer"
    };

    const splitExplanations = {
        2: "Zwei Ganzkörpereinheiten verteilen das Training auf Montag und Freitag.",
        3: "Oberkörper-, Unterkörper- und Ganzkörpertraining verteilen die Belastung über drei Tage.",
        4: "Oberkörper und Unterkörper werden jeweils zweimal pro Woche trainiert.",
        5: "Push, Pull und Legs werden mit einer Oberkörper- und einer Unterkörpereinheit kombiniert.",
        6: "Der Push-Pull-Legs-Split wird zweimal pro Woche durchgeführt."
    };

    const rest = parameters.restMinSeconds === parameters.restMaxSeconds
        ? `${parameters.restMinSeconds}`
        : `${parameters.restMinSeconds}–${parameters.restMaxSeconds}`;

    const explanations = [
        `Dein Fitnesslevel ${levelNames[level]} erlaubt in FitDich ${daysPerWeek} Trainingstage pro Woche.`,

        splitExplanations[daysPerWeek],

        `Die Wochenstruktur verteilt die Belastung der großen Muskelgruppen auf zwei wöchentliche Trainingseinheiten. Core und indirekte Armbelastungen werden gesondert betrachtet.`,

        `Für das Ziel ${goalNames[goal]} sind ${parameters.sets} Arbeitssätze mit ${parameters.repsMin}–${parameters.repsMax} Wiederholungen und ${rest} Sekunden Satzpause vorgesehen.`,

        `Dein Plan umfasst ${metrics.totalSets} Arbeitssätze und ${metrics.repsMin}–${metrics.repsMax} geplante Wiederholungen pro Woche.`,

        "Übungen können innerhalb ihrer Äquivalenzgruppe ausgetauscht werden. Diese Gruppen sind vereinfachte Zuordnungen innerhalb von FitDich.",

        "Eine langfristige Progression erfolgt durch schrittweise Belastungssteigerung bei kontrollierter Übungsausführung.",

        "Der Plan basiert auf einem vereinfachten Regelwerk und berücksichtigt keine individuelle Regenerationsberechnung."
    ];

    if (daysPerWeek === 2 || daysPerWeek === 3) {
        explanations.push(
            "Im Ganzkörpertraining werden die Arme bereits durch mehrgelenkige Übungen indirekt belastet. Deshalb sind dort keine zusätzlichen isolierten Armübungen vorgesehen."
        );
    }

    return explanations;
}

export function generateTrainingPlan(input, exercises) {
    validateInput(input);

    const { level, daysPerWeek, goal } = input;

    const weekTemplate = WEEK_TEMPLATES[daysPerWeek];
    const parameters = GOAL_PARAMETERS[goal];

    const days = weekTemplate.map(([weekday, template]) => {
        const exerciseGroups = EXERCISE_TEMPLATES[template];

        const plannedExercises = exerciseGroups.map(
            (equivalenceGroup, index) => {
                const exercise = findDefaultExercise(
                    exercises,
                    equivalenceGroup
                );

                return {
                    exerciseId: exercise.id,
                    name: exercise.name,
                    muscleGroup: exercise.muscleGroup,
                    equivalenceGroup: exercise.equivalenceGroup,
                    position: index + 1,
                    ...parameters
                };
            }
        );

        return {
            weekday,
            template,
            exercises: plannedExercises
        };
    });

    const metrics = calculateMetrics(days);
    const explanations = createExplanations(input, metrics);

    return {
        level,
        daysPerWeek,
        goal,
        days,
        metrics,
        explanations
    };
}