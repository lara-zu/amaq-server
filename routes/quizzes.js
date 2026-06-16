import express from "express";
import pgClient from "../db.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// GET all quizzes — filter by grade if provided
router.get("/", async (req, res) => {
  const { grade } = req.query;
  try {
    let query = "SELECT q.*, l.title as lesson_title, COUNT(qs.id)::int as question_count FROM quizzes q LEFT JOIN lessons l ON q.lesson_id = l.id LEFT JOIN questions qs ON qs.quiz_id = q.id";
    let params = [];
    if (grade) {
      query += " WHERE q.grade = $1";
      params = [grade];
    }
    query += " GROUP BY q.id, l.title ORDER BY q.created_at DESC";
    const result = await pgClient.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET quiz by ID with questions
router.get("/:id", async (req, res) => {
  try {
    const quizResult = await pgClient.query("SELECT * FROM quizzes WHERE id = $1", [req.params.id]);
    if (quizResult.rows.length === 0) return res.status(404).json({ message: "Quiz not found" });
    const questionsResult = await pgClient.query("SELECT * FROM questions WHERE quiz_id = $1", [req.params.id]);
    res.json({ ...quizResult.rows[0], questions: questionsResult.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST create quiz with questions (teacher only)
router.post("/", adminAuth, async (req, res) => {
  const { title, lesson_id, teacher_id, stars_reward, questions, grade } = req.body;
  try {
    const actualStars = questions && questions.length > 0 ? questions.length : (stars_reward || 5);
    const quizResult = await pgClient.query(
      "INSERT INTO quizzes (title, lesson_id, teacher_id, stars_reward, grade) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [title, lesson_id, teacher_id, actualStars, grade || 5]
    );
    const quiz = quizResult.rows[0];
    if (questions && questions.length > 0) {
      for (const q of questions) {
        await pgClient.query(
          "INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES ($1, $2, $3, $4, $5, $6, $7)",
          [quiz.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option]
        );
      }
    }
    res.status(201).json(quiz);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT update quiz (teacher only)
router.put("/:id", adminAuth, async (req, res) => {
  const { title, lesson_id, grade, questions } = req.body;
  try {
    const actualStars = questions && questions.length > 0 ? questions.length : undefined;
    const result = await pgClient.query(
      "UPDATE quizzes SET title = $1, lesson_id = $2, grade = $3" + (actualStars !== undefined ? ", stars_reward = $5" : "") + " WHERE id = $4 RETURNING *",
      actualStars !== undefined
        ? [title, lesson_id, grade || 5, req.params.id, actualStars]
        : [title, lesson_id, grade || 5, req.params.id]
    );
    if (questions && questions.length > 0) {
      await pgClient.query("DELETE FROM questions WHERE quiz_id = $1", [req.params.id]);
      for (const q of questions) {
        await pgClient.query(
          "INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES ($1, $2, $3, $4, $5, $6, $7)",
          [req.params.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option]
        );
      }
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE quiz (teacher only)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    await pgClient.query("DELETE FROM questions WHERE quiz_id = $1", [req.params.id]);
    const result = await pgClient.query("DELETE FROM quizzes WHERE id = $1 RETURNING *", [req.params.id]);
    res.json({ message: "Quiz deleted", quiz: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
