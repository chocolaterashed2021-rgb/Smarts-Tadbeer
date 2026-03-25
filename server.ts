import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.VERCEL ? path.join("/tmp", "insaf.db") : "insaf.db";
const db = new Database(dbPath);

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS grievances (
    id TEXT PRIMARY KEY,
    employee_name TEXT,
    employee_id TEXT,
    department TEXT,
    grievance_type TEXT,
    description TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    analysis TEXT,
    recommendation TEXT
  );
`);

const app = express();

async function startServer() {
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/grievances", (req, res) => {
    const grievances = db.prepare("SELECT * FROM grievances ORDER BY created_at DESC").all();
    res.json(grievances);
  });

  app.get("/api/grievances/:id", (req, res) => {
    const grievance = db.prepare("SELECT * FROM grievances WHERE id = ?").get(req.params.id);
    if (!grievance) return res.status(404).json({ error: "Not found" });
    res.json(grievance);
  });

  app.post("/api/grievances", (req, res) => {
    const { id, employee_name, employee_id, department, grievance_type, description, analysis, recommendation } = req.body;
    const stmt = db.prepare(`
      INSERT INTO grievances (id, employee_name, employee_id, department, grievance_type, description, analysis, recommendation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, employee_name, employee_id, department, grievance_type, description, analysis, recommendation);
    res.status(201).json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }
}

startServer();

export default app;
