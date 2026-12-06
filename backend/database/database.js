import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { createSchema } from "./schema.js";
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

createSchema(db);
seedExercises(db);
seedChallenges(db);
