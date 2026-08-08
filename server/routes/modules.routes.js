const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");
const modules = require("../config/modules");
const permissions = require("../config/permissions");

const router = express.Router();

function can(role, moduleKey, action) {
  const roles = permissions[moduleKey];
  return !!(roles && roles[role] && roles[role].includes(action));
}

/* Tries a random id a few times, checking the DB each time, until it finds
   one that isn't taken. Same approach the frontend used before it had a
   real database — just checked against MySQL instead of an in-memory array. */
async function generateId(table, prefix) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const [rows] = await pool.query(`SELECT \`id\` FROM \`${table}\` WHERE \`id\` = ?`, [candidate]);
    if (rows.length === 0) return candidate;
  }
  throw new Error("Could not generate a unique id — try again");
}

router.use(authenticate);

router.param("module", (req, res, next, moduleKey) => {
  const cfg = modules[moduleKey];
  if (!cfg) return res.status(404).json({ error: `Unknown module "${moduleKey}"` });
  req.moduleCfg = cfg;
  req.moduleKey = moduleKey;
  next();
});

router.get("/:module", async (req, res) => {
  if (!can(req.user.role, req.moduleKey, "read")) {
    return res.status(403).json({ error: "You don't have access to this module" });
  }
  const cols = req.moduleCfg.columns.map((c) => `\`${c}\``).join(", ");
  const [rows] = await pool.query(`SELECT ${cols} FROM \`${req.moduleCfg.table}\` ORDER BY \`id\` DESC`);
  res.json(rows);
});

router.post("/:module", async (req, res) => {
  if (!can(req.user.role, req.moduleKey, "create")) {
    return res.status(403).json({ error: "You don't have permission to add records here" });
  }
  const cfg = req.moduleCfg;
  const dataCols = cfg.columns.filter((c) => c !== "id");

  for (const col of dataCols) {
    if (req.body[col] === undefined || req.body[col] === null || req.body[col] === "") {
      return res.status(400).json({ error: `"${col}" is required` });
    }
  }

  try {
    const id = await generateId(cfg.table, cfg.idPrefix);
    const colNames = dataCols.map((c) => `\`${c}\``).join(", ");
    const placeholders = dataCols.map(() => "?").join(", ");
    const values = dataCols.map((c) => req.body[c]);
    await pool.query(
      `INSERT INTO \`${cfg.table}\` (\`id\`, ${colNames}) VALUES (?, ${placeholders})`,
      [id, ...values]
    );
    const [rows] = await pool.query(`SELECT * FROM \`${cfg.table}\` WHERE \`id\` = ?`, [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(`Create ${req.moduleKey} error:`, err.message);
    res.status(500).json({ error: "Failed to create record" });
  }
});

router.put("/:module/:id", async (req, res) => {
  if (!can(req.user.role, req.moduleKey, "update")) {
    return res.status(403).json({ error: "You don't have permission to edit records here" });
  }
  const cfg = req.moduleCfg;
  const dataCols = cfg.columns.filter((c) => c !== "id");

  for (const col of dataCols) {
    if (req.body[col] === undefined || req.body[col] === null || req.body[col] === "") {
      return res.status(400).json({ error: `"${col}" is required` });
    }
  }

  try {
    const assignments = dataCols.map((c) => `\`${c}\` = ?`).join(", ");
    const values = dataCols.map((c) => req.body[c]);
    const [result] = await pool.query(
      `UPDATE \`${cfg.table}\` SET ${assignments} WHERE \`id\` = ?`,
      [...values, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: "Record not found" });
    const [rows] = await pool.query(`SELECT * FROM \`${cfg.table}\` WHERE \`id\` = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(`Update ${req.moduleKey} error:`, err.message);
    res.status(500).json({ error: "Failed to update record" });
  }
});

router.delete("/:module/:id", async (req, res) => {
  if (!can(req.user.role, req.moduleKey, "delete")) {
    return res.status(403).json({ error: "Only admins can delete records" });
  }
  try {
    const [result] = await pool.query(`DELETE FROM \`${req.moduleCfg.table}\` WHERE \`id\` = ?`, [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Record not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(`Delete ${req.moduleKey} error:`, err.message);
    res.status(500).json({ error: "Failed to delete record" });
  }
});

module.exports = router;
