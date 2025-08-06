import express, { Request, Response } from "express";
import dotenv from "dotenv";
import ollama from "ollama";

dotenv.config();

const app = express();
const PORT = 3001;

app.use(express.json());

interface AskLLMBody {
  prompt: string;
}

app.post(
  "/ask-llm",
  async (req: Request<{}, {}, AskLLMBody>, res: Response) => {
    const { prompt } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "Prompt is required" });
    }

    try {
      const response = await ollama.chat({
        model: "mistral",
        messages: [{ role: "user", content: prompt }],
        stream: false,
      });

      res.json({ answer: response.message.content });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Ollama call failed" });
    }
  }
);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
