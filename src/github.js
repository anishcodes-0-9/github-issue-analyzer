const axios = require("axios");

async function fetchOpenIssues(repo) {
  const response = await axios.get(
    `https://api.github.com/repos/${repo}/issues?state=open&per_page=100`,
    {
      headers: {
        Authorization: process.env.GITHUB_TOKEN
          ? `Bearer ${process.env.GITHUB_TOKEN}`
          : undefined,
      },
    },
  );

  // Filter out PRs
  return response.data.filter((issue) => !issue.pull_request);
}

module.exports = { fetchOpenIssues };
