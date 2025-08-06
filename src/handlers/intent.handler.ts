import type { PlaceResult } from "../types";
import { INTENT_TYPES } from "../constants";
import { LLMService } from "../services/llm.service";
import { GoogleMapsService } from "../services/googleMaps.service";

interface LLMResponse {
  intent: "search_place" | "greetings" | "unknown";
  query: string;
  response?: string;
}

interface ChatResponse {
  intent: string;
  ai_response: string;
  data?: PlaceResult[] | null;
  metadata?: {
    query?: string;
    results_count?: number;
    timestamp?: string;
  };
}

export class IntentHandler {
  static async handleSearchPlaceIntent(
    query: string,
    aiResponse?: string
  ): Promise<ChatResponse> {
    const googleMapsApiKey = GoogleMapsService.validateApiKey();

    const places = await GoogleMapsService.searchPlaces(
      query,
      googleMapsApiKey
    );

    const results = GoogleMapsService.transformPlacesToResults(
      places,
      googleMapsApiKey
    );

    const defaultMessage = `I found ${results.length} great places for "${query}". Here are the top results with their locations and details.`;

    return {
      intent: INTENT_TYPES.SEARCH_PLACE,
      ai_response: aiResponse || defaultMessage,
      data: results,
      metadata: {
        query,
        results_count: results.length,
        timestamp: new Date().toISOString(),
      },
    };
  }

  static handleUnknownIntent(aiResponse?: string): ChatResponse {
    const defaultMessage =
      "I'm a location search assistant. I can help you find places like restaurants, shops, attractions, and more. Try asking me something like 'Where can I find good coffee in Jakarta?' or 'Best pizza places near me'.";

    return {
      intent: INTENT_TYPES.UNKNOWN,
      ai_response: aiResponse || defaultMessage,
      data: null,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  static handleGreetingsIntent(aiResponse?: string): ChatResponse {
    const defaultMessage =
      "Hello! 👋 I'm your friendly location search assistant. I can help you discover amazing places around you or anywhere in the world. Whether you're looking for restaurants, cafes, shopping centers, or tourist attractions, just ask me! For example, try 'Find sushi restaurants in Tokyo' or 'Coffee shops near Central Park'.";

    return {
      intent: INTENT_TYPES.GREETINGS,
      ai_response: aiResponse || defaultMessage,
      data: null,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  static async routeIntent(intentAnalysis: LLMResponse): Promise<ChatResponse> {
    const { intent, query, response } = intentAnalysis;

    switch (intent) {
      case INTENT_TYPES.SEARCH_PLACE:
        return await this.handleSearchPlaceIntent(query, response);

      case INTENT_TYPES.GREETINGS:
        return this.handleGreetingsIntent(response);

      case INTENT_TYPES.UNKNOWN:
      default:
        return this.handleUnknownIntent(response);
    }
  }
}

export class ChatHandler {
  static async processChat(prompt: string): Promise<ChatResponse> {
    const intentAnalysis = await LLMService.analyzeUserIntent(prompt);
    const result = await IntentHandler.routeIntent(intentAnalysis);

    return result;
  }
}
