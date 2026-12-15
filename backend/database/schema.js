/**
 * Legt alle 7 Tabellen an, falls sie noch nicht existieren (CREATE TABLE IF NOT EXISTS).
 * Läuft bei jedem Serverstart aus database.js; beim zweiten Start passiert nichts mehr.
 * @param {import("node:sqlite").DatabaseSync} db  offene SQLite-Verbindung
 */
export function createSchema(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS exercises (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL CHECK (length(trim(name)) > 0),
            category TEXT NOT NULL CHECK (category IN ('GYM', 'AMRAP')),
            muscle_group TEXT,
            equivalence_group TEXT,
            is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
            description TEXT,

            CHECK (
                (
                    category = 'GYM'
                    AND muscle_group IS NOT NULL
                    AND equivalence_group IS NOT NULL
                )
                OR
                (
                    category = 'AMRAP'
                    AND equivalence_group IS NULL
                    AND is_default = 0
                )
            )
        );

        CREATE UNIQUE INDEX IF NOT EXISTS unique_default_exercise
        ON exercises (equivalence_group)
        WHERE category = 'GYM' AND is_default = 1;

        CREATE TABLE IF NOT EXISTS training_plans (
            id INTEGER PRIMARY KEY, level TEXT NOT NULL CHECK(level IN ('BEGINNER','INTERMEDIATE','ATHLETE')), goal TEXT NOT NULL CHECK(goal IN ('HYPERTROPHY','STRENGTH','ENDURANCE')),
            days_per_week INTEGER NOT NULL CHECK(days_per_week BETWEEN 2 AND 6),
            created_at TEXT NOT NULL, explanations_json TEXT NOT NULL,
            CHECK((level='BEGINNER' AND days_per_week=2) OR (level='INTERMEDIATE' AND days_per_week IN (3,4)) OR (level='ATHLETE' AND days_per_week IN (5,6)))
        );
        CREATE TABLE IF NOT EXISTS training_days (
            id INTEGER PRIMARY KEY, plan_id INTEGER NOT NULL REFERENCES training_plans(id) ON DELETE CASCADE,
            weekday INTEGER NOT NULL CHECK(weekday BETWEEN 1 AND 7),
            template TEXT NOT NULL CHECK(template IN ('GK','OK','UK','PUSH','PULL','LEGS')),
            UNIQUE(plan_id, weekday)
        );
        CREATE TABLE IF NOT EXISTS training_plan_exercises (
            id INTEGER PRIMARY KEY, training_day_id INTEGER NOT NULL REFERENCES training_days(id) ON DELETE CASCADE,
            exercise_id INTEGER NOT NULL REFERENCES exercises(id), position INTEGER NOT NULL CHECK(position >= 1),
            sets INTEGER NOT NULL CHECK(sets > 0), reps_min INTEGER NOT NULL CHECK(reps_min > 0),
            reps_max INTEGER NOT NULL CHECK(reps_max >= reps_min), rest_min_seconds INTEGER NOT NULL CHECK(rest_min_seconds >= 0),
            rest_max_seconds INTEGER NOT NULL CHECK(rest_max_seconds >= rest_min_seconds), UNIQUE(training_day_id, position)
        );
        CREATE TABLE IF NOT EXISTS challenges (
            id INTEGER PRIMARY KEY, name TEXT NOT NULL, duration_seconds INTEGER NOT NULL CHECK(duration_seconds > 0),
            rotation_order INTEGER NOT NULL UNIQUE CHECK(rotation_order >= 1)
        );
        CREATE TABLE IF NOT EXISTS challenge_exercises (
            id INTEGER PRIMARY KEY, challenge_id INTEGER NOT NULL REFERENCES challenges(id),
            exercise_id INTEGER NOT NULL REFERENCES exercises(id), position INTEGER NOT NULL CHECK(position >= 1),
            repetitions INTEGER NOT NULL CHECK(repetitions > 0), UNIQUE(challenge_id,position), UNIQUE(challenge_id,exercise_id)
        );
        CREATE TABLE IF NOT EXISTS challenge_results (
            id INTEGER PRIMARY KEY, challenge_id INTEGER NOT NULL REFERENCES challenges(id),
            week_start TEXT NOT NULL, rounds INTEGER NOT NULL CHECK(typeof(rounds)='integer' AND rounds >= 0 AND rounds <= 9007199254740991), created_at TEXT NOT NULL
        );
    `);
}
