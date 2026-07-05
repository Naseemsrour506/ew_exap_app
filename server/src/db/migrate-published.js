// TEMPORARY one-time migration — safe to delete after running.
// Adds `published BOOLEAN NOT NULL DEFAULT false` to results (Step 4C) and
// backfills existing rows to true so old/demo grades stay visible to students.
// Uses the existing DB connection from connect.js, so no manual URL is needed.
//
// Run from the server folder:
//   node src/db/migrate-published.js
//
// Statements are idempotent enough to re-run safely (ADD COLUMN IF NOT EXISTS).
// NOTE: the backfill sets ALL current rows to published = true. Run it once,
// right after adding the column, before any new unpublished submissions arrive.
import pool from "./connect.js";

async function migrate() {
  try {
    console.log("🔧 Adding results.published ...");
    await pool.query(
      "ALTER TABLE results ADD COLUMN IF NOT EXISTS published BOOLEAN NOT NULL DEFAULT false;"
    );

    console.log("🔧 Backfilling existing results to published = true ...");
    await pool.query("UPDATE results SET published = true;");

    console.log("✅ Migration complete: results.published is present and backfilled.");
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
