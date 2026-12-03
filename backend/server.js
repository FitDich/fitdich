import express from "express";
import { findAllGymExercises } from "./repositories/exerciseRepository.js";
import { generateTrainingPlan, ValidationError } from "./services/trainingPlanService.js";

const app = express();
app.use(express.json());
const PORT = 3000;
const HOST = "127.0.0.1";

// Health-Endpunkt
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        application: "FitDich"
    });
});

// Übungskatalog abrufen
app.get("/api/exercises", (req, res) => {
    try {
        const exercises = findAllGymExercises();

        res.status(200).json(exercises);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Übungen konnten nicht geladen werden."
        });
    }
});

app.post("/api/plans/generate", (req, res) => {
    try {
        const exercises = findAllGymExercises();

        const plan = generateTrainingPlan(
            req.body,
            exercises
        );

        res.status(200).json(plan);

    } catch (error) {
        if (error instanceof ValidationError) {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Trainingsplan konnte nicht erstellt werden."
        });
    }
});

// Server starten
app.listen(PORT, HOST, () => {
    console.log(`FitDich backend running on http://${HOST}:${PORT}`);
});