export interface AskLLMBody {
  prompt: string;
}

export interface AskLocationBody {
  prompt: string;
}

export interface LLMResponse {
  intent: "search_place" | "greetings" | "unknown";
  query: string;
  response: string;
}

export interface PlaceResult {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  google_maps_link: string;
  embed_url: string;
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

export interface GoogleMapsTextSearchResponse {
  places: GooglePlace[];
}

export interface ApiError {
  error: string;
  details?: string;
}

export interface ValidationError {
  error: string;
}

export interface UnknownIntentResponse {
  intent: string;
  message: string;
  ai_response: string;
}

export interface GreetingsResponse {
  intent: string;
  message: string;
  ai_response: string;
}
