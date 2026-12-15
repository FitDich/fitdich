import { db } from "../database/database.js";
import { transaction } from "../database/transaction.js";

/** @typedef {import("../../types.js").Plan} Plan */
/** @typedef {import("../../types.js").PlanSummary} PlanSummary */
/**
 * Liest alle gespeicherten Pläne in Kurzform, neueste zuerst.
 * @returns {PlanSummary[]}
 */
export function listPlans() {
    return db
        .prepare(
            "SELECT id,level,goal,days_per_week AS daysPerWeek,created_at AS createdAt FROM training_plans ORDER BY id DESC",
        )
        .all();
}
/**
 * Liest einen kompletten Plan aus 3 Tabellen und setzt ihn wieder zusammen:
 * training_plans → training_days → training_plan_exercises (JOIN exercises für Name/Gruppe).
 * explanations_json wird mit JSON.parse wieder zum Array.
 * @param {number} id  Plan-ID
 * @returns {Omit<Plan, "metrics"> | null} Plan mit allen ids, ohne metrics; null, wenn nicht gefunden
 */
export function readPlan(id) {
    const row = db
        .prepare(
            "SELECT id,level,goal,days_per_week AS daysPerWeek,created_at AS createdAt,explanations_json FROM training_plans WHERE id=?",
        )
        .get(id);
    if (!row) return null;
    const { explanations_json, ...plan } = row;
    const days = db
        .prepare(
            "SELECT id,weekday,template FROM training_days WHERE plan_id=? ORDER BY weekday",
        )
        .all(id);
    const entries =
        db.prepare(`SELECT p.id,p.exercise_id AS exerciseId,e.name,e.muscle_group AS muscleGroup,
        e.equivalence_group AS equivalenceGroup,p.position,p.sets,p.reps_min AS repsMin,p.reps_max AS repsMax,
        p.rest_min_seconds AS restMinSeconds,p.rest_max_seconds AS restMaxSeconds
        FROM training_plan_exercises p JOIN exercises e ON e.id=p.exercise_id WHERE p.training_day_id=? ORDER BY p.position`);
    for (const day of days) day.exercises = entries.all(day.id);
    return { ...plan, days, explanations: JSON.parse(explanations_json) };
}
/**
 * Speichert einen neuen Plan in einer Transaktion:
 * 1 Zeile training_plans, je Tag 1 Zeile training_days, je Übung 1 Zeile training_plan_exercises.
 * lastInsertRowid verkettet die Tabellen (plan_id, training_day_id).
 * @param {Plan} plan  Plan ohne ids (aus createPlan)
 * @returns {Omit<Plan, "metrics">} der gespeicherte Plan, frisch aus der DB gelesen (mit ids)
 */
export function insertPlan(plan) {
    const id = transaction(db, () => {
        const result = db
            .prepare(
                "INSERT INTO training_plans(level,goal,days_per_week,created_at,explanations_json) VALUES (?,?,?,?,?)",
            )
            .run(
                plan.level,
                plan.goal,
                plan.daysPerWeek,
                new Date().toISOString(),
                JSON.stringify(plan.explanations),
            );
        const planId = Number(result.lastInsertRowid);
        const insertDay = db.prepare(
            "INSERT INTO training_days(plan_id,weekday,template) VALUES (?,?,?)",
        );
        const insertEntry = db.prepare(
            `INSERT INTO training_plan_exercises(training_day_id,exercise_id,position,sets,reps_min,reps_max,rest_min_seconds,rest_max_seconds) VALUES (?,?,?,?,?,?,?,?)`,
        );
        for (const day of plan.days) {
            const dayId = Number(
                insertDay.run(planId, day.weekday, day.template)
                    .lastInsertRowid,
            );
            for (const e of day.exercises)
                insertEntry.run(
                    dayId,
                    e.exerciseId,
                    e.position,
                    e.sets,
                    e.repsMin,
                    e.repsMax,
                    e.restMinSeconds,
                    e.restMaxSeconds,
                );
        }
        return planId;
    });
    return readPlan(id);
}
/**
 * Ändert die Übungen gespeicherter Planeinträge (UPDATE ... SET exercise_id) in einer Transaktion.
 * Prüft, dass jeder Eintrag zu diesem Plan gehört; sonst Fehler und ROLLBACK.
 * @param {number} id  Plan-ID
 * @param {Array<{id: number, exerciseId: number}>} entries  id = PlanEntry.id (DB-Zeile)
 * @returns {Omit<Plan, "metrics">} der Plan nach der Änderung
 */
export function updateEntries(id, entries) {
    transaction(db, () => {
        const update = db.prepare(
            "UPDATE training_plan_exercises SET exercise_id=? WHERE id=? AND training_day_id IN (SELECT id FROM training_days WHERE plan_id=?)",
        );
        for (const entry of entries) {
            if (update.run(entry.exerciseId, entry.id, id).changes !== 1)
                throw new Error("Planeintrag nicht gefunden.");
        }
    });
    return readPlan(id);
}
