import { generateTripWithGemini } from "../services/geminiService.js";

export const generateTrip = async (req, res) => {
  try {
    const { prompt, destination, noOfDays, traveler, budget } = req.body;

    let dynamicPrompt = prompt;
    if (!dynamicPrompt && destination) {
      dynamicPrompt = `Generate a travel plan for Location: ${destination} for ${noOfDays} days for a ${traveler} traveler on ${budget} budget. Return the result strictly as a single JSON object using camelCase keys, the travel plan with trip note and must feature hotelsOptions array, each hotel with hotelName, hotelAddress, priceRange, imageUrl, rating, description, and a coordinates, alongside an itinerary array of daily plans. Each day must include a dayNumber, theme, and an activities array, where each activity contains activityName, description, imageUrl, ticketPrice, timeRange, timeToTravel and coordinates`;
    }

    if (!dynamicPrompt) {
      return res.status(400).json({
        success: false,
        message: "Prompt or destination details are required",
      });
    }

    const tripData = await generateTripWithGemini(dynamicPrompt);
    return res.status(200).json({
      success: true,
      data: tripData,
    });
  } catch (error) {
    console.error("[AI Controller] Error:", error);
    const errorMessage = error?.message || "Generation failed";
    const statusCode = errorMessage.includes("429") ? 429 : 500;

    return res.status(statusCode).json({
      success: false,
      message: errorMessage,
    });
  }
};
