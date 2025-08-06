import axios from "axios";
import { GooglePlace, PlaceResult } from "../types";
import { API_ENDPOINTS, APP_CONFIG, ERROR_MESSAGES } from "../constants";

export class GoogleMapsService {
  static async searchPlaces(
    query: string,
    apiKey: string
  ): Promise<GooglePlace[]> {
    const response = await axios.post(
      API_ENDPOINTS.GOOGLE_MAPS_TEXT_SEARCH,
      {
        textQuery: query,
        maxResultCount: APP_CONFIG.MAX_PLACES_RESULT,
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

  static transformPlacesToResults(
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

  static validateApiKey(): string {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      throw new Error(ERROR_MESSAGES.API_KEY_NOT_CONFIGURED);
    }

    return apiKey;
  }
}
