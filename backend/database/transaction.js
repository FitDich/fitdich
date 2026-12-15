// Nur für synchrone, nicht verschachtelte SQLite-Transaktionen.
/**
 * Führt `action` in einer Transaktion aus: BEGIN → action() → COMMIT.
 * Wirft action einen Fehler, wird ROLLBACK ausgeführt und der Fehler weitergeworfen → alles oder nichts.
 * Nur für synchrone, nicht verschachtelte Aufrufe (DatabaseSync ist synchron).
 * @template T
 * @param {import("node:sqlite").DatabaseSync} db
 * @param {() => T} action  Funktion mit den SQL-Befehlen
 * @returns {T} Rückgabewert von action, z. B. die neue planId
 */
export function transaction(db, action) {
    db.exec("BEGIN");
    try {
        const result = action();
        db.exec("COMMIT");
        return result;
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}
