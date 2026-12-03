import { NavLink } from "react-router";

export default function Navigation() {
    return (
        <nav className="navigation" aria-label="Hauptnavigation">
            <NavLink to="/" end className="navigation-brand">
                FitDich
            </NavLink>

            <div className="navigation-links">
                <NavLink to="/" end>
                    Startseite
                </NavLink>

                <NavLink to="/planner">
                    Trainingsplanung
                </NavLink>

                <NavLink to="/exercises">
                    Übungsbibliothek
                </NavLink>

                <NavLink to="/plans">
                    Meine Trainingspläne
                </NavLink>

                <NavLink to="/challenge">
                    Challenge
                </NavLink>
            </div>
        </nav>
    );
}