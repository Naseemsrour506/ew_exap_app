import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db/connect.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "dev-insecure-secret-change-me";
const JWT_EXPIRES_IN = "7d";

// Convert a database row into the legacy frontend user shape.
// Teacher id 1 -> "t1", Student id 1 -> "s1".
function toPublicUser(row, role) {
  const prefix = role === "teacher" ? "t" : "s";
  return {
    id: `${prefix}${row.id}`,
    dbId: row.id,
    name: row.name,
    fullName: row.name,
    email: row.email,
    role,
    type: role,
  };
}

function signToken(row, role) {
  return jwt.sign(
    { id: row.id, role, email: row.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Look up an email in a given table. Returns the row (including password) or null.
async function findByEmail(table, email) {
  const result = await pool.query(
    `SELECT id, name, email, password FROM ${table} WHERE email = $1 LIMIT 1`,
    [email]
  );
  return result.rows.length > 0 ? result.rows[0] : null;
}

/* =========================
   POST /api/auth/register
========================= */
router.post("/register", async (req, res) => {
  // Accept both legacy (fullName) and new (name) field names, and role/type.
  const name = req.body.name || req.body.fullName;
  const email = req.body.email;
  const password = req.body.password;
  const rawRole = req.body.role || req.body.type || "student";
  const role = rawRole === "teacher" ? "teacher" : "student";

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "name, email and password are required",
    });
  }

  try {
    // An email must be unique across the whole system, so check both tables.
    const existingTeacher = await findByEmail("teachers", email);
    const existingStudent = await findByEmail("students", email);

    if (existingTeacher || existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const table = role === "teacher" ? "teachers" : "students";

    const inserted = await pool.query(
      `INSERT INTO ${table} (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email, passwordHash]
    );

    const row = inserted.rows[0];
    const user = toPublicUser(row, role);
    const token = signToken(row, role);

    return res.status(201).json({ success: true, token, user });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }
    console.error("Error registering user:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to register user",
    });
  }
});

/* =========================
   POST /api/auth/login
========================= */
router.post("/login", async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "email and password are required",
    });
  }

  try {
    // Check teachers first, then students.
    let row = await findByEmail("teachers", email);
    let role = "teacher";

    if (!row) {
      row = await findByEmail("students", email);
      role = "student";
    }

    if (!row) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatches = await bcrypt.compare(password, row.password);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = toPublicUser(row, role);
    const token = signToken(row, role);

    return res.json({ success: true, token, user });
  } catch (error) {
    console.error("Error logging in:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to log in",
    });
  }
});

export default router;
