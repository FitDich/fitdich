import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
const dir = mkdtempSync(join(tmpdir(), "fitdich-http-"));
process.env.FITDICH_DB_PATH = join(dir, "test.sqlite");
const { app } = await import("../backend/server.js");
const { db } = await import("../backend/database/database.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
const base = `http://127.0.0.1:${server.address().port}`;
after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    rmSync(dir, { recursive: true, force: true });
});
async function request(path, method = "GET", body) {
    const res = await fetch(base + path, {
        method,
        ...(body === undefined
            ? {}
            : {
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(body),
              }),
    });
    return { status: res.status, data: await res.json() };
}
const input = { level: "BEGINNER", daysPerWeek: 2, goal: "HYPERTROPHY" };
test("HTTP: Gym-Katalog, Generator und Validierung", async () => {
    assert.equal((await request("/api/exercises")).data.length, 34);
    assert.equal((await request("/api/exercises/1/info")).status, 404);
    const plan = await request("/api/plans/generate", "POST", input);
    assert.equal(plan.status, 200);
    assert.equal(plan.data.metrics.totalSets, 48);
    assert.equal(
        (
            await request("/api/plans/generate", "POST", {
                ...input,
                daysPerWeek: 3,
            })
        ).status,
        400,
    );
    const malformed = await fetch(base + "/api/plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
    });
    assert.equal(malformed.status, 400);
    assert.equal(typeof (await malformed.json()).message, "string");
});
test("HTTP: Alternativen, Speichern, Laden und Bearbeiten", async () => {
    assert.deepEqual(
        (await request("/api/exercises/1/alternatives")).data.map((e) => e.id),
        [2, 3],
    );
    const created = await request("/api/plans", "POST", {
        ...input,
        substitutions: [{ weekday: 1, position: 4, exerciseId: 2 }],
    });
    assert.equal(created.status, 201);
    const p = created.data;
    assert.equal((await request("/api/plans")).data.length, 1);
    assert.deepEqual((await request(`/api/plans/${p.id}`)).data, p);
    const exercises = p.days.flatMap((d) =>
        d.exercises.map((e) => ({ id: e.id, exerciseId: e.exerciseId })),
    );
    exercises[3].exerciseId = 3;
    const updated = await request(`/api/plans/${p.id}`, "PUT", { exercises });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.days[0].exercises[3].exerciseId, 3);
    assert.equal(
        (await request(`/api/plans/${p.id}`, "PUT", { exercises: [] })).status,
        400,
    );
    assert.equal((await request("/api/plans/99999")).status, 404);
});
test("HTTP: Challenge und Ergebnis", async () => {
    const c = await request("/api/challenges/current");
    assert.equal(c.status, 200);
    const path = `/api/challenges/${c.data.id}/results`;
    assert.equal(
        (
            await request(path, "POST", {
                weekStart: c.data.weekStart,
                rounds: 2,
            })
        ).status,
        201,
    );
    assert.equal((await request(path)).data[0].rounds, 2);
    assert.equal(
        (
            await request(path, "POST", {
                weekStart: c.data.weekStart,
                rounds: -1,
            })
        ).status,
        400,
    );
    assert.equal(
        (await request(path, "POST", { weekStart: "1900-01-01", rounds: 1 }))
            .status,
        409,
    );
    assert.equal((await request("/api/unknown")).status, 404);
});
