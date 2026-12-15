require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "16kb" }));

const publicFiles = [
    "index.html",
    "style.css",
    "script.js",
    "logo.png"
];

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

publicFiles.forEach(file => {
    app.get("/" + file, (req, res) => {
        res.sendFile(path.join(__dirname, file));
    });
});

app.get("/api/status", (req, res) => {
    res.json({
        status: "online",
        app: "LifeBuddy AI"
    });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log("LifeBuddy AI Server Running");
    console.log("http://localhost:3000");
});
app.post("/api/chat", express.json(), (req, res) => {
    const message = req.body.message;

    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({
            error: "Please enter a message."
        });
    }

    res.json({
        reply: "LifeBuddy AI backend connected successfully!"
    });
});