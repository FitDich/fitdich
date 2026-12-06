// Nur für synchrone, nicht verschachtelte SQLite-Transaktionen.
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
