require("dotenv").config();
const express = require("express");
const db = require("./db");
const { fetchOpenIssues } = require("./github");
const { analyzeIssues } = require("./analyze");

const app = express();
app.use(express.json());

/**
 * POST /scan
 * Fetch open GitHub issues and cache them locally
 */
app.post("/scan", async (req, res) => {
  const { repo } = req.body;

  if (!repo) {
    return res.status(400).json({ error: "repo is required" });
  }

  try {
    const issues = await fetchOpenIssues(repo);

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO issues
      (id, repo, title, body, html_url, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    issues.forEach((issue) => {
      stmt.run(
        issue.id,
        repo,
        issue.title,
        issue.body || "",
        issue.html_url,
        issue.created_at,
      );
    });

    stmt.finalize();

    // ✅ Record that this repo was scanned (even if 0 issues)
    db.run(
      `
      INSERT OR REPLACE INTO scans (repo, last_scanned_at)
      VALUES (?, ?)
      `,
      [repo, new Date().toISOString()],
    );

    res.json({
      repo,
      issues_fetched: issues.length,
      cached_successfully: true,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch issues" });
  }
});

/**
 * POST /analyze
 * Analyze cached issues using an LLM
 */
app.post("/analyze", (req, res) => {
  const { repo, prompt } = req.body;

  if (!repo || !prompt) {
    return res.status(400).json({ error: "repo and prompt required" });
  }

  // Step 1: Check if repo was ever scanned
  db.get(
    "SELECT repo FROM scans WHERE repo = ?",
    [repo],
    (scanErr, scanRow) => {
      if (scanErr) {
        return res.status(500).json({ error: "Database error" });
      }

      if (!scanRow) {
        return res.status(400).json({ error: "Repo not scanned yet" });
      }

      // Step 2: Fetch cached issues
      db.all(
        "SELECT title, body FROM issues WHERE repo = ?",
        [repo],
        async (issuesErr, rows) => {
          if (issuesErr) {
            return res.status(500).json({ error: "Database error" });
          }

          // Repo scanned but no open issues
          if (rows.length === 0) {
            return res.json({
              analysis:
                "This repository was scanned successfully, but there are currently no open issues to analyze.",
            });
          }

          try {
            const analysis = await analyzeIssues(prompt, rows);
            res.json({ analysis });
          } catch {
            res.status(500).json({ error: "LLM analysis failed" });
          }
        },
      );
    },
  );
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running on port 3000");
});
