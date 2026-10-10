import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not set in backend .env");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

const FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

const TRIP_CHAT_HISTORY = [
  {
    role: "user",
    parts: [
      {
        text: "Generate a travel plan for Location: New York for 2 days for a couple traveler on economy budget. Return the result strictly as a single JSON object using camelCase keys, the travel plan with trip note and must feature hotelsOptions array, each hotel with hotelName, hotelAddress, priceRange, imageUrl, rating, description, and a coordinates, alongside an itinerary array of daily plans. Each day must include a dayNumber, theme, and an activities array, where each activity contains activityName, description, imageUrl, ticketPrice, timeRange, timeToTravel and coordinates",
      },
    ],
  },
  {
    role: "model",
    parts: [
      {
        text: JSON.stringify({
          travelPlan: {
            location: "New York City",
            duration: "2 Days",
            budget: "Economy",
            travelerType: "Couple",
            tripNote:
              "New York is best explored on foot and via the subway ($2.90 per ride). For an economy budget, skip the expensive observation decks like the Empire State Building and instead take the free Staten Island Ferry for views of the Statue of Liberty. Focus on free landmarks and iconic public spaces like Central Park and the High Line. Dining in neighborhoods like Chinatown or getting 'street meat' from Halal carts provides an authentic NYC experience for under $10 per person.",
            hotelsOptions: [
              {
                hotelName: "Pod 39 Hotel",
                hotelAddress: "145 East 39th Street, New York, NY 10016",
                priceRange: "$180 - $250",
                imageUrl:
                  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800",
                rating: 8.5,
                description:
                  "A clever, budget-friendly boutique hotel in Midtown. Rooms are compact ('pods') but efficiently designed for couples. Features a great rooftop bar with Empire State Building views.",
                coordinates: {
                  latitude: 40.74941,
                  longitude: -73.97657,
                },
              },
              {
                hotelName: "LIC Hotel",
                hotelAddress: "44-04 21st St, Long Island City, NY 11101",
                priceRange: "$150 - $210",
                imageUrl:
                  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800",
                rating: 8.6,
                description:
                  "Located just one subway stop from Manhattan in Queens, this hotel offers significantly larger rooms for the price. Includes a free breakfast buffet and a terrace with skyline views.",
                coordinates: {
                  latitude: 40.7516,
                  longitude: -73.9455,
                },
              },
            ],
            itinerary: [
              {
                dayNumber: 1,
                theme: "Iconic Landmarks & Midtown Exploration",
                activities: [
                  {
                    activityName: "Walk the High Line",
                    description:
                      "A 1.45-mile elevated park built on a historic freight rail line above the streets of Manhattan's West Side.",
                    imageUrl:
                      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800",
                    ticketPrice: "Free",
                    timeRange: "09:00 AM - 11:00 AM",
                    timeToTravel: "Starting point",
                    coordinates: {
                      latitude: 40.748,
                      longitude: -74.0048,
                    },
                  },
                ],
              },
            ],
          },
        }),
      },
    ],
  },
];

const createTripChat = (model) =>
  ai.chats.create({
    model,
    history: TRIP_CHAT_HISTORY,
  });

const isTemporaryGeminiError = (error) => {
  const message = error?.message || "";
  return (
    message.includes("503") ||
    message.includes("high demand") ||
    message.includes("UNAVAILABLE")
  );
};

export async function generateTripWithGemini(prompt) {
  let lastError;

  for (const model of FALLBACK_MODELS) {
    try {
      console.log(`[Gemini Service] Calling model: ${model}`);
      const chat = createTripChat(model);
      const response = await chat.sendMessage({
        message: prompt,
      });

      const textResponse = response.text;
      const cleanJson = textResponse.replace(/```json|```/g, "").trim();
      const parsedJson = JSON.parse(cleanJson);

      return parsedJson;
    } catch (error) {
      console.error(`[Gemini Service] Error generating trip with ${model}:`, error.message);
      lastError = error;

      if (!isTemporaryGeminiError(error)) {
        throw error;
      }
    }
  }

  throw lastError;
}
