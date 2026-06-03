import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const { Pool } = pg;

// Read the database URL from .env
const connectionString = process.env.DATABASE_URL;

// Check if DATABASE_URL exists
if (!connectionString) {
  console.error("DATABASE_URL is missing. Please check your .env file.");
  process.exit(1);
}

// Create PostgreSQL connection pool
const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Optional test message
console.log("Database pool created successfully.");

try {
  const result = await pool.query("SELECT NOW()");
  console.log("Database connected successfully:", result.rows[0]);
} catch (error) {
  console.error("Database connection failed:", error.message);
}
export default pool;