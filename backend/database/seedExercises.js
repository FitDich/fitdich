const exercises = [
    // Brust
    [1, "Bankdrücken", "Brust", "Brust_1", 1],
    [2, "Brustpresse", "Brust", "Brust_1", 0],
    [3, "Kurzhantel-Bankdrücken", "Brust", "Brust_1", 0],

    [4, "Schrägbankdrücken", "Brust", "Brust_2", 1],
    [5, "Kurzhantel-Schrägbankdrücken", "Brust", "Brust_2", 0],

    [6, "Butterfly", "Brust", "Brust_3", 1],
    [7, "Kabelzug (Brust-Flys)", "Brust", "Brust_3", 0],

    // Rücken
    [8, "Latzug", "Rücken", "Rücken_1", 1],
    [9, "Langhantelrudern Untergriff", "Rücken", "Rücken_1", 0],
    [10, "Klimmzüge", "Rücken", "Rücken_1", 0],

    [11, "Rudermaschine enger Griff", "Rücken", "Rücken_2", 1],
    [12, "Langhantelrudern Obergriff", "Rücken", "Rücken_2", 0],

    [13, "Einarmiges Kurzhantelrudern", "Rücken", "Rücken_3", 1],
    [14, "Einarmiges Kabelrudern", "Rücken", "Rücken_3", 0],

    [15, "Reverse Butterfly", "Rücken", "Rücken_4", 1],
    [16, "Facepulls", "Rücken", "Rücken_4", 0],

    // Beine
    [17, "Kniebeuge", "Beine", "Beine_1", 1],
    [18, "Beinpresse", "Beine", "Beine_1", 0],

    [19, "Kreuzheben", "Beine", "Beine_2", 1],
    [20, "Hip Thrusts", "Beine", "Beine_2", 0],
    [21, "Rumänisches Kreuzheben", "Beine", "Beine_2", 0],

    [22, "Beinstrecker", "Beine", "Beine_3", 1],
    [23, "Beinbeuger", "Beine", "Beine_4", 1],
    [24, "Wadenheben", "Beine", "Beine_5", 1],

    // Schulter
    [25, "Militärdrücken", "Schulter", "Schulter_1", 1],
    [26, "Schulterdrücken", "Schulter", "Schulter_1", 0],
    [27, "Seitheben", "Schulter", "Schulter_2", 1],

    // Bizeps
    [28, "Kurzhantel-Bizepscurls", "Bizeps", "Bizeps_1", 1],
    [29, "Kabel-Bizepscurls", "Bizeps", "Bizeps_1", 0],

    // Trizeps
    [30, "Trizepsdrücken mit Stange", "Trizeps", "Trizeps_1", 1],
    [31, "Trizepsdrücken mit Seil", "Trizeps", "Trizeps_1", 0],

    // Core
    [32, "Beineheben", "Core", "Core_1", 1],
    [33, "Sit-ups", "Core", "Core_1", 0],
    [34, "Hyperextensions", "Core", "Core_2", 1]
];

export function seedExercises(db) {
    const insert = db.prepare(`
        INSERT INTO exercises (
            id,
            name,
            category,
            muscle_group,
            equivalence_group,
            is_default
        )
        VALUES (?, ?, 'GYM', ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
    `);

    db.exec("BEGIN TRANSACTION");

    try {
        for (const exercise of exercises) {
            insert.run(...exercise);
        }

        db.exec("COMMIT");
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}