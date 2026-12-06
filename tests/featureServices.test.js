import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
// Eigene Datenbank; die echte Benutzerdatenbank bleibt unberührt.
const dir = mkdtempSync(join(tmpdir(), "fitdich-test-"));
process.env.FITDICH_DB_PATH = join(dir, "test.sqlite");
const { db } = await import("../backend/database/database.js");
const { seedExercises } = await import("../backend/database/seedExercises.js");
const { seedChallenges } =
    await import("../backend/database/seedChallenges.js");
const { findAllGymExercises, findAlternatives } =
    await import("../backend/repositories/exerciseRepository.js");
const { generateTrainingPlan } =
    await import("../backend/services/trainingPlanService.js");
const { ValidationError } = await import("../backend/services/errors.js");
const { createPlan, requirePlan, changePlan } =
    await import("../backend/services/planPersistenceService.js");
const { listPlans } =
    await import("../backend/repositories/trainingPlanRepository.js");
const {
    currentChallenge,
    getWeekStart,
    rotationIndex,
    recordResult,
    challengeResults,
} = await import("../backend/services/challengeService.js");
after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
});
const input = { level: "BEGINNER", daysPerWeek: 2, goal: "HYPERTROPHY" };
const fullEntries = (plan) =>
    plan.days.flatMap((d) =>
        d.exercises.map((e) => ({ id: e.id, exerciseId: e.exerciseId })),
    );
