const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");
const initDatabase = require("./init");
require("dotenv").config();

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log("Query params:", req.query);
  console.log("Body params:", req.body);
  next();
});

// GET /api/tasks
// Returns schools and needs together in one list
app.get("/api/tasks", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, title, completed, created_at FROM tasks ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error loading catalog:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/tasks
// Creates a new task
app.post("/api/tasks", async (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO tasks (title) VALUES (?)`, [title]
    );
    res.status(201).json({ id: result.insertId, title });
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query(`DELETE FROM tasks WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/tasks/:id/toggle", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(`SELECT completed FROM tasks WHERE id = ?`, [id]);  
    if (rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }
    const currentStatus = rows[0].completed;
    
    const newStatus = !currentStatus;
    await db.query(`UPDATE tasks SET completed = ? WHERE id = ?`, [newStatus, id]);
    res.json({ id, completed: newStatus });
  } catch (error) {
    console.error("Error toggling task status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
};

initDatabase(dbConfig).then(() => {
  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
  });
}).catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
