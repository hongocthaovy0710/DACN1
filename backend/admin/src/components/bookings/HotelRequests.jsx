import { Check, Mail, X } from "lucide-react";
import { formatUsd, getDestination } from "@/utils/tripHelpers";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/bookings/StatusBadge";

function HotelRequests({ hotelBookings, updatingId, updateHotelStatus }) {
  return (
    <section className="section-card">
      <div className="section-title">
        <div>
          <h2>Hotel Requests</h2>
          <p>Review stays selected by customers.</p>
        </div>
        <span>{hotelBookings.length} bookings</span>
      </div>

      {hotelBookings.length === 0 ? (
        <EmptyState text="No hotel requests yet." />
      ) : (
        <div className="table-list">
          {hotelBookings.map(({ trip, booking }) => (
            <article className="booking-row" key={`hotel-${trip.id}`}>
              <div className="booking-main">
                <StatusBadge status={booking.status} />
                <h3>{booking.hotelName}</h3>
                <p>{booking.hotelAddress}</p>
                <p className="customer-line">
                  <Mail size={14} />
                  {trip.userEmail || "No email"} - {getDestination(trip)}
                </p>
              </div>
              <div className="booking-meta">
                <strong>
                  {formatUsd(
                    booking.totalPrice || booking.estimatedNightlyPrice,
                  )}
                </strong>
                <span>
                  {booking.roomTypeLabel || "Standard Room"} -{" "}
                  {booking.guests || 1} guest
                  {(booking.guests || 1) === 1 ? "" : "s"} -{" "}
                  {booking.nights || 1} night
                  {(booking.nights || 1) === 1 ? "" : "s"}
                </span>
                <span>Check-in: {booking.checkIn || "No date"}</span>
              </div>
              <div className="row-actions">
                <button
                  className="confirm-button"
                  disabled={updatingId === `hotel-${trip.id}`}
                  onClick={() => updateHotelStatus(trip, "confirmed")}
                >
                  <Check size={16} />
                  Approve
                </button>
                <button
                  className="reject-button"
                  disabled={updatingId === `hotel-${trip.id}`}
                  onClick={() => updateHotelStatus(trip, "rejected")}
                >
                  <X size={16} />
                  Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default HotelRequests;
