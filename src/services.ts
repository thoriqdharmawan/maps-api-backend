import ollama from "ollama";
import axios from "axios";
import {
  LLMResponse,
  PlaceResult,
  GooglePlace,
  CONFIG,
  INTENT_ANALYSIS_PROMPT,
} from "./types";

export async function analyzeUserIntent(prompt: string): Promise<LLMResponse> {
  const llmPrompt = INTENT_ANALYSIS_PROMPT.replace("{{USER_PROMPT}}", prompt);

  const llmResponse = await ollama.chat({
    model: CONFIG.LLM_MODEL,
    messages: [{ role: "user", content: llmPrompt }],
    stream: false,
  });

  try {
    const parsedResponse: LLMResponse = JSON.parse(llmResponse.message.content);

    return parsedResponse;
  } catch (parseError) {
    throw new Error("Failed to parse LLM response");
  }
}

export async function searchPlaces(
  query: string,
  apiKey: string
): Promise<GooglePlace[]> {
  const response = await axios.post(
    CONFIG.GOOGLE_MAPS_API_URL,
    {
      textQuery: query,
      maxResultCount: CONFIG.MAX_PLACES_RESULT,
    },
    {
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.displayName,places.formattedAddress,places.location",
      },
    }
  );

  const places = response.data.places || [];

  return places;
}

export function transformPlacesToResults(
  places: GooglePlace[],
  apiKey: string
): PlaceResult[] {
  return places.map((place) => {
    const { latitude: lat, longitude: lng } = place.location;
    const encodedName = encodeURIComponent(place.displayName.text);

    return {
      name: place.displayName.text,
      address: place.formattedAddress,
      latitude: lat,
      longitude: lng,
      google_maps_link: `https://www.google.com/maps?q=${lat},${lng}`,
      embed_url: `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodedName}`,
    };
  });
}

export async function handleSearchPlaceIntent(
  query: string
): Promise<PlaceResult[]> {
  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!googleMapsApiKey) {
    throw new Error("Google Maps API key not configured");
  }

  const places = await searchPlaces(query, googleMapsApiKey);
  return transformPlacesToResults(places, googleMapsApiKey);
}

export function handleUnknownIntent(intent: string) {
  return {
    intent,
    message: "This request is not related to location search",
  };
}

export function validateRequestBody(body: any): string | null {
  if (!body.prompt) {
    return "Prompt is required";
  }

  if (typeof body.prompt !== "string") {
    return "Prompt must be a string";
  }

  if (body.prompt.trim().length === 0) {
    return "Prompt cannot be empty";
  }

  return null;
}
