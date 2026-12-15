import { transaction } from "./transaction.js";
// Abgestimmter Pool, stabile IDs und Reihenfolge.
const exercises = [
    [35, "Klimmzüge"],
    [36, "Liegestütze"],
    [37, "Kniebeugen"],
    [38, "Burpees"],
    [39, "Jump Squats"],
    [40, "Sit-ups"],
    [41, "Ausfallschritte", "5 je Bein"],
    [42, "Mountain Climbers", "10 je Seite"],
];
const challenges = [
    [
        1,
        "Cindy",
        1200,
        [
            [35, 5],
            [36, 10],
            [37, 15],
        ],
    ],
    [
        2,
        "Full Body Burn",
        900,
        [
            [38, 5],
            [36, 10],
            [40, 10],
            [37, 15],
        ],
    ],
    [
        3,
        "Explosive Power",
        720,
        [
            [38, 5],
            [39, 10],
            [41, 10],
            [40, 15],
        ],
    ],
    [
        4,
        "Core & Conditioning",
        900,
        [
            [36, 10],
            [40, 15],
            [42, 20],
        ],
    ],
];
/**
 * Fügt die 8 AMRAP-Übungen (IDs 35–42), die 4 Challenges und deren Übungsfolgen ein.
 * Wiederholbar: ON CONFLICT ... DO NOTHING. Läuft in einer Transaktion.
 * @param {import("node:sqlite").DatabaseSync} db
 */
export function seedChallenges(db) {
    transaction(db, () => {
        const insertExercise = db.prepare(
            "INSERT INTO exercises(id,name,category,description) VALUES (?,?,'AMRAP',?) ON CONFLICT(id) DO NOTHING",
        );
        const insertChallenge = db.prepare(
            "INSERT INTO challenges(id,name,duration_seconds,rotation_order) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING",
        );
        const insertEntry = db.prepare(
            "INSERT INTO challenge_exercises(challenge_id,exercise_id,position,repetitions) VALUES (?,?,?,?) ON CONFLICT(challenge_id,position) DO NOTHING",
        );
        for (const [id, name, description = null] of exercises)
            insertExercise.run(id, name, description);
        for (const [id, name, duration, entries] of challenges) {
            insertChallenge.run(id, name, duration, id);
            entries.forEach(([exerciseId, repetitions], i) =>
                insertEntry.run(id, exerciseId, i + 1, repetitions),
            );
        }
    });
}
