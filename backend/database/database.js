import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { seedExerciseDescriptions } from "./exerciseDescriptions.js";
import { createFeatureTables } from "./schema.js";
import { seedChallenges } from "./seedChallenges.js";
import { seedExercises } from "./seedExercises.js";

// Datenbankverzeichnis erstellen
const dataDirectory = new URL("./data/", import.meta.url);

mkdirSync(dataDirectory, { recursive: true });

// Datenbank öffnen oder erstellen
const databasePath = new URL("fitdich.sqlite", dataDirectory);

export const db = new DatabaseSync(process.env.FITDICH_DB_PATH || databasePath);

// Fremdschlüsselprüfung aktivieren
db.exec("PRAGMA foreign_keys = ON");

// Übungstabelle erstellen
db.exec(`
    CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        category TEXT NOT NULL CHECK (category IN ('GYM', 'AMRAP')),
        muscle_group TEXT,
        equivalence_group TEXT,
        is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
        description TEXT,

        CHECK (
            (
                category = 'GYM'
                AND muscle_group IS NOT NULL
                AND equivalence_group IS NOT NULL
            )
            OR
            (
                category = 'AMRAP'
                AND equivalence_group IS NULL
                AND is_default = 0
            )
        )
    );

    CREATE UNIQUE INDEX IF NOT EXISTS unique_default_exercise
    ON exercises (equivalence_group)
    WHERE category = 'GYM' AND is_default = 1;

`);

seedExercises(db);
seedExerciseDescriptions(db);
createFeatureTables(db);
seedChallenges(db);
