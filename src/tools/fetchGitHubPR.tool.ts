import { tool } from "langchain"
import * as z from "zod";

const fetchGitHubPRSchema = z.object({
  prUrl: z.string().url(),
});

export const fetchGitHubPRTool = tool(
  async (input: any) => {
    const { prUrl } = input;

    const match = prUrl.match(
      /github\.com\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/
    );

    if (!match) {
      throw new Error("Invalid GitHub PR URL");
    }

    const [, owner, repo, pullNumber] = match;

    const prRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`,
      { headers: { Accept: "application/vnd.github+json" } }
    );

    if (!prRes.ok) {
      throw new Error("Failed to fetch PR details");
    }

    const prData = await prRes.json();

    const diffRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`,
      { headers: { Accept: "application/vnd.github.v3.diff" } }
    );

    if (!diffRes.ok) {
      throw new Error("Failed to fetch PR diff");
    }

    return {
      title: prData.title,
      description: prData.body ?? "",
      diff: await diffRes.text(),
    };
  },
  {
    name: "fetch_github_pr",
    description: "Fetch GitHub PR title, description, and diff",
    schema: fetchGitHubPRSchema,
  }
) as any;
