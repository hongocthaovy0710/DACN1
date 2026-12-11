import { db } from "../config/firebase.js";
import { allowAdminLogin, createAdminSession, credentialsMatch } from "../services/adminSessions.js";
import { tripError } from "../services/tripPolicy.js";

const TRIPS_COLLECTION = "trips-ai";

export const adminLogin = async (req, res) => {
  if (!allowAdminLogin(req.ip)) return res.status(429).json({ error: "Too many login attempts. Try again in 15 minutes." });
  const { username, password } = req.body;
  const expectedUser = process.env.ADMIN_USER;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword || expectedPassword.length < 12) {
    return res.status(503).json({ error: "Configure ADMIN_USER and a strong ADMIN_PASSWORD on the server." });
  }

  if (credentialsMatch(username, expectedUser) && credentialsMatch(password, expectedPassword)) {
    return res.json({
      success: true,
      user: { username, role: "admin" },
      ...createAdminSession(username),
    });
  }

  return res.status(401).json({ error: "Invalid username or password." });
};

export const getAllTrips = async (req, res) => {
  try {
    let snapshot;
    try {
      snapshot = await db.collection(TRIPS_COLLECTION).orderBy("createdAt", "desc").get();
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
    const { status } = req.body;
    if (!["confirmed", "rejected"].includes(status)) return res.status(400).json({ error: "Invalid booking status." });

    const docRef = db.collection(TRIPS_COLLECTION).doc(tripId);
    const nextHotel = await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(docRef);
      if (!docSnap.exists) throw tripError(404, "Trip not found.");
      const tripData = docSnap.data();
      if (!tripData.bookedHotel) throw tripError(400, "No hotel booking exists on this trip.");
      const booking = {
        ...tripData.bookedHotel,
        status,
        reviewedAt: new Date().toISOString(),
        reviewedBy: req.admin.username,
      };
      transaction.update(docRef, { bookedHotel: booking });
      return booking;
    });

    return res.json({ success: true, bookedHotel: nextHotel });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error("[Admin] Update hotel status error:", error);
    return res.status(500).json({ error: "Failed to update hotel booking." });
  }
};

export const updateTransportBookingStatus = async (req, res) => {
  try {
    const { tripId, bookingId } = req.params;
    const { status } = req.body;
    if (!["confirmed", "rejected"].includes(status)) return res.status(400).json({ error: "Invalid booking status." });

    const docRef = db.collection(TRIPS_COLLECTION).doc(tripId);
    const updatedBookings = await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(docRef);
      if (!docSnap.exists) throw tripError(404, "Trip not found.");
      const transportBookings = docSnap.data().transportBookings || [];
      if (!transportBookings.some((booking) => booking.id === bookingId)) throw tripError(404, "Booking not found.");
      const bookings = transportBookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status,
              reviewedAt: new Date().toISOString(),
              reviewedBy: req.admin.username,
            }
          : b,
      );
      transaction.update(docRef, { transportBookings: bookings });
      return bookings;
    });

    return res.json({ success: true, transportBookings: updatedBookings });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error("[Admin] Update transport status error:", error);
    return res.status(500).json({ error: "Failed to update transport booking." });
  }
};
