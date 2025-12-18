import { createAgent } from "langchain";
import { HumanMessage } from "@langchain/core/messages";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { z } from "zod";

import { geminiModel } from "../models/gemini.model";
import { SYSTEM_PROMPT } from "../prompts/system.prompt";

import { fetchGitHubPRTool } from "../tools/fetchGitHubPR.tool";
import { analyzeCodeTool } from "../tools/analyzeCode.tool";
import { summarizeReviewTool } from "../tools/summarizeReview.tool";

type CodeReviewInput =
  | { prUrl: string }
  | { code: string };

type CodeReviewResult = {
  summary: string;
  keyIssues: string[];
  verdict: "GOOD" | "NEEDS_IMPROVEMENT" | "RISKY";
};

const reviewResultSchema = z.object({
  summary: z.string().describe("A concise summary of the review"),
  keyIssues: z.array(z.string()).describe("List of key issues found"),
  verdict: z.enum(["GOOD", "NEEDS_IMPROVEMENT", "RISKY"]).describe("Overall verdict"),
});

// Create a structured output parser
const outputParser = StructuredOutputParser.fromZodSchema(reviewResultSchema);

export const codeReviewAgent: any = createAgent({
  model: geminiModel,
  tools: [
    fetchGitHubPRTool,
    analyzeCodeTool,
    summarizeReviewTool,
  ],
  systemPrompt: SYSTEM_PROMPT,
});

export async function runCodeReview(
  input: CodeReviewInput
): Promise<CodeReviewResult> {
  const messages = [
    new HumanMessage(JSON.stringify(input)),
  ];

  const response = await codeReviewAgent.invoke({
    messages,
  });

  const toolMessage = response.messages.find(
    (msg: any) => msg.name === "summarize_code_review" && msg.content
  );

  if (!toolMessage) {
    throw new Error("Review summary tool did not run");
  }

  // Use LangChain's parser to automatically parse the JSON
  const toolResult = await outputParser.parse(toolMessage.content);

  return {
    summary: toolResult.summary,
    keyIssues: toolResult.keyIssues,
    verdict: toolResult.verdict,
  };
}
