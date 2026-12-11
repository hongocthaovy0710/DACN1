import { formatUsd, getTripDestination } from "./tripHelpers.js";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

export const createPrintableHtml = (trip) => {
  const destination = getTripDestination(trip);
  const itinerary = trip?.tripData?.travelPlan?.itinerary || [];
  const hotels = trip?.tripData?.travelPlan?.hotelsOptions || [];
  const transportBookings = trip?.transportBookings || [];
  const foodSuggestions = trip?.foodSuggestions || [];
  const budgetPlan = trip?.budgetPlan;
  const bookedHotel = trip?.bookedHotel;

  return `
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(destination || "TripBuddy Plan")}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #222; margin: 32px; }
          h1 { margin-bottom: 4px; }
          h2 { margin-top: 28px; border-bottom: 1px solid #ddd; padding-bottom: 8px; }
          .muted { color: #666; }
          .card { border: 1px solid #ddd; border-radius: 8px; padding: 14px; margin: 10px 0; }
          .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          @media print { button { display: none; } body { margin: 18px; } }
        </style>
      </head>
      <body>
        <button onclick="window.print()">Save as PDF</button>
        <h1>${escapeHtml(destination || "TripBuddy Plan")}</h1>
        <p class="muted">${escapeHtml(trip?.tripData?.travelPlan?.tripNote || "")}</p>

        <h2>Overview</h2>
        <div class="grid">
          <div class="card">Budget: ${escapeHtml(trip?.userSelection?.budget || "")}</div>
          <div class="card">Traveler: ${escapeHtml(trip?.userSelection?.traveler || "")}</div>
          <div class="card">Days: ${escapeHtml(trip?.userSelection?.noOfDays || "")}</div>
          <div class="card">Total Budget: ${escapeHtml(formatUsd(budgetPlan?.totalBudget || 0))}</div>
        </div>

        <h2>Daily Plan</h2>
        ${itinerary
          .map(
            (day) => `
              <div class="card">
                <h3>Day ${escapeHtml(day.dayNumber)}: ${escapeHtml(day.theme || "")}</h3>
                ${(day.activities || [])
                  .map(
                    (activity) => `
                      <p><strong>${escapeHtml(activity.timeRange || "")}</strong> - ${escapeHtml(activity.activityName || "")}</p>
                      <p class="muted">${escapeHtml(activity.description || "")}</p>
                    `,
                  )
                  .join("")}
              </div>
            `,
          )
          .join("")}

        <h2>Hotel Booking</h2>
        ${
          bookedHotel
            ? `
              <div class="card">
                <strong>${escapeHtml(bookedHotel.hotelName || "")}</strong>
                <p>${escapeHtml(bookedHotel.hotelAddress || "")}</p>
                <p>${escapeHtml(bookedHotel.roomTypeLabel || "Standard Room")}, ${escapeHtml(bookedHotel.guests || 1)} guest(s), ${escapeHtml(bookedHotel.nights || 1)} night(s)</p>
                <p>${escapeHtml(formatUsd(bookedHotel.totalPrice || bookedHotel.estimatedNightlyPrice || 0))} - ${escapeHtml(bookedHotel.paymentLabel || "Pay later")}</p>
              </div>
            `
            : hotels
                .map(
                  (hotel) => `
                    <div class="card">
                      <strong>${escapeHtml(hotel.hotelName || "")}</strong>
                      <p>${escapeHtml(hotel.hotelAddress || "")}</p>
                      <p>${escapeHtml(hotel.priceRange || "")} - Rating: ${escapeHtml(hotel.rating || "")}</p>
                    </div>
                  `,
                )
                .join("")
        }

        <h2>Transport</h2>
        ${transportBookings
          .map(
            (booking) => `
              <div class="card">
                <strong>${escapeHtml(booking.vehicleType)}</strong>
                <p>${escapeHtml(booking.pickup)} to ${escapeHtml(booking.dropoff)}</p>
                <p>${escapeHtml(booking.pickupTime)} - ${escapeHtml(formatUsd(booking.estimatedPrice))} - ${escapeHtml(booking.paymentLabel || "Pay later")}</p>
              </div>
            `,
          )
          .join("")}

        <h2>Food Suggestions</h2>
        ${foodSuggestions
          .map(
            (food) => `
              <div class="card">
                <strong>${escapeHtml(food.meal)}: ${escapeHtml(food.name)}</strong>
                <p>${escapeHtml(food.cuisine)} - ${escapeHtml(food.priceLevel)} - Rating: ${escapeHtml(food.rating)}</p>
                <p>${escapeHtml(food.note)}</p>
              </div>
            `,
          )
          .join("")}
      </body>
    </html>
  `;
};

