import test from "node:test";
import assert from "node:assert/strict";

import {
    generateTrainingPlan
} from "../backend/services/trainingPlanService.js";
import { ValidationError } from "../backend/services/errors.js";

const groups = [
    "Brust_1", "Brust_2", "Brust_3",
    "Rücken_1", "Rücken_2", "Rücken_3", "Rücken_4",
    "Beine_1", "Beine_2", "Beine_3", "Beine_4", "Beine_5",
    "Schulter_1", "Schulter_2",
    "Bizeps_1", "Trizeps_1",
    "Core_1", "Core_2"
];

const exercises = groups.map((group, index) => ({
    id: index + 1,
    name: group,
    category: "GYM",
    muscleGroup: group.split("_")[0],
    equivalenceGroup: group,
    isDefault: true
}));

const validLevels = [
    ["BEGINNER", 2],
    ["INTERMEDIATE", 3],
    ["INTERMEDIATE", 4],
    ["ATHLETE", 5],
    ["ATHLETE", 6]
];

const goals = [
    ["HYPERTROPHY", 10, 12, 90, 90],
    ["STRENGTH", 5, 8, 180, 300],
    ["ENDURANCE", 18, 24, 30, 30]
];

const expectedExerciseCounts = {
    2: 16,
    3: 23,
    4: 30,
    5: 35,
    6: 40
};

for (const [level, daysPerWeek] of validLevels) {
    for (const [
        goal,
        repsMin,
        repsMax,
        restMin,
        restMax
    ] of goals) {

        test(`${level}, ${daysPerWeek} Tage, ${goal}`, () => {
            const plan = generateTrainingPlan(
                { level, daysPerWeek, goal },
                exercises
            );

            const expectedCount =
                expectedExerciseCounts[daysPerWeek];

            assert.equal(plan.days.length, daysPerWeek);

            assert.equal(
                plan.metrics.exerciseCount,
                expectedCount
            );

            assert.equal(
                plan.metrics.totalSets,
                expectedCount * 3
            );

            assert.equal(
                plan.metrics.repsMin,
                expectedCount * 3 * repsMin
            );

            assert.equal(
                plan.metrics.repsMax,
                expectedCount * 3 * repsMax
            );

            for (const day of plan.days) {
                for (const exercise of day.exercises) {
                    assert.equal(exercise.sets, 3);
                    assert.equal(exercise.repsMin, repsMin);
                    assert.equal(exercise.repsMax, repsMax);

                    assert.equal(
                        exercise.restMinSeconds,
                        restMin
                    );

                    assert.equal(
                        exercise.restMaxSeconds,
                        restMax
                    );
                }
            }
        });
    }
}

test("Anfänger erhält Montag und Freitag Ganzkörpertraining", () => {
    const plan = generateTrainingPlan({
        level: "BEGINNER",
        daysPerWeek: 2,
        goal: "HYPERTROPHY"
    }, exercises);

    assert.deepEqual(
        plan.days.map(day => day.weekday),
        [1, 5]
    );

    for (const day of plan.days) {
        assert.equal(day.template, "GK");

        assert.deepEqual(
            day.exercises.map(exercise => exercise.equivalenceGroup),
            [
                "Beine_1",
                "Beine_2",
                "Rücken_1",
                "Brust_1",
                "Rücken_2",
                "Schulter_1",
                "Core_1",
                "Core_2"
            ]
        );
    }
});

const invalidInputs = [
    null,

    {
        level: "BEGINNER",
        daysPerWeek: 3,
        goal: "HYPERTROPHY"
    },

    {
        level: "UNKNOWN",
        daysPerWeek: 2,
        goal: "HYPERTROPHY"
    },

    {
        level: "BEGINNER",
        daysPerWeek: 2,
        goal: "UNKNOWN"
    },

    {
        level: "INTERMEDIATE",
        daysPerWeek: 3.5,
        goal: "STRENGTH"
    },

    {
        level: "BEGINNER",
        daysPerWeek: "2",
        goal: "HYPERTROPHY"
    }
];

for (const input of invalidInputs) {
    test(`Ungültige Eingabe: ${JSON.stringify(input)}`, () => {
        assert.throws(
            () => generateTrainingPlan(input, exercises),
            ValidationError
        );
    });
}

test("Fehlende Standardübung wird erkannt", () => {
    const incompleteExercises = exercises.filter(
        exercise => exercise.equivalenceGroup !== "Brust_1"
    );

    assert.throws(() => generateTrainingPlan({
        level: "BEGINNER",
        daysPerWeek: 2,
        goal: "HYPERTROPHY"
    }, incompleteExercises));
});

test("Identische Eingaben erzeugen identische Pläne", () => {
    const input = {
        level: "ATHLETE",
        daysPerWeek: 6,
        goal: "ENDURANCE"
    };

    assert.deepEqual(
        generateTrainingPlan(input, exercises),
        generateTrainingPlan(input, exercises)
    );
});
