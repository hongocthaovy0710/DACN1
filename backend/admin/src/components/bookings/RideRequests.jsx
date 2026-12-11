import { Check, Mail, X } from "lucide-react";
import { formatUsd, formatDate, getDestination } from "@/utils/tripHelpers";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/bookings/StatusBadge";

function RideRequests({
  transportBookings,
  updatingId,
  updateTransportStatus,
}) {
  return (
    <section className="section-card">
      <div className="section-title">
        <div>
          <h2>Ride Requests</h2>
          <p>Confirm customer transport bookings.</p>
        </div>
        <span>{transportBookings.length} bookings</span>
      </div>

      {transportBookings.length === 0 ? (
        <EmptyState text="No ride requests yet." />
      ) : (
        <div className="table-list">
          {transportBookings.map(({ trip, booking }) => (
            <article
              className="booking-row"
              key={`transport-${trip.id}-${booking.id}`}
            >
              <div className="booking-main">
                <StatusBadge status={booking.status} />
                <h3>{booking.vehicleType}</h3>
                <p>
                  {booking.pickup} to {booking.dropoff}
                </p>
                <p className="customer-line">
                  <Mail size={14} />
                  {trip.userEmail || "No email"} - {getDestination(trip)}
                </p>
              </div>
              <div className="booking-meta">
                <strong>{formatUsd(booking.estimatedPrice)}</strong>
                <span>
                  {booking.providerName} - {booking.distanceKm} km
                </span>
                <span>{formatDate(booking.pickupTime)}</span>
              </div>
              <div className="row-actions">
                <button
                  className="confirm-button"
                  disabled={updatingId === `transport-${booking.id}`}
                  onClick={() =>
                    updateTransportStatus(trip, booking.id, "confirmed")
                  }
                >
                  <Check size={16} />
                  Approve
                </button>
                <button
                  className="reject-button"
                  disabled={updatingId === `transport-${booking.id}`}
                  onClick={() =>
                    updateTransportStatus(trip, booking.id, "rejected")
                  }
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

export default RideRequests;
