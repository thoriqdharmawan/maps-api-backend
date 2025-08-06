import type { PlaceResult } from "../types";
import { ERROR_MESSAGES, INTENT_TYPES } from "../constants";
import { LLMService } from "../services/llm.service";
import { GoogleMapsService } from "../services/googleMaps.service";

interface LLMResponse {
  intent: "search_place" | "greetings" | "unknown";
  query: string;
}

interface UnknownIntentResponse {
  intent: string;
  message: string;
}

interface GreetingsResponse {
  intent: string;
  message: string;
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

  static handleUnknownIntent(intent: string): UnknownIntentResponse {
    return {
      intent,
      message: ERROR_MESSAGES.NOT_LOCATION_RELATED,
    };
  }

  static handleGreetingsIntent(intent: string): GreetingsResponse {
    return {
      intent,
      message: ERROR_MESSAGES.GREETINGS_RESPONSE,
    };
  }

  static async routeIntent(
    intentAnalysis: LLMResponse
  ): Promise<PlaceResult[] | UnknownIntentResponse | GreetingsResponse> {
    const { intent, query } = intentAnalysis;

    switch (intent) {
      case INTENT_TYPES.SEARCH_PLACE:
        return await this.handleSearchPlaceIntent(query);

      case INTENT_TYPES.GREETINGS:
        return this.handleGreetingsIntent(intent);

      case INTENT_TYPES.UNKNOWN:
      default:
        return this.handleUnknownIntent(intent);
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
