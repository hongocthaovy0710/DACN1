import { db } from "../config/firebase.js";

const TRIPS_COLLECTION = "trips-ai";

export const adminLogin = async (req, res) => {
  const { username, password } = req.body;
  const expectedUser = process.env.ADMIN_USER || "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD || "12345";

  if (username === expectedUser && password === expectedPassword) {
    return res.json({
      success: true,
      user: { username, role: "admin" },
      token: "admin-session-token", // Could be JWT if needed
    });
  }

  return res.status(401).json({ error: "Invalid username or password." });
};

export const getAllTrips = async (req, res) => {
  try {
    let snapshot;
    try {
      snapshot = await db.collection(TRIPS_COLLECTION).orderBy("id", "desc").get();
    } catch {
      snapshot = await db.collection(TRIPS_COLLECTION).get();
    }

    const trips = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));

    return res.json({ success: true, trips });
  } catch (error) {
    console.error("[Admin] Get all trips error:", error);
    return res.status(500).json({ error: "Failed to fetch trips for admin." });
  }
};

export const updateHotelBookingStatus = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { status, reviewedBy } = req.body;

    const docRef = db.collection(TRIPS_COLLECTION).doc(tripId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Trip not found." });
    }

    const tripData = docSnap.data();
    if (!tripData.bookedHotel) {
      return res.status(400).json({ error: "No hotel booking exists on this trip." });
    }

    const nextHotel = {
      ...tripData.bookedHotel,
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewedBy || process.env.ADMIN_USER || "admin",
    };

    await docRef.update({ bookedHotel: nextHotel });

    return res.json({ success: true, bookedHotel: nextHotel });
  } catch (error) {
    console.error("[Admin] Update hotel status error:", error);
    return res.status(500).json({ error: "Failed to update hotel booking." });
  }
};

export const updateTransportBookingStatus = async (req, res) => {
  try {
    const { tripId, bookingId } = req.params;
    const { status, reviewedBy } = req.body;

    const docRef = db.collection(TRIPS_COLLECTION).doc(tripId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Trip not found." });
    }

    const tripData = docSnap.data();
    const transportBookings = tripData.transportBookings || [];

    const updatedBookings = transportBookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            status,
            reviewedAt: new Date().toISOString(),
            reviewedBy: reviewedBy || process.env.ADMIN_USER || "admin",
          }
        : b,
    );

    await docRef.update({ transportBookings: updatedBookings });

    return res.json({ success: true, transportBookings: updatedBookings });
  } catch (error) {
    console.error("[Admin] Update transport status error:", error);
    return res.status(500).json({ error: "Failed to update transport booking." });
  }
};
