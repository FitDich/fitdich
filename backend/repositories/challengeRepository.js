import { db } from "../database/database.js";
export function listChallenges() {
    return db
        .prepare(
            "SELECT id,name,duration_seconds AS durationSeconds FROM challenges ORDER BY rotation_order",
        )
        .all();
}
export function readChallenge(id) {
    const challenge = listChallenges().find((c) => c.id === id);
    if (!challenge) return null;
    challenge.exercises = db
        .prepare(
            `SELECT e.id AS exerciseId,e.name,e.description,c.position,c.repetitions FROM challenge_exercises c JOIN exercises e ON e.id=c.exercise_id WHERE c.challenge_id=? ORDER BY c.position`,
        )
        .all(id);
    return challenge;
}
export function listResults(id) {
    return db
        .prepare(
            "SELECT id,challenge_id AS challengeId,week_start AS weekStart,rounds,created_at AS createdAt FROM challenge_results WHERE challenge_id=? ORDER BY id DESC",
        )
        .all(id);
}
export function addResult(id, weekStart, rounds) {
    const createdAt = new Date().toISOString();
    const result = db
        .prepare(
            "INSERT INTO challenge_results(challenge_id,week_start,rounds,created_at) VALUES (?,?,?,?)",
        )
        .run(id, weekStart, rounds, createdAt);
    return {
        id: Number(result.lastInsertRowid),
        challengeId: id,
        weekStart,
        rounds,
        createdAt,
    };
}
