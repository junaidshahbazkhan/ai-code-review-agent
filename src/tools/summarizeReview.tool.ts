import { tool } from "langchain"
import * as z from "zod";
import { geminiModel } from "../models/gemini.model";

const summarizeReviewSchema = z.object({
  reviewText: z.string().min(50),
});

export const summarizeReviewTool = tool(
  async (input: any) => {
    const { reviewText } = input;

    // Use Gemini to properly extract structured insights
    const response = await geminiModel.invoke([
      {
        role: "user",
        content: `
Given the following code review, extract:
1. A concise 2-3 sentence summary (max 50 words)
2. A list of 3-5 key issues (bugs, security, performance)
3. An overall verdict: GOOD, NEEDS_IMPROVEMENT, or RISKY

Guidelines for verdict:
- GOOD: Minor or no issues, code is production-ready
- NEEDS_IMPROVEMENT: Has non-critical issues that should be addressed
- RISKY: Has critical bugs, security vulnerabilities, or major problems

Code Review:
${reviewText}

Respond ONLY with valid JSON in this exact format:
{
  "summary": "string",
  "keyIssues": ["issue1", "issue2", "issue3"],
  "verdict": "GOOD" | "NEEDS_IMPROVEMENT" | "RISKY"
}
        `,
      },
    ]);

    const content = typeof response.content === "string"
      ? response.content
      : response.content.join("\n");

    // Clean and parse JSON response
    const cleanedContent = content
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    try {
      const result = JSON.parse(cleanedContent);
      
      return {
        summary: result.summary || reviewText.slice(0, 300) + "...",
        keyIssues: result.keyIssues || [],
        verdict: result.verdict || "",
      };
    } catch (error) {
      console.error("Failed to parse summary response:", error);
      
      // Fallback to simple logic
      return {
        summary: reviewText.slice(0, 300) + "...",
        keyIssues: [],
        verdict: "",
      };
    }
  },
  {
    name: "summarize_code_review",
    description: "Summarize code review into actionable insights",
    schema: summarizeReviewSchema,
  }
) as any;