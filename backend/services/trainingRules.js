export const ALLOWED_TRAINING_DAYS = {
    BEGINNER: [2],
    INTERMEDIATE: [3, 4],
    ATHLETE: [5, 6],
};

export const GOAL_PARAMETERS = {
    HYPERTROPHY: {
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        restMinSeconds: 90,
        restMaxSeconds: 90,
    },

    STRENGTH: {
        sets: 3,
        repsMin: 5,
        repsMax: 8,
        restMinSeconds: 180,
        restMaxSeconds: 300,
    },

    ENDURANCE: {
        sets: 3,
        repsMin: 18,
        repsMax: 24,
        restMinSeconds: 30,
        restMaxSeconds: 30,
    },
};

export const WEEK_TEMPLATES = {
    2: [
        [1, "GK"],
        [5, "GK"],
    ],

    3: [
        [1, "OK"],
        [2, "UK"],
        [5, "GK"],
    ],

    4: [
        [1, "OK"],
        [3, "UK"],
        [5, "OK"],
        [7, "UK"],
    ],

    5: [
        [1, "PUSH"],
        [2, "PULL"],
        [3, "LEGS"],
        [5, "OK"],
        [6, "UK"],
    ],

    6: [
        [1, "PUSH"],
        [2, "PULL"],
        [3, "LEGS"],
        [4, "PUSH"],
        [5, "PULL"],
        [6, "LEGS"],
    ],
};

export const EXERCISE_TEMPLATES = {
    GK: [
        "Beine_1",
        "Beine_2",
        "Rücken_1",
        "Brust_1",
        "Rücken_2",
        "Schulter_1",
        "Core_1",
        "Core_2",
    ],

    OK: [
        "Rücken_1",
        "Brust_1",
        "Rücken_2",
        "Schulter_1",
        "Bizeps_1",
        "Trizeps_1",
        "Core_1",
        "Core_2",
    ],

    UK: [
        "Beine_1",
        "Beine_2",
        "Beine_3",
        "Beine_4",
        "Beine_5",
        "Core_1",
        "Core_2",
    ],

    PUSH: [
        "Brust_1",
        "Brust_2",
        "Brust_3",
        "Schulter_1",
        "Schulter_2",
        "Trizeps_1",
        "Core_1",
    ],

    PULL: [
        "Rücken_1",
        "Rücken_2",
        "Rücken_3",
        "Rücken_4",
        "Bizeps_1",
        "Core_2",
    ],

    LEGS: [
        "Beine_1",
        "Beine_2",
        "Beine_3",
        "Beine_4",
        "Beine_5",
        "Core_1",
        "Core_2",
    ],
};
