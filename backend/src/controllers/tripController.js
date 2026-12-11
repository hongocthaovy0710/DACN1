import { db } from "../config/firebase.js";
import { generateTripWithAI } from "../services/geminiService.js";
import { randomUUID } from "node:crypto";
import { buildTripUpdate, ownsTrip, publicTrip, tripError } from "../services/tripPolicy.js";

const TRIPS_COLLECTION = "trips-ai";

export const generateTrip = async (req, res) => {
  try {
    const { destination, noOfDays, traveler, budget } = req.body;

    if (!destination || !noOfDays || !traveler || !budget) {
      return res.status(400).json({ error: "Missing required trip parameters." });
    }

    if (!["string", "number"].includes(typeof noOfDays) ||
        !Number.isInteger(Number(noOfDays)) || Number(noOfDays) < 1 || Number(noOfDays) > 5 ||
        typeof destination !== "string" || !destination.trim() || destination.length > 300 ||
        !["Solo", "Couple", "Family", "Friends"].includes(traveler) ||
        !["Budget", "Moderate", "Luxury"].includes(budget)) {
      return res.status(400).json({ error: "Choose a destination, 1–5 whole days, traveler and budget." });
    }

    const prompt = `Generate a travel plan for Location: ${destination} for ${noOfDays} days for a ${traveler} traveler on ${budget} budget. Return the result strictly as a single JSON object using camelCase keys, the travel plan with trip note and must feature hotelsOptions array, each hotel with hotelName, hotelAddress, priceRange, imageUrl, rating, description, and a coordinates, alongside an itinerary array of daily plans. Each day must include a dayNumber, theme, and an activities array, where each activity contains activityName, description, imageUrl, ticketPrice, timeRange, timeToTravel and coordinates`;

    console.log(`[Trip] Generating plan for ${destination} (${noOfDays} days)`);
    const tripData = await generateTripWithAI(prompt);

    const docId = randomUUID();
    const newTrip = {
      id: docId,
      userId: req.user.uid,
      userEmail: req.user.email,
      userSelection: {
        destination,
        noOfDays,
        traveler,
        budget,
      },
      tripData,
      createdAt: new Date().toISOString(),
    };

    await db.collection(TRIPS_COLLECTION).doc(docId).set(newTrip);
    console.log(`[Trip] Saved trip ${docId} to Firestore.`);

    return res.status(201).json({ success: true, tripId: docId, trip: newTrip });
  } catch (error) {
    console.error("[Trip] Generate error:", error);
    return res.status(500).json({
      error: "Failed to generate trip.",
    });
  }
};

export const getMyTrips = async (req, res) => {
  try {
    const email = req.user.email;

    const snapshot = await db
      .collection(TRIPS_COLLECTION)
      .where("userEmail", "==", email)
      .get();

    const trips = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })).filter((trip) => ownsTrip(trip, req.user));

    return res.json({ success: true, trips });
  } catch (error) {
    console.error("[Trip] Get my trips error:", error);
    return res.status(500).json({ error: "Failed to fetch user trips." });
  }
};

export const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const docSnap = await db.collection(TRIPS_COLLECTION).doc(id).get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Trip not found." });
    }

    if (!ownsTrip(docSnap.data(), req.user)) {
      return res.status(403).json({ error: "You do not own this trip." });
    }

    return res.json({ success: true, trip: { id: docSnap.id, ...docSnap.data() } });
  } catch (error) {
    console.error("[Trip] Get trip error:", error);
    return res.status(500).json({ error: "Failed to fetch trip." });
  }
};

export const getSharedTrip = async (req, res) => {
  try {
    const { shareId } = req.params;
    const snapshot = await db
      .collection(TRIPS_COLLECTION)
      .where("shareId", "==", shareId)
      .where("shareEnabled", "==", true)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(404).json({ error: "Shared trip not found or disabled." });
    }

    const docSnap = snapshot.docs[0];
    return res.json({ success: true, trip: publicTrip(docSnap.data()) });
  } catch (error) {
    console.error("[Trip] Get shared trip error:", error);
    return res.status(500).json({ error: "Failed to fetch shared trip." });
  }
};

export const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = db.collection(TRIPS_COLLECTION).doc(id);
    await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(docRef);
      if (!docSnap.exists) throw tripError(404, "Trip not found.");
      if (!ownsTrip(docSnap.data(), req.user)) throw tripError(403, "You do not own this trip.");
      transaction.update(docRef, buildTripUpdate(req.body, docSnap.data()));
    });
    const updatedSnap = await docRef.get();

    return res.json({
      success: true,
      trip: { id: updatedSnap.id, ...updatedSnap.data() },
    });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error("[Trip] Update trip error:", error);
    return res.status(500).json({ error: "Failed to update trip." });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = db.collection(TRIPS_COLLECTION).doc(id);
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(docRef);
      if (!snapshot.exists) throw tripError(404, "Trip not found.");
      if (!ownsTrip(snapshot.data(), req.user)) throw tripError(403, "You do not own this trip.");
      transaction.delete(docRef);
    });
    return res.json({ success: true, message: "Trip deleted successfully." });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error("[Trip] Delete trip error:", error);
    return res.status(500).json({ error: "Failed to delete trip." });
  }
};
