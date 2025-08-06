import express, { Request, Response } from "express";
import dotenv from "dotenv";
import ollama from "ollama";
import axios from "axios";

dotenv.config();

const app = express();
const PORT = 3001;

app.use(express.json());

interface AskLLMBody {
  prompt: string;
}

interface AskLocationBody {
  prompt: string;
}

interface LLMResponse {
  intent: "search_place" | "unknown";
  query: string;
}

interface PlaceResult {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  google_maps_link: string;
  embed_url: string;
}

interface GoogleMapsTextSearchResponse {
  places: Array<{
    displayName: {
      text: string;
    };
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
  }>;
}

app.post(
  "/chat",
  async (req: Request<{}, {}, AskLocationBody>, res: Response) => {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    try {
      // Step 1: Analyze the prompt with LLM
      const llmPrompt = `You are an AI assistant integrated into a location-based application.

      Your task is to:
      - Detect the user's intent from natural language prompts.
      - If the intent is to search for a place (e.g. "where to eat", "find ramen near me", etc.), extract a clean query suitable for Google Maps Text Search API.
      - If the intent is not about location, reply with "unknown" intent.

      Your response MUST follow this exact JSON format:
      {
        "intent": "search_place" | "unknown",
        "query": "<cleaned search query>"
      }

      User prompt: ${prompt}`;

      const llmResponse = await ollama.chat({
        model: "mistral",
        messages: [{ role: "user", content: llmPrompt }],
        stream: false,
      });

      // Parse LLM response
      let parsedResponse: LLMResponse;
      try {
        parsedResponse = JSON.parse(llmResponse.message.content);
      } catch (parseError) {
        console.error(
          "Failed to parse LLM response:",
          llmResponse.message.content
        );
        return res.status(500).json({ error: "Failed to parse LLM response" });
      }

      console.log({ parsedResponse, content: llmResponse.message.content });
      // Step 2: If intent is not search_place, return early
      if (parsedResponse.intent !== "search_place") {
        return res.json({
          intent: parsedResponse.intent,
          message: "This request is not related to location search",
        });
      }

      // Step 3: Search Google Maps
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;

      if (!googleMapsApiKey) {
        return res
          .status(500)
          .json({ error: "Google Maps API key not configured" });
      }

      const googleMapsResponse = await axios.post(
        "https://places.googleapis.com/v1/places:searchText",
        {
          textQuery: parsedResponse.query,
          maxResultCount: 5,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": googleMapsApiKey,
            "X-Goog-FieldMask":
              "places.displayName,places.formattedAddress,places.location",
          },
        }
      );

      const places: PlaceResult[] =
        googleMapsResponse.data.places?.map((place: any) => {
          const lat = place.location.latitude;
          const lng = place.location.longitude;
          const encodedName = encodeURIComponent(place.displayName.text);

          return {
            name: place.displayName.text,
            address: place.formattedAddress,
            latitude: lat,
            longitude: lng,
            google_maps_link: `https://www.google.com/maps?q=${lat},${lng}`,
            embed_url: `https://www.google.com/maps/embed/v1/place?key=${googleMapsApiKey}&q=${encodedName}`,
          };
        }) || [];

      res.json(places);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        return res.status(500).json({
          error: "Google Maps API call failed",
          details: err.response?.data || err.message,
        });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
