# GitHub Issue Analyzer with Local Caching + LLM Processing

## Overview

This project is a small backend service that:

- Fetches open issues from a GitHub repository and caches them locally
- Analyzes the cached issues using a natural-language prompt and a Large Language Model (LLM)

The service exposes two HTTP endpoints:

- `POST /scan` – fetch and cache GitHub issues
- `POST /analyze` – analyze cached issues using an LLM

No UI is included; this is a backend-only service.

---

## Tech Stack

- **Node.js + Express** – HTTP server
- **SQLite** – local durable storage
- **GitHub REST API** – issue data source
- **OpenAI API** – natural-language analysis
- **Axios** – HTTP client

---

## How to Run the Server

### 1. Prerequisites

- Node.js (v18+ recommended)
- GitHub account (for API token)
- OpenAI API key

---

### 2. Clone the repository

```bash
git clone <your-repo-url>
cd github-issue-analyzer
```

---

### 3. Install Dependencies

npm install

---

#### 4. Configure environment variables

Create a .env file in the root directory:

PORT=3000
OPENAI_API_KEY=your_openai_api_key
GITHUB_TOKEN=your_github_token # optional but recommended

The GitHub token is optional but helps avoid GitHub API rate limits.

---

### 5. Start the server

node src/server.js

You should see:

Server running on port 3000

---

### 6. API Endpoints

### POST/scan

Fetches all open issues for a GitHub repository and caches them locally.

Request body

{
"repo": "owner/repository-name"
}

Response

{
"repo": "owner/repository-name",
"issues_fetched": 32,
"cached_successfully": true
}

Notes

Pull requests are filtered out

Only open issues are fetched

Issues are cached locally for reuse

---

### POST/analyze

Analyzes cached issues using a natural-language prompt and an LLM.

Request body

{
"repo": "owner/repository-name",
"prompt": "Find recurring themes and recommend what to fix first"
}

Response

{
"analysis": "<LLM-generated analysis>"
}

---

### 7. Local Storage Choice

Why SQLite?

SQLite was chosen as the local storage solution because:

It is durable and persists across server restarts

It requires no external infrastructure

It provides structured querying without added complexity

It is well-suited for small to medium datasets

Compared to alternatives:

In-memory storage would be lost on restart

JSON file storage becomes harder to manage as data grows

SQLite offers a good balance between simplicity and reliability for this use case.

---

### 8.Edge Cases Handled

Repo not scanned yet
/analyze returns a clear error message if /scan has not been called.

Repo scanned but has zero open issues
Returns a friendly analysis message instead of an error.

LLM failures
Errors from the LLM API are caught and returned as a server error without crashing the service.

Pull Requests
Pull requests are explicitly filtered out from GitHub issue results.

---

### 9. Context Size Consideration

The service is designed with LLM context limits in mind:

Only open issues are included

For large repositories, issues could be chunked and summarized in batches before producing a final analysis

For this implementation and demo, the selected repository fits comfortably within LLM context limits.

---

### 10.Prompts Used During Development

This project was built with the assistance of AI coding tools.

Prompts for Architecture & Design

“Design a simple backend service with two endpoints to fetch and analyze GitHub issues”

“What is the best local caching option for a small Node.js service?”

“How should I structure an Express app for clean separation of concerns?”

---

### 11.Prompts for Implementation & Debugging

“How do I filter pull requests from GitHub issues API results?”

“How can I distinguish between a repo not scanned and a repo with zero issues?”

“How should SQLite be initialized safely in a Node.js app?”

“What edge cases should be handled when calling an LLM API?”

---

### 12.Prompt Used for LLM Analysis (inside /analyze)

You are an expert open-source project analyst.

User request:
<prompt provided by the user>

GitHub issues:
<titles and bodies of cached issues>

Respond with clear insights and priorities.

This prompt was designed to encourage structured, natural-language analysis rather than keyword classification.

---
