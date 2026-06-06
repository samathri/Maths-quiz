import { getPool, readBody, sendJson } from "./_db.js";

function isAdmin(req) {
  const pin = req.headers["x-admin-pin"];
  return Boolean(process.env.ADMIN_PIN && pin === process.env.ADMIN_PIN);
}

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const body = await readBody(req);
      const studentName = String(body.studentName || "").trim();
      const levelId = String(body.levelId || "").trim();
      const levelTitle = String(body.levelTitle || "").trim();
      const answers = Array.isArray(body.answers) ? body.answers : [];
      const score = Number(body.score);
      const total = Number(body.total);

      if (!studentName || !levelId || !levelTitle || !Number.isFinite(score) || !Number.isFinite(total)) {
        return sendJson(res, 400, { error: "Missing required attempt data." });
      }

      const pool = getPool();
      const [result] = await pool.execute(
        "INSERT INTO quiz_attempts (student_name, level_id, level_title, score, total, answers_json) VALUES (?, ?, ?, ?, ?, ?)",
        [studentName, levelId, levelTitle, score, total, JSON.stringify(answers)]
      );

      return sendJson(res, 201, { id: result.insertId });
    } catch (error) {
      return sendJson(res, 500, { error: error.message });
    }
  }

  if (req.method === "GET") {
    if (!isAdmin(req)) {
      return sendJson(res, 401, { error: "Invalid admin PIN." });
    }

    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT id, student_name, level_id, level_title, score, total, answers_json, created_at FROM quiz_attempts ORDER BY created_at DESC LIMIT 200"
      );

      return sendJson(res, 200, {
        attempts: rows.map((row) => ({
          id: row.id,
          studentName: row.student_name,
          levelId: row.level_id,
          levelTitle: row.level_title,
          score: row.score,
          total: row.total,
          answers: typeof row.answers_json === "string" ? JSON.parse(row.answers_json) : row.answers_json,
          createdAt: row.created_at,
        })),
      });
    } catch (error) {
      return sendJson(res, 500, { error: error.message });
    }
  }

  return sendJson(res, 405, { error: "Method not allowed." });
}
