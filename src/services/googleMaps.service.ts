import axios from "axios";
import { PlaceResult } from "../types";
import { API_ENDPOINTS, APP_CONFIG, ERROR_MESSAGES } from "../constants";

interface AuthorAttribution {
  displayName: string;
  uri: string;
  photoUri: string;
}

interface GoogleMapsPhoto {
  name: string;
  widthPx: number;
  heightPx: number;
  authorAttributions: AuthorAttribution[];
}

interface GooglePlace {
  displayName: {
    text: string;
  };
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
  photos?: GoogleMapsPhoto[];
  rating?: number;
  userRatingCount?: number;
  priceLevel?:
    | "PRICE_LEVEL_FREE"
    | "PRICE_LEVEL_INEXPENSIVE"
    | "PRICE_LEVEL_MODERATE"
    | "PRICE_LEVEL_EXPENSIVE"
    | "PRICE_LEVEL_VERY_EXPENSIVE";
}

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
            "places.displayName,places.formattedAddress,places.location,places.photos,places.rating,places.userRatingCount,places.priceLevel",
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

      const photos = place.photos
        ?.map((photo) => {
          const photoUrl = `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=400&key=${apiKey}`;

          return {
            photo_url: photoUrl,
            width: photo.widthPx,
            height: photo.heightPx,
            attribution: photo.authorAttributions?.[0]
              ? {
                  author_name: photo.authorAttributions[0].displayName,
                  author_url: photo.authorAttributions[0].uri,
                  source_url: photo.authorAttributions[0].photoUri,
                }
              : undefined,
          };
        })
        .slice(0, 3);

      const getPriceLevel = (priceLevel?: string): string | undefined => {
        switch (priceLevel) {
          case "PRICE_LEVEL_FREE":
            return "Free";
          case "PRICE_LEVEL_INEXPENSIVE":
            return "Inexpensive ($)";
          case "PRICE_LEVEL_MODERATE":
            return "Moderate ($$)";
          case "PRICE_LEVEL_EXPENSIVE":
            return "Expensive ($$$)";
          case "PRICE_LEVEL_VERY_EXPENSIVE":
            return "Very Expensive ($$$$)";
          default:
            return undefined;
        }
      };

      return {
        name: place.displayName.text,
        address: place.formattedAddress,
        latitude: lat,
        longitude: lng,
        google_maps_link: `https://www.google.com/maps?q=${lat},${lng}`,
        embed_url: `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodedName}`,
        rating: place.rating,
        rating_count: place.userRatingCount,
        price_level: getPriceLevel(place.priceLevel),
        photos: photos && photos.length > 0 ? photos : undefined,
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
