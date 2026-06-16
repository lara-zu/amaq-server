import express from "express";
import pgClient from "../db.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// GET all lessons
router.get("/", async (req, res) => {
  try {
    const result = await pgClient.query(
      "SELECT l.*, u.username as teacher_name FROM lessons l LEFT JOIN users u ON l.teacher_id = u.id ORDER BY l.created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET lesson by ID
router.get("/:id", async (req, res) => {
  try {
    const result = await pgClient.query(
      "SELECT l.*, q.id as quiz_id, q.title as quiz_title FROM lessons l LEFT JOIN quizzes q ON q.lesson_id = l.id WHERE l.id = $1",
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: "Lesson not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST create lesson (teacher only)
router.post("/", adminAuth, async (req, res) => {
  const { title, description, youtube_url, youtube_thumbnail, youtube_title, teacher_id } = req.body;
  try {
    const result = await pgClient.query(
      "INSERT INTO lessons (title, description, youtube_url, youtube_thumbnail, youtube_title, teacher_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [title, description, youtube_url, youtube_thumbnail || "", youtube_title || "", teacher_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE lesson (teacher only)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const result = await pgClient.query("DELETE FROM lessons WHERE id = $1 RETURNING *", [req.params.id]);
    res.json({ message: "Lesson deleted", lesson: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
