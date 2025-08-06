export const APP_CONFIG = {
  PORT: 3001,
  LLM_MODEL: "mistral",
  MAX_PLACES_RESULT: 5,
} as const;

export const API_ENDPOINTS = {
  GOOGLE_MAPS_TEXT_SEARCH: "https://places.googleapis.com/v1/places:searchText",
} as const;

export const PROMPTS = {
  INTENT_ANALYSIS: `You are an AI assistant integrated into a location-based application.

Your task is to:
- Detect the user's intent from natural language prompts.
- If the intent is to search for a place (e.g. "where to eat", "find ramen near me", etc.), extract a clean query suitable for Google Maps Text Search API.
- If the intent is not about location, reply with "unknown" intent.

Your response MUST follow this exact JSON format:
{
  "intent": "search_place" | "unknown",
  "query": "<cleaned search query>"
}

User prompt: {{USER_PROMPT}}`,
} as const;

export const ERROR_MESSAGES = {
  PROMPT_REQUIRED: "Prompt is required",
  API_KEY_NOT_CONFIGURED: "Google Maps API key not configured",
  LLM_PARSE_FAILED: "Failed to parse LLM response",
  GOOGLE_MAPS_API_FAILED: "Google Maps API call failed",
  INTERNAL_SERVER_ERROR: "Internal server error",
  NOT_LOCATION_RELATED: "This request is not related to location search",
} as const;

export const INTENT_TYPES = {
  SEARCH_PLACE: "search_place",
  UNKNOWN: "unknown",
} as const;

export type IntentType = (typeof INTENT_TYPES)[keyof typeof INTENT_TYPES];
