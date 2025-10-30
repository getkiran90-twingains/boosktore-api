const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'bookstore.db');
const db = new sqlite3.Database(DB_PATH);

function runFile(filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => (err ? reject(err) : resolve()));
  });
}

async function initDb() {
  try {
    await runFile(path.join(__dirname, 'sql', 'schema.sql'));
    if (!process.env.NO_SEED) {
      await runFile(path.join(__dirname, 'sql', 'seed.sql'));
    }
    console.log('Database ready.');
  } catch (e) {
    console.error('DB init error:', e.message);
    process.exit(1);
  }
}

module.exports = { db, initDb };
