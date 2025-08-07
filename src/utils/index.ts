import { ERROR_MESSAGES } from "../constants";

export class ValidationUtils {
  static validateChatRequest(body: { prompt: string }): string | null {
    if (!body) {
      return ERROR_MESSAGES.PROMPT_REQUIRED;
    }

    if (
      !body.prompt ||
      typeof body.prompt !== "string" ||
      body.prompt.trim() === ""
    ) {
      return ERROR_MESSAGES.PROMPT_REQUIRED;
    }

    return null;
  }
}
