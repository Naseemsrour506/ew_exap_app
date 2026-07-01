import jwt from "jsonwebtoken";

// Verifies an "Authorization: Bearer <token>" header.
//   - missing/malformed header        -> 401 (not authenticated)
//   - present but invalid/expired JWT  -> 403 (authenticated attempt, rejected)
// On success, attaches the decoded payload ({ id, role, email }) to req.user.
//
// JWT_SECRET is read INSIDE the function (not at module load) so it never
// depends on dotenv/import ordering.
export function requireAuth(req, res, next) {
  const jwtSecret = process.env.JWT_SECRET || "dev-insecure-secret-change-me";

  const authHeader = req.headers.authorization || "";

  if (!authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Authentication required" });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Authentication required" });
  }

  try {
    req.user = jwt.verify(token, jwtSecret); // { id, role, email, iat, exp }
    next();
  } catch (err) {
    return res
      .status(403)
      .json({ success: false, message: "Invalid or expired token" });
  }
}
