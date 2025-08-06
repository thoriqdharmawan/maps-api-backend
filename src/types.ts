export interface AskLLMBody {
  prompt: string;
}

export interface AskLocationBody {
  prompt: string;
}

export interface LLMResponse {
  intent: "search_place" | "greetings" | "unknown";
  query: string;
}

export interface PlaceResult {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  google_maps_link: string;
  embed_url: string;
  rating?: number;
  rating_count?: number;
  price_level?: string;
  photos?: {
    photo_url: string;
    width?: number;
    height?: number;
    attribution?: {
      author_name: string;
      author_url: string;
      source_url: string;
    };
  }[];
}

export interface GooglePlace {
  displayName: {
    text: string;
  };
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

export const CONFIG = {
  LLM_MODEL: "mistral",
  GOOGLE_MAPS_API_URL: "https://places.googleapis.com/v1/places:searchText",
  MAX_PLACES_RESULT: 5,
} as const;

export const INTENT_ANALYSIS_PROMPT = `You are an AI assistant integrated into a location-based application.

Your task is to:
- Detect the user's intent from natural language prompts.
- If the intent is to search for a place (e.g. "where to eat", "find ramen near me", etc.), extract a clean query suitable for Google Maps Text Search API.
- If the intent is not about location, reply with "unknown" intent.

Your response MUST follow this exact JSON format:
{
  "intent": "search_place" | "unknown",
  "query": "<cleaned search query>"
}

User prompt: {{USER_PROMPT}}`;
