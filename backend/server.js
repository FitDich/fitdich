import express from "express";

const app = express();
const PORT = 3000;
const HOST = "127.0.0.1";

// Health-Endpunkt
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        application: "FitDich"
    });
});

// Server starten
app.listen(PORT, HOST, () => {
    console.log(`FitDich backend running on http://${HOST}:${PORT}`);
});