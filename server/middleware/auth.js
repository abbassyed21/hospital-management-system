const jwt = require("jsonwebtoken");

/* Verifies the Bearer token on every protected request and attaches the
   decoded payload ({ id, username, fullName, role }) as req.user. */
function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing or malformed token" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session — please sign in again" });
  }
}

module.exports = { authenticate };
