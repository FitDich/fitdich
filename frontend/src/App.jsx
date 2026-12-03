import { useState, useEffect } from "react";

export default function App() {
    const [backendStatus, setBackendStatus] = useState("Verbindung wird geprüft...");

    useEffect(() => {
        async function checkBackend() {
            try {
                const response = await fetch("/api/health");

                if (!response.ok) {
                    throw new Error("HTTP error: " + response.status);
                }

                const data = await response.json();

                setBackendStatus(data.status);
            } catch (error) {
                console.error(error);
                setBackendStatus("Backend nicht erreichbar");
            }
        }

        checkBackend();
    }, []);

    return (
        <main>
            <h1>FitDich</h1>
            <p>Wissenschaft statt Broscience</p>
            <p>Backend-Status: {backendStatus}</p>
        </main>
    );
}