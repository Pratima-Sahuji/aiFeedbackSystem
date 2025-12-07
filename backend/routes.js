const express = require("express");
const router = express.Router();
const pool = require("./db");
const getAIReviewOutputs = require('./utils/aiHelper.js').getAIReviewOutputs;

// POST /submit-review
router.post("/submit-review", async (req, res) => {
  try {
    const { rating, review } = req.body;
    if (!rating || !review) return res.status(400).json({ error: "rating and review required" });

    const aiData = await getAIReviewOutputs(review);

    console.log("AI DATA:", aiData); 

    const insertQuery = `
      INSERT INTO reviews (rating, review, ai_response, summary, recommended_action)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [rating, review, aiData.aiResponse, aiData.summary, aiData.recommendedAction];
    const result = await pool.query(insertQuery, values);
    const inserted = result.rows[0];

    res.json({ message: "submitted", review: inserted });

  } catch (err) {
    console.error("submit-review error:", err);
    res.status(500).json({ error: "server error" });
  }
});

// GET /all-reviews?rating=&sort=&order=&limit=&offset=&q=
router.get("/all-reviews", async (req, res) => {
  try {
    const { rating, sort = "created_at", order = "desc", limit = 100, offset = 0, q } = req.query;

    const allowedSort = ["created_at", "rating"];
    const sortCol = allowedSort.includes(sort) ? sort : "created_at";
    const orderDir = order.toLowerCase() === "asc" ? "asc" : "desc";

    let baseQuery = "SELECT * FROM reviews";
    const params = [];
    const where = [];

    if (rating && Number.isInteger(Number(rating))) {
      params.push(Number(rating));
      where.push(`rating = $${params.length}`);
    }

    if (q && q.trim()) {
      params.push(`%${q.trim()}%`);
      where.push(`review ILIKE $${params.length}`);
    }

    if (where.length) baseQuery += " WHERE " + where.join(" AND ");

    baseQuery += ` ORDER BY ${sortCol} ${orderDir} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(Number(limit));
    params.push(Number(offset));

    const result = await pool.query(baseQuery, params);
    res.json(result.rows);

  } catch (err) {
    console.error("all-reviews error:", err);
    res.status(500).json({ error: "server error" });
  }
});

// GET /analytics
router.get("/analytics", async (req, res) => {
  try {
    const totalRes = await pool.query("SELECT COUNT(*)::int AS total FROM reviews");
    const avgRes = await pool.query("SELECT COALESCE(ROUND(AVG(rating)::numeric,1),0) AS avg_rating FROM reviews");
    const counts = await pool.query("SELECT rating, COUNT(*)::int as count FROM reviews GROUP BY rating ORDER BY rating DESC");

    res.json({
      total: totalRes.rows[0].total,
      avgRating: avgRes.rows[0].avg_rating,
      counts: counts.rows
    });
  } catch (err) {
    console.error("analytics error:", err);
    res.status(500).json({ error: "server error" });
  }
});

module.exports = router;
