import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
    findAllGymExercises,
    findAlternatives,
} from "./repositories/exerciseRepository.js";
import { generateTrainingPlan } from "./services/trainingPlanService.js";
import { listPlans } from "./repositories/trainingPlanRepository.js";
import {
    createPlan,
    requirePlan,
    changePlan,
} from "./services/planPersistenceService.js";
import {
    currentChallenge,
    challengeResults,
    recordResult,
} from "./services/challengeService.js";
import { getDailyQuote } from "./services/quoteService.js";
import { HttpError, ValidationError, parseId } from "./services/errors.js";

export const app = express();
app.use(express.json());
app.get("/api/health", (req, res) =>
    res.json({ status: "ok", application: "FitDich" }),
);
app.get("/api/exercises", (req, res) => res.json(findAllGymExercises()));
app.get("/api/exercises/:id/alternatives", (req, res) => {
    const alternatives = findAlternatives(parseId(req.params.id));
    if (!alternatives) throw new HttpError(404, "Übung nicht gefunden.");
    res.json(alternatives);
});
app.post("/api/plans/generate", (req, res) =>
    res.json(generateTrainingPlan(req.body, findAllGymExercises())),
);
app.get("/api/plans", (req, res) => res.json(listPlans()));
app.post("/api/plans", (req, res) =>
    res.status(201).json(createPlan(req.body)),
);
app.get("/api/plans/:id", (req, res) =>
    res.json(requirePlan(parseId(req.params.id))),
);
app.put("/api/plans/:id", (req, res) =>
    res.json(changePlan(parseId(req.params.id), req.body)),
);
app.get("/api/challenges/current", (req, res) => res.json(currentChallenge()));
app.get("/api/challenges/:id/results", (req, res) =>
    res.json(challengeResults(parseId(req.params.id))),
);
app.post("/api/challenges/:id/results", (req, res) =>
    res.status(201).json(recordResult(parseId(req.params.id), req.body)),
);

app.get("/api/quote", async (req, res) => res.json(await getDailyQuote()));

// API-Fehler dürfen nie den SPA-Fallback auslösen.
app.use("/api", (req, res) =>
    res.status(404).json({ message: "API-Endpunkt nicht gefunden." }),
);
const dist = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
if (existsSync(dist + "index.html")) {
    app.use(express.static(dist));
    app.get("/{*path}", (req, res) => res.sendFile(dist + "index.html"));
}
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof ValidationError)
        return res.status(400).json({ message: error.message });
    if (error instanceof HttpError)
        return res.status(error.status).json({ message: error.message });
    if (error.type === "entity.parse.failed")
        return res.status(400).json({ message: "Ungültiges JSON." });
    if (error.status === 413)
        return res.status(413).json({ message: "Anfrage zu groß." });
    console.error(error);
    res.status(500).json({ message: "Ein interner Fehler ist aufgetreten." });
});
// Import in Integrationstests startet keinen Server.
const port = Number(process.env.PORT) || 3000;
const host = process.env.PORT ? "0.0.0.0" : "127.0.0.1";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    app.listen(port, host, () =>
        console.log(`FitDich backend running on http://${host}:${port}`),
    );
}
