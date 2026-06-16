import express from "express";
import pgClient from "../db.js";

const router = express.Router();

// POST submit quiz attempt + award stars
router.post("/", async (req, res) => {
  const { student_id, quiz_id, score, total_questions } = req.body;
  const stars_earned = score;
  try {
    const attempt = await pgClient.query(
      "INSERT INTO quiz_attempts (student_id, quiz_id, score, total_questions, stars_earned) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [student_id, quiz_id, score, total_questions, stars_earned]
    );

    const updatedUser = await pgClient.query(
      "UPDATE users SET stars = stars + $1 WHERE id = $2 RETURNING *",
      [stars_earned, student_id]
    );

    res.status(201).json({ attempt: attempt.rows[0], user: updatedUser.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET all attempts for a student
router.get("/:studentId", async (req, res) => {
  try {
    const result = await pgClient.query(
      "SELECT a.*, q.title as quiz_title FROM quiz_attempts a LEFT JOIN quizzes q ON a.quiz_id = q.id WHERE a.student_id = $1 ORDER BY a.attempted_at DESC",
      [req.params.studentId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
