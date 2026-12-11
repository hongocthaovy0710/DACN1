import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";

export const ownsTrip = (trip, user) => trip.userId
  ? trip.userId === user.uid
  : String(trip.userEmail || "").toLowerCase() === user.email.toLowerCase();

export const tripError = (status, message) => Object.assign(new Error(message), { status });

const editableFields = new Set([
  "bookedHotel", "transportBookings", "favoritePlaces", "visitedPlaces",
  "budgetPlan", "tripReview", "tripCompletedAt", "shareEnabled",
]);

const pendingBooking = (booking, paymentLabel) => {
  if (!booking || typeof booking !== "object" || Array.isArray(booking)) {
    throw tripError(400, "Invalid booking.");
  }
  const details = { ...booking };
  delete details.reviewedBy;
  delete details.reviewedAt;
  return { ...details, status: "pending", paymentStatus: "pay_later", paymentLabel };
};

export const buildTripUpdate = (body, trip) => {
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      !Object.keys(body).length || Object.keys(body).some((key) => !editableFields.has(key))) {
    throw tripError(400, "Unsupported trip fields.");
  }
  const update = { ...body };
  if (Object.hasOwn(body, "bookedHotel")) {
    update.bookedHotel = pendingBooking(body.bookedHotel, "Pay at hotel");
  }
  if (Object.hasOwn(body, "transportBookings")) {
    const existing = trip.transportBookings || [];
    const proposed = body.transportBookings;
    // Existing requests, including admin decisions, are immutable for customers.
    if (!Array.isArray(proposed) || proposed.length !== existing.length + 1 ||
        !isDeepStrictEqual(proposed.slice(0, existing.length), existing)) {
      throw tripError(409, "Bookings changed. Refresh the trip and try again.");
    }
    const booking = pendingBooking(proposed.at(-1), "Pay later");
    booking.id = randomUUID();
    booking.createdAt = new Date().toISOString();
    update.transportBookings = [...existing, booking];
  }
  if (Object.hasOwn(body, "shareEnabled")) {
    if (typeof body.shareEnabled !== "boolean") throw tripError(400, "Invalid sharing option.");
    if (body.shareEnabled) {
      update.shareId = trip.shareId || randomUUID();
      update.sharedAt = new Date().toISOString();
    }
  }
  return update;
};

export const publicTrip = (trip) => ({
  userSelection: trip.userSelection,
  tripData: trip.tripData,
});
