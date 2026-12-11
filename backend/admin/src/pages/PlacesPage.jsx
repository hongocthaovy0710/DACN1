import { getDestination } from "@/utils/tripHelpers";
import EmptyState from "@/components/common/EmptyState";

function PlacesPage({ allPlaces }) {
  return (
    <section className="section-card">
      <div className="section-title">
        <div>
          <h2>Customer Places</h2>
          <p>Saved places and itinerary activities across all trips.</p>
        </div>
        <span>{allPlaces.length} places</span>
      </div>

      {allPlaces.length === 0 ? (
        <EmptyState text="No customer places yet." />
      ) : (
        <div className="places-grid">
          {allPlaces.map(({ trip, place }) => (
            <article className="place-card" key={place.id}>
              <span>{place.source}</span>
              <h3>{place.name}</h3>
              <p>{place.description || "No description"}</p>
              <footer>
                <strong>{trip.userEmail || "No email"}</strong>
                <em>
                  Day {place.dayNumber || "?"} - {getDestination(trip)}
                </em>
              </footer>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default PlacesPage;
