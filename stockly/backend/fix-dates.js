const db = require('./config/db');
require('dotenv').config();

async function fixDates() {
  try {
    await db.query(`UPDATE sales SET created_at = CURRENT_TIMESTAMP WHERE id IN (1, 2)`);
    await db.query(`UPDATE sales SET created_at = CURRENT_TIMESTAMP - INTERVAL '1 day' WHERE id = 3`);
    await db.query(`UPDATE sales SET created_at = CURRENT_TIMESTAMP - INTERVAL '5 days' WHERE id = 4`);
    console.log('Fixed dates successfully');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

fixDates();
