import ollama from "ollama";
import { LLMResponse } from "../types";
import { APP_CONFIG, PROMPTS, ERROR_MESSAGES } from "../constants";

export class LLMService {
  static async analyzeUserIntent(prompt: string): Promise<LLMResponse> {
    const llmPrompt = PROMPTS.INTENT_ANALYSIS.replace(
      "{{USER_PROMPT}}",
      prompt
    );

    const llmResponse = await ollama.chat({
      model: APP_CONFIG.LLM_MODEL,
      messages: [{ role: "user", content: llmPrompt }],
      stream: false,
    });

    try {
      const parsedResponse: LLMResponse = JSON.parse(
        llmResponse.message.content
      );

      return parsedResponse;
    } catch (parseError) {
      throw new Error(ERROR_MESSAGES.LLM_PARSE_FAILED);
    }
  }
}
