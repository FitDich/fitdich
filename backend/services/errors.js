/**
 * Fehler für ungültige Nutzereingaben. Die Fehler-Middleware in server.js macht daraus 400.
 */
export class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}
/**
 * Fehler mit eigenem HTTP-Status (z. B. 404, 409, 503). Die Fehler-Middleware übernimmt status und message.
 */
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
/**
 * Wandelt eine ID aus der URL (immer String) in eine positive ganze Zahl um.
 * @param {string} value  z. B. req.params.id = "19"
 * @returns {number} z. B. 19
 * @throws {HttpError} 400 bei "abc", "0", "-1", "1.5" usw.
 */
export function parseId(value) {
    const id = Number(value);
    if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1) {
        throw new HttpError(400, "Ungültige ID.");
    }
    return id;
}
