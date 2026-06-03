import pool from './connect.js';

async function testFetch() {
    try {
        console.log('🔍 Fetching the first exam from the database...');
        
        const res = await pool.query('SELECT * FROM exams LIMIT 1');
        
        if (res.rows.length > 0) {
            console.log('✅ Success! Found an exam:');
            console.log(JSON.stringify(res.rows[0], null, 2));
        } else {
            console.log('⚠️ The database is empty. Did you run "npm run seed" yet?');
        }
    } catch (err) {
        console.error('❌ Error connecting to the database or fetching data:', err.stack);
    } finally {
        // Close the pool so the script can exit
        await pool.end();
        console.log('🔌 Database connection closed.');
    }
}

testFetch();
