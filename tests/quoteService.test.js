import test from "node:test";
import assert from "node:assert/strict";
import { getDailyQuote } from "../backend/services/quoteService.js";
import { HttpError } from "../backend/services/errors.js";

// Gefälschtes fetch: Tests laufen ohne Internetverbindung.
function fakeFetch(body, ok = true) {
    const calls = [];
    const fn = async (url) => {
        calls.push(url);
        return { ok, status: ok ? 200 : 500, json: async () => body };
    };
    fn.calls = calls;
    return fn;
}

test("Zitat-API: Antwort wird umgewandelt und pro Tag zwischengespeichert", async () => {
    const fetchFn = fakeFetch([{ q: "Just do it.", a: "Jemand" }]);
    const quote = await getDailyQuote(fetchFn, "2026-12-01");
    assert.deepEqual(quote, { text: "Just do it.", author: "Jemand" });
    await getDailyQuote(fetchFn, "2026-12-01");
    assert.equal(fetchFn.calls.length, 1);
});

test("Zitat-API: nicht erreichbar ergibt 503", async () => {
    const failing = async () => {
        throw new Error("offline");
    };
    await assert.rejects(getDailyQuote(failing, "2026-12-02"), (error) => {
        assert(error instanceof HttpError);
        assert.equal(error.status, 503);
        return true;
    });
    await assert.rejects(getDailyQuote(fakeFetch(null, false), "2026-12-02"), {
        status: 503,
    });
});

test("Zitat-API: ungültige Antwort ergibt 502", async () => {
    await assert.rejects(getDailyQuote(fakeFetch([{}]), "2026-12-03"), {
        status: 502,
    });
});
