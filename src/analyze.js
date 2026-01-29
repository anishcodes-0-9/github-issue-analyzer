const axios = require("axios");

async function analyzeIssues(prompt, issues) {
  const issueText = issues
    .map((issue) => `Title: ${issue.title}\nBody: ${issue.body}`)
    .join("\n---\n");

  const fullPrompt = `
You are an expert open-source project analyst.

User request:
${prompt}

GitHub issues:
${issueText}

Respond with clear insights and priorities.
`;

  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: fullPrompt }],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
    },
  );

  return response.data.choices[0].message.content;
}

module.exports = { analyzeIssues };
