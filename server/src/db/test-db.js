import pool from "./connect.js";

async function testDb() {
  try {
    console.log("Checking database connection...");

    const result = await pool.query("SELECT NOW() AS now");

    console.log("Database connected successfully:");
    console.log(result.rows[0]);
  } catch (error) {
    console.error("Database connection failed:");
    console.error(error.message);
  } finally {
    await pool.end();
    console.log("Database connection closed.");
  }
}

testDb();