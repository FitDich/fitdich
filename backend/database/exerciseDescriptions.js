// Eigene kurze Beschreibungen; keine übernommenen Lehrbuchtexte.
const descriptions = [
    'Langhantel auf der Flachbank kontrolliert von der Brust nach oben drücken.',
    'Die Griffe der Brustpresse kontrolliert nach vorne drücken.',
    'Zwei Kurzhanteln auf der Flachbank nach oben drücken.',
    'Langhantel auf einer Schrägbank nach oben drücken.',
    'Kurzhanteln auf einer Schrägbank nach oben drücken.',
    'Die Arme an der Butterfly-Maschine vor dem Oberkörper zusammenführen.',
    'Die Arme am Kabelzug vor dem Oberkörper zusammenführen.',
    'Die Griffstange am Latzug kontrolliert zur oberen Brust ziehen.',
    'Die Langhantel im Untergriff in vorgebeugter Haltung zum Rumpf ziehen.',
    'Den Körper an einer Klimmzugstange nach oben ziehen.',
    'Den engen Griff der Rudermaschine kontrolliert zum Rumpf ziehen.',
    'Die Langhantel im Obergriff in vorgebeugter Haltung zum Rumpf ziehen.',
    'Eine Kurzhantel mit abgestütztem Oberkörper zum Rumpf ziehen.',
    'Den Kabelgriff mit einem Arm kontrolliert zum Rumpf ziehen.',
    'Die Arme an der Reverse-Butterfly-Maschine nach hinten öffnen.',
    'Ein Seil am Kabelzug kontrolliert in Richtung Gesicht ziehen.',
    'Aus dem Stand Knie und Hüfte beugen und kontrolliert wieder aufrichten.',
    'Die Plattform der Beinpresse über Knie- und Hüftstreckung wegdrücken.',
    'Eine Langhantel vom Boden über Hüft- und Kniestreckung anheben.',
    'Mit abgestütztem Oberkörper die Hüfte gegen einen Widerstand strecken.',
    'Die Hüfte bei leicht gebeugten Knien nach hinten führen und wieder strecken.',
    'Am Beinstrecker das Knie gegen den Widerstand strecken.',
    'Am Beinbeuger das Knie gegen den Widerstand beugen.',
    'Die Fersen durch Streckung im Sprunggelenk anheben.',
    'Eine Langhantel aus Schulterhöhe kontrolliert über den Kopf drücken.',
    'Einen Widerstand aus Schulterhöhe kontrolliert über den Kopf drücken.',
    'Die Arme seitlich kontrolliert anheben und wieder absenken.',
    'Die Ellenbogen mit Kurzhanteln kontrolliert beugen.',
    'Die Ellenbogen gegen den Widerstand des Kabelzugs beugen.',
    'Die Ellenbogen am Kabelzug mit Stangengriff strecken.',
    'Die Ellenbogen am Kabelzug mit Seilgriff strecken.',
    'Die Beine aus einer stabilen Ausgangsposition kontrolliert anheben.',
    'Den Oberkörper aus der Rückenlage kontrolliert aufrichten.',
    'Den Oberkörper auf einer Rückenstreckerbank kontrolliert anheben.'
];
export function seedExerciseDescriptions(db) {
    const update = db.prepare("UPDATE exercises SET description=? WHERE id=? AND category='GYM' AND description IS NULL");
    db.exec('BEGIN');
    try { descriptions.forEach((text,i) => update.run(text,i+1)); db.exec('COMMIT'); }
    catch(e) { db.exec('ROLLBACK'); throw e; }
}
