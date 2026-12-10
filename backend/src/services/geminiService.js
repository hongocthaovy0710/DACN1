import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not set in environment variables!");
}

const ai = new GoogleGenAI({ apiKey });

const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite",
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
                  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800",
                rating: 8.5,
                description:
                  "A clever, budget-friendly boutique hotel in Midtown. Rooms are compact ('pods') but efficiently designed for couples. Features a great rooftop bar with Empire State Building views.",
                coordinates: {
                  latitude: 40.74941,
                  longitude: -73.97657,
                },
              },
            ],
            itinerary: [
              {
                dayNumber: 1,
                theme: "Midtown Landmarks & Central Park Romance",
                activities: [
                  {
                    activityName: "Grand Central Terminal",
                    description:
                      "Admire the celestial ceiling and the iconic four-faced clock in the Main Concourse of this Beaux-Arts landmark.",
                    imageUrl:
                      "https://images.unsplash.com/photo-1543716627-839b54c40519?auto=format&fit=crop&q=80&w=800",
                    ticketPrice: "$0",
                    timeRange: "09:00 AM - 10:00 AM",
                    timeToTravel: "Arrival",
                    coordinates: {
                      latitude: 40.7527,
                      longitude: -73.9772,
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

export async function generateTripWithAI(prompt) {
  let lastError;

  for (const model of FALLBACK_MODELS) {
    try {
      console.log(`[Gemini] Requesting model: ${model}`);
      const chat = createTripChat(model);
      const response = await chat.sendMessage({
        message: prompt,
      });

      const textResponse = response.text;
      const cleanJson = textResponse.replace(/```json|```/g, "").trim();
      const parsedJson = JSON.parse(cleanJson);
      return parsedJson;
    } catch (error) {
      console.error(`[Gemini] Error with ${model}:`, error?.message || error);
      lastError = error;
      if (!isTemporaryGeminiError(error)) {
        throw error;
      }
    }
  }

  throw lastError;
}
