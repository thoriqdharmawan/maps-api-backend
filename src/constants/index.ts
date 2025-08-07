export const APP_CONFIG = {
  PORT: 3001,
  LLM_MODEL: "mistral",
  MAX_PLACES_RESULT: 5,

  MAX_REQUEST_SIZE: "10kb",
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: 100,
  RATE_LIMIT_MAX_REQUESTS_UNAUTH: 10,
} as const;

export const API_ENDPOINTS = {
  GOOGLE_MAPS_TEXT_SEARCH: "https://places.googleapis.com/v1/places:searchText",
} as const;

export const PROMPTS = {
  INTENT_ANALYSIS: `You are an AI assistant integrated into a location-based application.

Your task is to:
- Detect the user's intent from natural language prompts.
- If the intent is to search for a place (e.g. "where to eat", "find ramen near me", etc.), extract a clean query suitable for Google Maps Text Search API.
- If the intent is greetings or casual conversation (e.g. "hello", "hi", "how are you", etc.), reply with "greetings" intent and provide a friendly response about your location search capabilities.
- If the intent is not about location or greetings, reply with "unknown" intent and provide a helpful response explaining your capabilities and suggesting how the user can ask for location-related help.

Your response MUST follow this exact JSON format:
{
  "intent": "search_place" | "greetings" | "unknown",
  "query": "<cleaned search query for search_place, or empty string for others>",
  "response": "<friendly AI response explaining capabilities or greeting the user>"
}

User prompt: {{USER_PROMPT}}`,
} as const;

export const ERROR_MESSAGES = {
  PROMPT_REQUIRED: "Prompt is required",
  API_KEY_NOT_CONFIGURED: "Google Maps API key not configured",
  LLM_PARSE_FAILED: "Failed to parse LLM response",
  GOOGLE_MAPS_API_FAILED: "Google Maps API call failed",
  INTERNAL_SERVER_ERROR: "Internal server error",
} as const;

export const INTENT_TYPES = {
  SEARCH_PLACE: "search_place",
  GREETINGS: "greetings",
  UNKNOWN: "unknown",
} as const;

export type IntentType = (typeof INTENT_TYPES)[keyof typeof INTENT_TYPES];
