import { getDestination } from "@/utils/tripHelpers";
import EmptyState from "@/components/common/EmptyState";

function CustomersPage({ filteredTrips }) {
  return (
    <section className="section-card">
      <div className="section-title">
        <div>
          <h2>Customers</h2>
          <p>Trips created in the TripBuddy user app.</p>
        </div>
        <span>{filteredTrips.length} trips</span>
      </div>

      {filteredTrips.length === 0 ? (
        <EmptyState text="No trips match your search." />
      ) : (
        <div className="customer-grid">
          {filteredTrips.map((trip) => (
            <article className="customer-card" key={trip.id}>
              <div className="avatar">
                {(trip.userEmail || "?").slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h3>{trip.userEmail || "No email"}</h3>
                <p>{getDestination(trip)}</p>
                <div className="pill-row">
                  <span>{trip.userSelection?.noOfDays || "?"} days</span>
                  <span>{trip.userSelection?.traveler || "traveler"}</span>
                  <span>{trip.userSelection?.budget || "budget"}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CustomersPage;
