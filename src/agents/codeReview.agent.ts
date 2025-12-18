import { createAgent } from "langchain";
import { HumanMessage } from "@langchain/core/messages";

import { geminiModel } from "../models/gemini.model";
import { SYSTEM_PROMPT } from "../prompts/system.prompt";

import { fetchGitHubPRTool } from "../tools/fetchGitHubPR.tool";
import { analyzeCodeTool } from "../tools/analyzeCode.tool";
import { summarizeReviewTool } from "../tools/summarizeReview.tool";

type CodeReviewInput =
  | { prUrl: string }
  | { code: string };

type CodeReviewResult = {
  // fullReview: string;
  summary: string;
  keyIssues: string[];
  verdict: "GOOD" | "NEEDS_IMPROVEMENT" | "RISKY";
};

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

  // console.log(JSON.stringify(response, null, 2), "response");

  // Find the tool message with summarize_code_review result
  const toolMessage = response.messages.find(
    (msg: any) => msg.name === "summarize_code_review" && msg.content
  );

  if (!toolMessage) {
    throw new Error("Review summary tool did not run");
  }

  // Parse the JSON string returned by the tool
  const toolResult = JSON.parse(toolMessage.content);

  // Get the final AI message content (full review text)
  const finalMessage = response.messages
    .filter((msg: any) => msg.constructor.name === "AIMessage")
    .pop();

  let fullReview = "";
  if (finalMessage && finalMessage.content) {
    if (Array.isArray(finalMessage.content)) {
      fullReview = finalMessage.content
        .filter((c: any) => c.type === "text")
        .map((c: any) => c.text)
        .join("");
    } else {
      fullReview = finalMessage.content;
    }
  }

  return {
    // fullReview: fullReview || toolResult.summary,
    summary: toolResult.summary,
    keyIssues: toolResult.keyIssues,
    verdict: toolResult.verdict,
  };
}
