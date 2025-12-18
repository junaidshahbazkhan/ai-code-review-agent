import { tool } from "langchain";
import { z } from "zod";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { geminiModel } from "../models/gemini.model";

const analyzeCodeSchema = z.object({
  code: z.string().min(1),
});

type AnalyzeCodeInput = z.infer<typeof analyzeCodeSchema>;

const stringParser = new StringOutputParser();

export const analyzeCodeTool = tool(
  async (input: AnalyzeCodeInput): Promise<string> => {
    const { code } = input;

    const response = await geminiModel.invoke([
      {
        role: "user",
        content: `
You are a senior software engineer performing a professional code review.

Analyze the following code and provide a CONCISE review (under 300 words) covering:
- Bugs or logical issues
- Security concerns
- Performance improvements
- Readability and maintainability suggestions
- Best practice recommendations

Be direct and actionable. Focus on the most important issues.

Code:
${code}
        `,
      },
    ]);

    // ============ OLD MANUAL APPROACH (COMMENTED) ============
    // return typeof response.content === "string"
    //   ? response.content
    //   : response.content.join("\n");

    // ============ NEW LANGCHAIN PARSER APPROACH ============
    return await stringParser.invoke(response);
  },
  {
    name: "analyze_code",
    description: "Analyze source code and return a professional code review",
    schema: analyzeCodeSchema,
  }
);