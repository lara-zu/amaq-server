import express from "express";
import pgClient from "../db.js";

const router = express.Router();

// GET profile by user ID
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

// PUT update avatar config
router.put("/:id", async (req, res) => {
  const { avatar_config } = req.body;
  try {
    const result = await pgClient.query(
      "UPDATE users SET avatar_config = $1 WHERE id = $2 RETURNING *",
      [avatar_config, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST buy avatar item — deduct stars
router.post("/buy", async (req, res) => {
  const { user_id, item_cost } = req.body;
  try {
    const userResult = await pgClient.query("SELECT stars FROM users WHERE id = $1", [user_id]);
    const currentStars = userResult.rows[0].stars;

    if (currentStars < item_cost) {
      return res.status(400).json({ message: "Not enough stars" });
    }

    const updated = await pgClient.query(
      "UPDATE users SET stars = stars - $1 WHERE id = $2 RETURNING *",
      [item_cost, user_id]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
