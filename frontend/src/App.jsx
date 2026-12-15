import { BrowserRouter, Routes, Route } from "react-router";

import Navigation from "./components/Navigation.jsx";

import HomePage from "./pages/HomePage.jsx";
import PlannerPage from "./pages/PlannerPage.jsx";
import ExercisesPage from "./pages/ExercisesPage.jsx";
import PlansPage from "./pages/PlansPage.jsx";
import ChallengePage from "./pages/ChallengePage.jsx";

import "./styles/global.css";

/**
 * Wurzel-Komponente: Router, Navigation und die Zuordnung URL → Seite.
 * Nur die Seite, deren path zur aktuellen URL passt, wird gerendert.
 * @returns {JSX.Element}
 */
export default function App() {
    return (
        <BrowserRouter>
            <Navigation />

            <main className="app-content">
                <Routes>
                    <Route path="/" element={<HomePage />} />

                    <Route path="/planner" element={<PlannerPage />} />

                    <Route path="/exercises" element={<ExercisesPage />} />

                    <Route path="/plans" element={<PlansPage />} />

                    <Route path="/challenge" element={<ChallengePage />} />

                    <Route path="*" element={<h1>Seite nicht gefunden</h1>} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}
