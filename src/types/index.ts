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

interface PhotoData {
  photo_url: string;
  width: number;
  height: number;
  attribution?: {
    author_name: string;
    author_url: string;
    source_url: string;
  };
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
  photos?: PhotoData[];
}

interface AuthorAttribution {
  displayName: string;
  uri: string;
  photoUri: string;
}

export interface GoogleMapsPhoto {
  name: string;
  widthPx: number;
  heightPx: number;
  authorAttributions: AuthorAttribution[];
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
  photos?: GoogleMapsPhoto[];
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

export interface ChatResponse {
  intent: string;
  message: string;
  ai_response: string;
  data?: PlaceResult[] | null;
  metadata?: {
    query?: string;
    results_count?: number;
    timestamp?: string;
  };
}

export interface UnknownIntentResponse {
  intent: string;
  message: string;
  ai_response?: string;
}

export interface GreetingsResponse {
  intent: string;
  message: string;
  ai_response?: string;
}
