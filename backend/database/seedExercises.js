import { transaction } from "./transaction.js";

// Eigene kurze Beschreibungen, direkt mit stabiler Übungs-ID verknüpft.
const exercises = [
    // Brust
    [
        1,
        "Bankdrücken",
        "Brust",
        "Brust_1",
        1,
        "Langhantel auf der Flachbank kontrolliert von der Brust nach oben drücken.",
    ],
    [
        2,
        "Brustpresse",
        "Brust",
        "Brust_1",
        0,
        "Die Griffe der Brustpresse kontrolliert nach vorne drücken.",
    ],
    [
        3,
        "Kurzhantel-Bankdrücken",
        "Brust",
        "Brust_1",
        0,
        "Zwei Kurzhanteln auf der Flachbank nach oben drücken.",
    ],

    [
        4,
        "Schrägbankdrücken",
        "Brust",
        "Brust_2",
        1,
        "Langhantel auf einer Schrägbank nach oben drücken.",
    ],
    [
        5,
        "Kurzhantel-Schrägbankdrücken",
        "Brust",
        "Brust_2",
        0,
        "Kurzhanteln auf einer Schrägbank nach oben drücken.",
    ],

    [
        6,
        "Butterfly",
        "Brust",
        "Brust_3",
        1,
        "Die Arme an der Butterfly-Maschine vor dem Oberkörper zusammenführen.",
    ],
    [
        7,
        "Kabelzug (Brust-Flys)",
        "Brust",
        "Brust_3",
        0,
        "Die Arme am Kabelzug vor dem Oberkörper zusammenführen.",
    ],

    // Rücken
    [
        8,
        "Latzug",
        "Rücken",
        "Rücken_1",
        1,
        "Die Griffstange am Latzug kontrolliert zur oberen Brust ziehen.",
    ],
    [
        9,
        "Langhantelrudern Untergriff",
        "Rücken",
        "Rücken_1",
        0,
        "Die Langhantel im Untergriff in vorgebeugter Haltung zum Rumpf ziehen.",
    ],
    [
        10,
        "Klimmzüge",
        "Rücken",
        "Rücken_1",
        0,
        "Den Körper an einer Klimmzugstange nach oben ziehen.",
    ],

    [
        11,
        "Rudermaschine enger Griff",
        "Rücken",
        "Rücken_2",
        1,
        "Den engen Griff der Rudermaschine kontrolliert zum Rumpf ziehen.",
    ],
    [
        12,
        "Langhantelrudern Obergriff",
        "Rücken",
        "Rücken_2",
        0,
        "Die Langhantel im Obergriff in vorgebeugter Haltung zum Rumpf ziehen.",
    ],

    [
        13,
        "Einarmiges Kurzhantelrudern",
        "Rücken",
        "Rücken_3",
        1,
        "Eine Kurzhantel mit abgestütztem Oberkörper zum Rumpf ziehen.",
    ],
    [
        14,
        "Einarmiges Kabelrudern",
        "Rücken",
        "Rücken_3",
        0,
        "Den Kabelgriff mit einem Arm kontrolliert zum Rumpf ziehen.",
    ],

    [
        15,
        "Reverse Butterfly",
        "Rücken",
        "Rücken_4",
        1,
        "Die Arme an der Reverse-Butterfly-Maschine nach hinten öffnen.",
    ],
    [
        16,
        "Facepulls",
        "Rücken",
        "Rücken_4",
        0,
        "Ein Seil am Kabelzug kontrolliert in Richtung Gesicht ziehen.",
    ],

    // Beine
    [
        17,
        "Kniebeuge",
        "Beine",
        "Beine_1",
        1,
        "Aus dem Stand Knie und Hüfte beugen und kontrolliert wieder aufrichten.",
    ],
    [
        18,
        "Beinpresse",
        "Beine",
        "Beine_1",
        0,
        "Die Plattform der Beinpresse über Knie- und Hüftstreckung wegdrücken.",
    ],

    [
        19,
        "Kreuzheben",
        "Beine",
        "Beine_2",
        1,
        "Eine Langhantel vom Boden über Hüft- und Kniestreckung anheben.",
    ],
    [
        20,
        "Hip Thrusts",
        "Beine",
        "Beine_2",
        0,
        "Mit abgestütztem Oberkörper die Hüfte gegen einen Widerstand strecken.",
    ],
    [
        21,
        "Rumänisches Kreuzheben",
        "Beine",
        "Beine_2",
        0,
        "Die Hüfte bei leicht gebeugten Knien nach hinten führen und wieder strecken.",
    ],

    [
        22,
        "Beinstrecker",
        "Beine",
        "Beine_3",
        1,
        "Am Beinstrecker das Knie gegen den Widerstand strecken.",
    ],
    [
        23,
        "Beinbeuger",
        "Beine",
        "Beine_4",
        1,
        "Am Beinbeuger das Knie gegen den Widerstand beugen.",
    ],
    [
        24,
        "Wadenheben",
        "Beine",
        "Beine_5",
        1,
        "Die Fersen durch Streckung im Sprunggelenk anheben.",
    ],

    // Schulter
    [
        25,
        "Militärdrücken",
        "Schulter",
        "Schulter_1",
        1,
        "Eine Langhantel aus Schulterhöhe kontrolliert über den Kopf drücken.",
    ],
    [
        26,
        "Schulterdrücken",
        "Schulter",
        "Schulter_1",
        0,
        "Einen Widerstand aus Schulterhöhe kontrolliert über den Kopf drücken.",
    ],
    [
        27,
        "Seitheben",
        "Schulter",
        "Schulter_2",
        1,
        "Die Arme seitlich kontrolliert anheben und wieder absenken.",
    ],

    // Bizeps
    [
        28,
        "Kurzhantel-Bizepscurls",
        "Bizeps",
        "Bizeps_1",
        1,
        "Die Ellenbogen mit Kurzhanteln kontrolliert beugen.",
    ],
    [
        29,
        "Kabel-Bizepscurls",
        "Bizeps",
        "Bizeps_1",
        0,
        "Die Ellenbogen gegen den Widerstand des Kabelzugs beugen.",
    ],

    // Trizeps
    [
        30,
        "Trizepsdrücken mit Stange",
        "Trizeps",
        "Trizeps_1",
        1,
        "Die Ellenbogen am Kabelzug mit Stangengriff strecken.",
    ],
    [
        31,
        "Trizepsdrücken mit Seil",
        "Trizeps",
        "Trizeps_1",
        0,
        "Die Ellenbogen am Kabelzug mit Seilgriff strecken.",
    ],

    // Core
    [
        32,
        "Beineheben",
        "Core",
        "Core_1",
        1,
        "Die Beine aus einer stabilen Ausgangsposition kontrolliert anheben.",
    ],
    [
        33,
        "Sit-ups",
        "Core",
        "Core_1",
        0,
        "Den Oberkörper aus der Rückenlage kontrolliert aufrichten.",
    ],
    [
        34,
        "Hyperextensions",
        "Core",
        "Core_2",
        1,
        "Den Oberkörper auf einer Rückenstreckerbank kontrolliert anheben.",
    ],
];

/**
 * Fügt die 34 Gym-Übungen (IDs 1–34) als Stammdaten ein.
 * Wiederholbar: ON CONFLICT(id) überschreibt nichts außer einer fehlenden Beschreibung.
 * Feste IDs halten gespeicherte Pläne gültig (exerciseId 19 ist immer Kreuzheben).
 * @param {import("node:sqlite").DatabaseSync} db
 */
export function seedExercises(db) {
    const insert = db.prepare(`
        INSERT INTO exercises (
            id,
            name,
            category,
            muscle_group,
            equivalence_group,
            is_default,
            description
        )
        VALUES (?, ?, 'GYM', ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET description = excluded.description
        WHERE exercises.category = 'GYM' AND exercises.description IS NULL
    `);

    transaction(db, () => {
        for (const exercise of exercises) {
            insert.run(...exercise);
        }
    });
}
