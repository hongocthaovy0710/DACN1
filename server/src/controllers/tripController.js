import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../config/firebase.js";

const COLLECTION_NAME = "trips-ai";

// In-memory fallback cache if Firestore encounters network issues
const localTripsStore = new Map();

export const createTrip = async (req, res) => {
  try {
    const { id, userEmail, userSelection, tripData } = req.body;
    const docId = id || Date.now().toString();

    const tripPayload = {
      id: docId,
      userEmail: userEmail || "",
      userSelection: userSelection || {},
      tripData: tripData || {},
      createdAt: new Date().toISOString(),
    };

    // Save to Firestore
    try {
      await setDoc(doc(db, COLLECTION_NAME, docId), tripPayload);
    } catch (fsError) {
      console.warn("[Trip Controller] Firestore write fallback to local store:", fsError.message);
    }

    localTripsStore.set(docId, tripPayload);

    return res.status(201).json({
      success: true,
      data: tripPayload,
    });
  } catch (error) {
    console.error("[Trip Controller] Create trip error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create trip",
    });
  }
};

export const getTrips = async (req, res) => {
  try {
    const { userEmail } = req.query;
    let trips = [];

    try {
      if (userEmail) {
        const q = query(
          collection(db, COLLECTION_NAME),
          where("userEmail", "==", userEmail)
        );
        const snapshot = await getDocs(q);
        trips = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
      } else {
        // Admin or all trips
        try {
          const q = query(collection(db, COLLECTION_NAME), orderBy("id", "desc"));
          const snapshot = await getDocs(q);
          trips = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
        } catch {
          const snapshot = await getDocs(collection(db, COLLECTION_NAME));
          trips = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
        }
      }
    } catch (fsError) {
      console.warn("[Trip Controller] Firestore read fallback:", fsError.message);
      // Fallback from local store
      trips = Array.from(localTripsStore.values());
      if (userEmail) {
        trips = trips.filter((t) => t.userEmail === userEmail);
      }
    }

    // Merge any locally cached trips not in firestore
    for (const [id, trip] of localTripsStore.entries()) {
      if (!trips.some((t) => t.id === id)) {
        if (!userEmail || trip.userEmail === userEmail) {
          trips.push(trip);
        }
      }
    }

    return res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    console.error("[Trip Controller] Get trips error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to get trips",
    });
  }
};

export const getTripById = async (req, res) => {
  try {
    const { id } = req.params;

    let trip = null;
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        trip = { id: docSnap.id, ...docSnap.data() };
      }
    } catch (fsError) {
      console.warn("[Trip Controller] Firestore getDoc fallback:", fsError.message);
    }

    if (!trip && localTripsStore.has(id)) {
      trip = localTripsStore.get(id);
    }

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    console.error("[Trip Controller] Get trip by ID error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to get trip",
    });
  }
};

export const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, updateData);
    } catch (fsError) {
      console.warn("[Trip Controller] Firestore updateDoc fallback:", fsError.message);
    }

    // Update in local store
    const existing = localTripsStore.get(id) || { id };
    const merged = { ...existing, ...updateData };
    localTripsStore.set(id, merged);

    return res.status(200).json({
      success: true,
      data: merged,
    });
  } catch (error) {
    console.error("[Trip Controller] Update trip error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update trip",
    });
  }
};

export const getSharedTrip = async (req, res) => {
  try {
    const { shareId } = req.params;

    let trip = null;
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where("shareId", "==", shareId),
        where("shareEnabled", "==", true)
      );
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const docSnap = snapshot.docs[0];
        trip = { id: docSnap.id, ...docSnap.data() };
      }
    } catch (fsError) {
      console.warn("[Trip Controller] Firestore shared read fallback:", fsError.message);
    }

    if (!trip) {
      for (const t of localTripsStore.values()) {
        if (t.shareId === shareId && t.shareEnabled) {
          trip = t;
          break;
        }
      }
    }

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Shared trip not found or disabled",
      });
    }

    return res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    console.error("[Trip Controller] Shared trip error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch shared trip",
    });
  }
};

export const updateHotelStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewedBy } = req.body;

    let trip = null;
    const docRef = doc(db, COLLECTION_NAME, id);
    try {
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        trip = docSnap.data();
      }
    } catch {
      trip = localTripsStore.get(id);
    }

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const nextHotel = {
      ...(trip.bookedHotel || {}),
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewedBy || process.env.ADMIN_USER || "admin",
    };

    try {
      await updateDoc(docRef, { bookedHotel: nextHotel });
    } catch (fsError) {
      console.warn("[Trip Controller] Update hotel status fallback:", fsError.message);
    }

    const updatedTrip = { ...trip, bookedHotel: nextHotel, id };
    localTripsStore.set(id, updatedTrip);

    return res.status(200).json({
      success: true,
      data: nextHotel,
    });
  } catch (error) {
    console.error("[Trip Controller] Hotel status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update hotel status",
    });
  }
};

export const updateTransportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { bookingId, status, reviewedBy } = req.body;

    let trip = null;
    const docRef = doc(db, COLLECTION_NAME, id);
    try {
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        trip = docSnap.data();
      }
    } catch {
      trip = localTripsStore.get(id);
    }

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const nextBookings = (trip.transportBookings || []).map((booking) => {
      const currentBookingId =
        booking.id ||
        booking.createdAt ||
        `${booking.vehicleType}-${booking.pickupTime}`;

      if (currentBookingId === bookingId) {
        return {
          ...booking,
          status,
          reviewedAt: new Date().toISOString(),
          reviewedBy: reviewedBy || process.env.ADMIN_USER || "admin",
        };
      }
      return booking;
    });

    try {
      await updateDoc(docRef, { transportBookings: nextBookings });
    } catch (fsError) {
      console.warn("[Trip Controller] Update transport status fallback:", fsError.message);
    }

    const updatedTrip = { ...trip, transportBookings: nextBookings, id };
    localTripsStore.set(id, updatedTrip);

    return res.status(200).json({
      success: true,
      data: nextBookings,
    });
  } catch (error) {
    console.error("[Trip Controller] Transport status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update transport status",
    });
  }
};
