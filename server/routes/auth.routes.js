const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");
const permissions = require("../config/permissions");

const router = express.Router();
const VALID_ROLES = ["admin", "doctor", "staff", "receptionist"];

/* Flattens the permissions matrix down to "what can THIS role do", so the
   frontend never has to know about other roles. */
function permissionsFor(role) {
  const out = {};
  for (const [moduleKey, roles] of Object.entries(permissions)) {
    if (roles[role] && roles[role].length) out[moduleKey] = roles[role];
  }
  return out;
}

router.post("/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM `users` WHERE `username` = ?", [username]);
    const user = rows[0];
    // Same error for "no such user" and "wrong password" — don't leak which one.
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const payload = { id: user.id, username: user.username, fullName: user.full_name, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, user: payload, permissions: permissionsFor(user.role) });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Server error during sign in" });
  }
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user, permissions: permissionsFor(req.user.role) });
});

/* Only an admin can create new staff logins — there's no public sign-up
   for a hospital's internal system. */
router.post("/register", authenticate, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can create staff accounts" });
  }
  const { username, password, fullName, role } = req.body || {};
  if (!username || !password || !fullName || !role) {
    return res.status(400).json({ error: "username, password, fullName, and role are all required" });
  }
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: `role must be one of: ${VALID_ROLES.join(", ")}` });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO `users` (`username`, `password_hash`, `full_name`, `role`) VALUES (?, ?, ?, ?)",
      [username, hash, fullName, role]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "That username is already taken" });
    }
    console.error("Register error:", err.message);
    res.status(500).json({ error: "Server error creating account" });
  }
});

module.exports = router;
