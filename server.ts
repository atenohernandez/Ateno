import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("gym.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    sets TEXT,
    reps TEXT,
    UNIQUE(date, exercise_id)
  );
  
  CREATE TABLE IF NOT EXISTS user_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    level TEXT DEFAULT 'beginner',
    theme TEXT DEFAULT 'dark'
  );

  INSERT OR IGNORE INTO user_profile (id, level, theme) VALUES (1, 'beginner', 'dark');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/profile", (req, res) => {
    const profile = db.prepare("SELECT * FROM user_profile WHERE id = 1").get();
    res.json(profile);
  });

  app.post("/api/profile", (req, res) => {
    const { level, theme } = req.body;
    db.prepare("UPDATE user_profile SET level = ?, theme = ? WHERE id = 1").run(level, theme);
    res.json({ success: true });
  });

  app.get("/api/progress/:date", (req, res) => {
    const { date } = req.params;
    const progress = db.prepare("SELECT * FROM progress WHERE date = ?").all(date);
    res.json(progress);
  });

  app.post("/api/progress", (req, res) => {
    const { date, exercise_id, completed } = req.body;
    db.prepare(`
      INSERT INTO progress (date, exercise_id, completed)
      VALUES (?, ?, ?)
      ON CONFLICT(date, exercise_id) DO UPDATE SET completed = excluded.completed
    `).run(date, exercise_id, completed ? 1 : 0);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
