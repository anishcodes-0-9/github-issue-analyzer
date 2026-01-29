const sqlite3 = require("sqlite3").verbose();

// local file for issues
const db = new sqlite3.Database("./issues.db");

db.serialize(() => {
  // Stores individual issues
  db.run(`
    CREATE TABLE IF NOT EXISTS issues (
      id INTEGER PRIMARY KEY,
      repo TEXT,
      title TEXT,
      body TEXT,
      html_url TEXT,
      created_at TEXT
    )
  `);

  // Tracks whether a repo was scanned (even if 0 issues)
  db.run(`
    CREATE TABLE IF NOT EXISTS scans (
      repo TEXT PRIMARY KEY,
      last_scanned_at TEXT
    )
  `);
});

module.exports = db;
