/** @typedef {import("../../../types.js").RequestOptions} RequestOptions */

/**
 * Zentrale fetch-Funktion für alle API-Aufrufe.
 * Sendet body als JSON, wertet die Antwort als JSON aus und wirft bei Fehlern einen Error mit der Server-Meldung.
 * fetch selbst wirft bei 400/500 NICHT – darum die Prüfung von response.ok.
 * @param {string}         path       z. B. "/api/plans/generate" (relativ → Vite-Proxy → Port 3000)
 * @param {RequestOptions} [options]
 * @returns {Promise<any>} geparstes JSON
 * @throws {Error} bei Netzwerkfehler ("Backend nicht erreichbar"), Status außerhalb 200–299 oder leerer Antwort
 * @throws {DOMException} AbortError, wenn über signal abgebrochen
 */
export async function request(path, { method = "GET", body, signal } = {}) {
    const options = { method, signal };
    if (body !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(path, options);
    } catch (error) {
        if (error.name === "AbortError") throw error;
        throw new Error("Das Backend ist momentan nicht erreichbar.");
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(
            data?.message ||
                `Anfrage fehlgeschlagen (HTTP ${response.status}).`,
        );
    }
    if (data === null) throw new Error("Ungültige Serverantwort.");
    return data;
}
