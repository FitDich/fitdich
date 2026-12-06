export class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
export function parseId(value) {
    const id = Number(value);
    if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1) {
        throw new HttpError(400, "Ungültige ID.");
    }
    return id;
}
