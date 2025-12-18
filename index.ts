import express, { Request, Response } from "express";
import { runCodeReview } from "./src/agents/codeReview.agent";

const app = express();
app.use(express.json());

app.post("/ai-code-review", async (req: Request, res: Response) => {
  try {
    const input = req.body;
    const result = await runCodeReview(input);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));