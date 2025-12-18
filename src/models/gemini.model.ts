// import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatGroq } from "@langchain/groq";
import { GEMINI_API_KEY } from "../config/env";

if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set in environment variables");
}

export const geminiModel = new ChatGroq({
  model: "llama-3.1-8b-instant",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
});