test("Stammdaten vollständig, wiederholbare Seeds und getrennter AMRAP-Katalog", () => {
    seedExercises(db);
    seedChallenges(db);
    const gym = findAllGymExercises();
    assert.equal(gym.length, 34);
    assert.equal(new Set(gym.map((e) => e.muscleGroup)).size, 7);
    const groups = new Set(gym.map((e) => e.equivalenceGroup));
    assert.equal(groups.size, 18);
    for (const group of groups)
        assert.equal(
            gym.filter((e) => e.equivalenceGroup === group && e.isDefault)
                .length,
            1,
        );
    assert(gym.every((e) => e.description));
    assert.equal(
        db
            .prepare(
                "SELECT count(*) AS n FROM exercises WHERE category='AMRAP'",
            )
            .get().n,
        8,
    );
    assert.equal(db.prepare("SELECT count(*) AS n FROM challenges").get().n, 4);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
});
test("Realer SQLite-Katalog: Referenzplan und Core-Standard", () => {
    const p = generateTrainingPlan(input, findAllGymExercises());
    assert.deepEqual(p.metrics, {
        exerciseCount: 16,
        totalSets: 48,
        repsMin: 480,
        repsMax: 576,
    });
    assert.deepEqual(
        p.days[0].exercises.map((e) => e.exerciseId),
        [17, 19, 8, 1, 11, 25, 32, 34],
    );
});
test("Alternativen nur gleiche Gruppe, keine Ausgangsübung, keine AMRAP-Übung", () => {
    assert.deepEqual(
        findAlternatives(1).map((e) => e.id),
        [2, 3],
    );
    assert.deepEqual(findAlternatives(34), []);
    assert.equal(findAlternatives(35), null);
    assert.equal(findAlternatives(999), null);
});
test("Plan mit Austausch speichern, laden und echte SQLite-Datei erneut öffnen", () => {
    const p = createPlan({
        ...input,
        substitutions: [{ weekday: 1, position: 4, exerciseId: 2 }],
    });
    assert.equal(p.days[0].exercises[3].name, "Brustpresse");
    assert.equal(p.days[0].exercises[3].sets, 3);
    assert.deepEqual(requirePlan(p.id), p);
    const second = new DatabaseSync(process.env.FITDICH_DB_PATH);
    try {
        assert.equal(
            second
                .prepare("SELECT count(*) AS n FROM training_plan_exercises")
                .get().n,
            16,
        );
    } finally {
        second.close();
    }
    seedExercises(db);
    seedChallenges(db);
    assert.deepEqual(requirePlan(p.id), p);
    assert(listPlans().some((x) => x.id === p.id));
});
test("Ungültiger und doppelter Austausch erzeugt keinen gespeicherten Plan", () => {
    const before = listPlans().length;
    for (const substitutions of [
        [{ weekday: 1, position: 4, exerciseId: 4 }],
        [{ weekday: 1, position: 4, exerciseId: 36 }],
        [
            { weekday: 1, position: 4, exerciseId: 2 },
            { weekday: 1, position: 4, exerciseId: 3 },
        ],
        [{ weekday: 2, position: 1, exerciseId: 17 }],
        null,
    ]) {
        assert.throws(
            () => createPlan({ ...input, substitutions }),
            ValidationError,
        );
    }
    assert.equal(listPlans().length, before);
});
test("Gespeicherten Plan ändern: Parameter und Erklärungen bleiben erhalten", () => {
    const p = createPlan(input);
    // Simuliert einen älteren Plan mit anderen Trainingsparametern.
    const entryId = p.days[0].exercises[3].id;
    db.prepare("UPDATE training_plan_exercises SET sets=4 WHERE id=?").run(
        entryId,
    );
    const original = requirePlan(p.id);
    const entries = fullEntries(original);
    entries.find((e) => e.id === entryId).exerciseId = 3;
    const next = changePlan(p.id, { exercises: entries });
    assert.equal(next.days[0].exercises[3].exerciseId, 3);
    assert.equal(next.days[0].exercises[3].sets, 4);
    assert.deepEqual(next.explanations, original.explanations);
    assert.deepEqual(next.metrics, original.metrics);
    assert.equal(next.id, p.id);
});
test("Unvollständige, fremde, doppelte und unzulässige PUT-Einträge werden abgelehnt", () => {
    const p = createPlan(input);
    const entries = fullEntries(p);
    const wrong = entries.map((e) => ({ ...e }));
    wrong[0].exerciseId = 1;
    assert.throws(
        () => changePlan(p.id, { exercises: wrong }),
        ValidationError,
    );
    assert.throws(
        () => changePlan(p.id, { exercises: entries.slice(1) }),
        ValidationError,
    );
    assert.throws(
        () =>
            changePlan(p.id, {
                exercises: [entries[0], ...entries.slice(0, -1)],
            }),
        ValidationError,
    );
    assert.throws(
        () =>
            changePlan(p.id, {
                exercises: [
                    { id: 999999, exerciseId: 17 },
                    ...entries.slice(1),
                ],
            }),
        ValidationError,
    );
    assert.deepEqual(requirePlan(p.id), p);
});
test("Transaktion: fehlerhafter Planeintrag rollt gesamten Plan zurück", () => {
    const before = listPlans().length;
    db.exec(
        "CREATE TEMP TRIGGER fail_plan_entry BEFORE INSERT ON training_plan_exercises WHEN NEW.position=3 BEGIN SELECT RAISE(ABORT,'Testfehler'); END",
    );
    try {
        assert.throws(() => createPlan(input));
        assert.equal(listPlans().length, before);
    } finally {
        db.exec("DROP TRIGGER fail_plan_entry");
    }
});
test("Alle vier Challenges, Zeit, Reihenfolge und Rotation über Jahreswechsel", () => {
    const expected = [
        ["2026-11-30", 1, 1200, [5, 10, 15]],
        ["2026-12-07", 2, 900, [5, 10, 10, 15]],
        ["2026-12-14", 3, 720, [5, 10, 10, 15]],
        ["2026-12-21", 4, 900, [10, 15, 20]],
        ["2026-12-28", 1, 1200, [5, 10, 15]],
        ["2027-01-04", 2, 900, [5, 10, 10, 15]],
    ];
    for (const [week, id, duration, reps] of expected) {
        const c = currentChallenge(new Date(week + "T12:00Z"));
        assert.equal(c.id, id);
        assert.equal(c.weekStart, week);
        assert.equal(c.durationSeconds, duration);
        assert.deepEqual(
            c.exercises.map((e) => e.repetitions),
            reps,
        );
    }
    assert.equal(rotationIndex("2026-11-23", 4), 3);
    assert.throws(() => rotationIndex("2026-11-30", 0));
});
test("Wochenwechsel Montag 00:00 in Berlin und Sommerzeit", () => {
    assert.equal(getWeekStart(new Date("2026-12-06T22:59:59Z")), "2026-11-30");
    assert.equal(getWeekStart(new Date("2026-12-06T23:00:00Z")), "2026-12-07");
    assert.equal(getWeekStart(new Date("2027-03-28T21:59:59Z")), "2027-03-22");
    assert.equal(getWeekStart(new Date("2027-03-28T22:00:00Z")), "2027-03-29");
});
test("Scores speichern: mehrere Versuche, null Runden, ungültige Werte und alte Woche", () => {
    const now = new Date("2026-12-06T12:00Z");
    const a = recordResult(1, { weekStart: "2026-11-30", rounds: 0 }, now);
    const b = recordResult(1, { weekStart: "2026-11-30", rounds: 5 }, now);
    assert.deepEqual(
        challengeResults(1).map((r) => r.id),
        [b.id, a.id],
    );
    for (const rounds of [-1, 1.5, "3", null, Number.MAX_SAFE_INTEGER + 1])
        assert.throws(
            () => recordResult(1, { weekStart: "2026-11-30", rounds }, now),
            { status: 400 },
        );
    assert.throws(
        () => recordResult(1, { weekStart: "2026-11-23", rounds: 3 }, now),
        { status: 409 },
    );
    assert.throws(
        () => recordResult(2, { weekStart: "2026-11-30", rounds: 3 }, now),
        { status: 409 },
    );
});
test("Seed: Beschreibungen bleiben an stabile IDs gebunden; fehlende Werte werden ergänzt", () => {
    const get = db.prepare("SELECT description FROM exercises WHERE id = ?");
    const original = get.get(1).description;
    const next = get.get(2).description;
    db.prepare("UPDATE exercises SET description = NULL WHERE id = 1").run();
    db.prepare("UPDATE exercises SET description = ? WHERE id = 2").run(
        "Eigener Text",
    );
    try {
        seedExercises(db);
        assert.equal(get.get(1).description, original);
        assert.equal(get.get(2).description, "Eigener Text");
        assert.match(original, /Langhantel/);
        assert.match(next, /Brustpresse/);
    } finally {
        db.prepare("UPDATE exercises SET description = ? WHERE id = 2").run(
            next,
        );
    }
});
