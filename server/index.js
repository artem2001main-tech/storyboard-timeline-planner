import express from "express";
import cors from "cors";
import { pool } from "./db.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

const ALLOWED_STAGES = new Set(["intro", "main", "outro"]);

app.get("/api/scenes", async (req, res) => {
  try {
    const stage = typeof req.query.stage === "string" ? req.query.stage.trim() : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const conditions = [];
    const params = [];

    if (stage && ALLOWED_STAGES.has(stage)) {
      params.push(stage);
      conditions.push(`stage = $${params.length}`);
    }

    if (q) {
      params.push(`%${q}%`);
      conditions.push(`(title ILIKE $${params.length} OR notes ILIKE $${params.length})`);
    }

    params.push(limit);
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `
      SELECT id, project_id, title, stage, timecode, shot_type, notes, created_at
      FROM scenes
      ${whereSql}
      ORDER BY id ASC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Database query error", details: err.message });
  }
});

app.post("/api/scenes", async (req, res) => {
  try {
    const { project_id = 1, title, stage, timecode, shot_type, notes = "" } = req.body ?? {};

    if (!title || !ALLOWED_STAGES.has(stage) || !timecode || !shot_type) {
      return res.status(400).json({ error: "Invalid scene fields" });
    }

    const { rows } = await pool.query(
      `INSERT INTO scenes (project_id, title, stage, timecode, shot_type, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, project_id, title, stage, timecode, shot_type, notes, created_at`,
      [Number(project_id), String(title).trim(), stage, String(timecode).trim(), String(shot_type).trim(), String(notes)]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: "Failed to create scene", details: err.message });
  }
});

app.patch("/api/scenes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, stage, timecode, shot_type, notes } = req.body ?? {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid scene id" });
    }

    const { rows } = await pool.query(
      `UPDATE scenes
       SET
         title = COALESCE($1, title),
         stage = COALESCE($2, stage),
         timecode = COALESCE($3, timecode),
         shot_type = COALESCE($4, shot_type),
         notes = COALESCE($5, notes)
       WHERE id = $6
       RETURNING id, project_id, title, stage, timecode, shot_type, notes, created_at`,
      [
        title !== undefined ? String(title).trim() : null,
        stage !== undefined && ALLOWED_STAGES.has(stage) ? stage : null,
        timecode !== undefined ? String(timecode).trim() : null,
        shot_type !== undefined ? String(shot_type).trim() : null,
        notes !== undefined ? String(notes) : null,
        id,
      ]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Scene not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: "Failed to update scene", details: err.message });
  }
});

app.delete("/api/scenes/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid scene id" });
    }

    const { rowCount } = await pool.query("DELETE FROM scenes WHERE id = $1", [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Scene not found" });
    }

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete scene", details: err.message });
  }
});

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});