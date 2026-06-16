import express from "express";
import pgClient from "../db.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// GET all users (teacher only)
router.get("/", adminAuth, async (req, res) => {
  try {
    const result = await pgClient.query("SELECT * FROM users ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET single user
router.get("/:id", async (req, res) => {
  try {
    const result = await pgClient.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT update user (stars, avatar_config)
router.put("/:id", async (req, res) => {
  const { stars, avatar_config, username } = req.body;
  try {
    const result = await pgClient.query(
      "UPDATE users SET stars = COALESCE($1, stars), avatar_config = COALESCE($2, avatar_config), username = COALESCE($3, username) WHERE id = $4 RETURNING *",
      [stars, avatar_config, username, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE user (teacher only)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const result = await pgClient.query("DELETE FROM users WHERE id = $1 RETURNING *", [req.params.id]);
    res.json({ message: "User deleted", user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
