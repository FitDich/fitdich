import { Link } from "react-router";

export default function HomePage() {
    return (
        <section className="home-page">
            <header className="home-hero">
                <img
                    className="home-hero-image"
                    src="/hero-fitness.webp"
                    alt=""
                />

                <div className="home-hero-content">
                    <h1>FitDich</h1>
                    <h2>Wissenschaft statt Broscience.</h2>

                    <p>
                        Erstelle einen regelbasierten Trainingsplan,
                        der zu deinem Fitnesslevel, deinem Trainingsziel
                        und deinen verfügbaren Trainingstagen passt.
                    </p>

                    <Link to="/planner" className="primary-button">
                        Trainingsplan erstellen
                    </Link>
                </div>
            </header>

            <section className="home-features">
                <article className="feature-card">
                    <h2>Trainingsplanung</h2>

                    <p>
                        Erstelle deinen persönlichen Trainingsplan
                        auf Grundlage festgelegter Trainingsregeln
                        und erfahre, warum dein Plan so aufgebaut ist.
                    </p>

                    <Link to="/planner">
                        Zur Trainingsplanung
                    </Link>
                </article>

                <article className="feature-card">
                    <h2>Übungsbibliothek</h2>

                    <p>
                        Entdecke verschiedene Fitnessübungen
                        und filtere sie nach Muskelgruppen.
                    </p>

                    <Link to="/exercises">
                        Zur Übungsbibliothek
                    </Link>
                </article>

                <article className="feature-card">
                    <h2>AMRAP-Challenge</h2>

                    <p>
                        Stelle dich einer wöchentlichen
                        Fitness-Challenge und vergleiche deine
                        Ergebnisse privat mit deinen Freunden.
                    </p>

                    <Link to="/challenge">
                        Zur Challenge
                    </Link>
                </article>
            </section>

            <section className="home-information">
                <h2>Wie funktioniert FitDich?</h2>

                <ol>
                    <li>Wähle dein Fitnesslevel.</li>
                    <li>Wähle deine verfügbaren Trainingstage.</li>
                    <li>Lege dein Trainingsziel fest.</li>
                    <li>Erstelle deinen Trainingsplan.</li>
                </ol>

                <p>
                    FitDich verwendet ein vereinfachtes,
                    regelbasiertes Trainingsmodell für das
                    Training im Fitnessstudio.
                </p>
            </section>
        </section>
    );
}