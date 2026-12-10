import { db, verifyFirebaseCredentials } from "../config/firebase.js";
import { generateTripWithAI } from "../services/geminiService.js";

const TRIPS_COLLECTION = "trips-ai";

export const generateTrip = async (req, res) => {
  try {
    const { destination, noOfDays, traveler, budget, userEmail } = req.body;

    if (!destination || !noOfDays || !traveler || !budget) {
      return res.status(400).json({ error: "Missing required trip parameters." });
    }

    if (Number(noOfDays) > 5) {
      return res.status(400).json({ error: "AI can currently generate up to 5 days only." });
    }

    try {
      await verifyFirebaseCredentials();
    } catch (credentialError) {
      console.error("[Trip] Firebase credentials unavailable:", credentialError);
      return res.status(503).json({
        error:
          "Firebase Admin credentials are unavailable. Add backend/serviceAccountKey.json or configure Application Default Credentials, then restart the backend.",
      });
    }

    const prompt = `Generate a travel plan for Location: ${destination} for ${noOfDays} days for a ${traveler} traveler on ${budget} budget. Return the result strictly as a single JSON object using camelCase keys, the travel plan with trip note and must feature hotelsOptions array, each hotel with hotelName, hotelAddress, priceRange, imageUrl, rating, description, and a coordinates, alongside an itinerary array of daily plans. Each day must include a dayNumber, theme, and an activities array, where each activity contains activityName, description, imageUrl, ticketPrice, timeRange, timeToTravel and coordinates`;

    console.log(`[Trip] Generating plan for ${destination} (${noOfDays} days)`);
    const tripData = await generateTripWithAI(prompt);

    const docId = Date.now().toString();
    const newTrip = {
      id: docId,
      userEmail: userEmail || "",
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
      details: error.message || error,
    });
  }
};

export const getMyTrips = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: "Email query param is required." });
    }

    const snapshot = await db
      .collection(TRIPS_COLLECTION)
      .where("userEmail", "==", email)
      .get();

    const trips = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));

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
    return res.json({ success: true, trip: { id: docSnap.id, ...docSnap.data() } });
  } catch (error) {
    console.error("[Trip] Get shared trip error:", error);
    return res.status(500).json({ error: "Failed to fetch shared trip." });
  }
};

export const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const docRef = db.collection(TRIPS_COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Trip not found." });
    }

    await docRef.update(updateData);
    const updatedSnap = await docRef.get();

    return res.json({
      success: true,
      trip: { id: updatedSnap.id, ...updatedSnap.data() },
    });
  } catch (error) {
    console.error("[Trip] Update trip error:", error);
    return res.status(500).json({ error: "Failed to update trip." });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection(TRIPS_COLLECTION).doc(id).delete();
    return res.json({ success: true, message: "Trip deleted successfully." });
  } catch (error) {
    console.error("[Trip] Delete trip error:", error);
    return res.status(500).json({ error: "Failed to delete trip." });
  }
};
