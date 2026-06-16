import express from "express";
import pgClient from "../db.js";

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pgClient.query(
      "SELECT * FROM users WHERE email = $1 AND password = $2",
      [email, password]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  const { email, password, role, username, firstName, lastName, grade } = req.body;
  try {
    const exists = await pgClient.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (exists.rows.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }
    const result = await pgClient.query(
      "INSERT INTO users (email, password, role, username, first_name, last_name, grade) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
      [email, password, role || "student", username || "", firstName || "", lastName || "", grade || null]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
