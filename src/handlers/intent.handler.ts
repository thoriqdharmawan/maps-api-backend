import type { PlaceResult } from "../types";
import { ERROR_MESSAGES, INTENT_TYPES } from "../constants";
import { LLMService } from "../services/llm.service";
import { GoogleMapsService } from "../services/googleMaps.service";

interface LLMResponse {
  intent: "search_place" | "greetings" | "unknown";
  query: string;
  response?: string;
}

interface UnknownIntentResponse {
  intent: string;
  ai_response: string;
}

interface GreetingsResponse {
  intent: string;
  ai_response: string;
}

export class IntentHandler {
  static async handleSearchPlaceIntent(query: string): Promise<PlaceResult[]> {
    const googleMapsApiKey = GoogleMapsService.validateApiKey();

    const places = await GoogleMapsService.searchPlaces(
      query,
      googleMapsApiKey
    );

    const results = GoogleMapsService.transformPlacesToResults(
      places,
      googleMapsApiKey
    );

    return results;
  }

  static handleUnknownIntent(
    intent: string,
    aiResponse?: string
  ): UnknownIntentResponse {
    const defaultMessage =
      "I'm a location search assistant. I can help you find places like restaurants, shops, attractions, and more. Try asking me something like 'Where can I find good coffee in Jakarta?' or 'Best pizza places near me'.";

    return {
      intent,
      ai_response: aiResponse || defaultMessage,
    };
  }

  static handleGreetingsIntent(
    intent: string,
    aiResponse?: string
  ): GreetingsResponse {
    const defaultMessage =
      "Hello! 👋 I'm your friendly location search assistant. I can help you discover amazing places around you or anywhere in the world. Whether you're looking for restaurants, cafes, shopping centers, or tourist attractions, just ask me! For example, try 'Find sushi restaurants in Tokyo' or 'Coffee shops near Central Park'.";

    return {
      intent,
      ai_response: aiResponse || defaultMessage,
    };
  }

  static async routeIntent(
    intentAnalysis: LLMResponse
  ): Promise<PlaceResult[] | UnknownIntentResponse | GreetingsResponse> {
    const { intent, query, response } = intentAnalysis;

    switch (intent) {
      case INTENT_TYPES.SEARCH_PLACE:
        return await this.handleSearchPlaceIntent(query);

      case INTENT_TYPES.GREETINGS:
        return this.handleGreetingsIntent(intent, response);

      case INTENT_TYPES.UNKNOWN:
      default:
        return this.handleUnknownIntent(intent, response);
    }
  }
}

export class ChatHandler {
  static async processChat(
    prompt: string
  ): Promise<PlaceResult[] | UnknownIntentResponse | GreetingsResponse> {
    const intentAnalysis = await LLMService.analyzeUserIntent(prompt);
    const result = await IntentHandler.routeIntent(intentAnalysis);

    return result;
  }
}
