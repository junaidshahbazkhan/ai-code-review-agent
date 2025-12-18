import { tool } from "langchain";
import { z } from "zod";
import { JsonOutputParser, StringOutputParser } from "@langchain/core/output_parsers";
import { geminiModel } from "../models/gemini.model";

const summarizeReviewSchema = z.object({
  reviewText: z.string().min(50),
});

const summaryOutputSchema = z.object({
  summary: z.string(),
  keyIssues: z.array(z.string()),
  verdict: z.enum(["GOOD", "NEEDS_IMPROVEMENT", "RISKY"]),
});

const jsonParser = new JsonOutputParser();
const stringParser = new StringOutputParser();

export const summarizeReviewTool = tool(
  async (input: any) => {
    const { reviewText } = input;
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

    const content = await stringParser.invoke(response);

    const cleanedContent = content
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    try {
      const result = await jsonParser.parse(cleanedContent);

      const validated = summaryOutputSchema.parse({
        summary: result.summary || reviewText.slice(0, 300) + "...",
        keyIssues: result.keyIssues || [],
        verdict: result.verdict || "NEEDS_IMPROVEMENT",
      });

      return JSON.stringify(validated);
    } catch (error) {
      console.error("Failed to parse summary response:", error);
      
      const fallback = summaryOutputSchema.parse({
        fullReview: reviewText,
        summary: reviewText.slice(0, 300) + "...",
        keyIssues: [],
        verdict: "NEEDS_IMPROVEMENT",
      });

      return JSON.stringify(fallback);
    }
  },
  {
    name: "summarize_code_review",
    description: "Summarize code review into actionable insights",
    schema: summarizeReviewSchema,
  }
) as any;