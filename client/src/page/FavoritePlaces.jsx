import { MapPin, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { tripApi } from "@/services/api";

const FavoritePlaces = () => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      navigate("/");
      return;
    }

    setLoading(true);
    tripApi
      .getMyTrips(user.email)
      .then((trips) => {
        const allPlaces = (trips || []).flatMap((trip) => {
          return Object.values(trip?.favoritePlaces || {}).map((place) => ({
            ...place,
            tripId: trip.id,
            tripName:
              place.tripName ||
              trip?.userSelection?.destination ||
              trip?.tripData?.travelPlan?.location ||
              "Trip",
          }));
        });

        setPlaces(allPlaces);
      })
      .catch((error) => {
        console.log("Error loading favorite places", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [navigate]);

  return (
    <div className="max-padd-container py-20 xl:py-28">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Favorite Places</h1>
        <p className="mt-2 text-gray-500">
          Places you starred from your itineraries and may want to revisit.
        </p>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading your favorite places...</p>
      ) : places.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <Star className="mx-auto h-8 w-8 text-amber-400" />
          <h3 className="mt-3 font-semibold text-gray-800">No favorites yet</h3>
          <p className="mt-2 text-gray-500 text-sm">
            You can bookmark places you like from any of your trip itineraries.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {places.map((place, idx) => (
            <div
              key={place.key || idx}
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              {place.imageUrl && (
                <img
                  src={place.imageUrl}
                  alt={place.activityName}
                  className="h-44 w-full object-cover rounded-xl mb-4"
                />
              )}
              <h4 className="font-semibold text-lg text-gray-900">
                {place.activityName}
              </h4>
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={16} className="text-primary" /> {place.tripName}
              </p>
              {place.description && (
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                  {place.description}
                </p>
              )}
              <Link
                to={`/trips/${place.tripId}`}
                className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
              >
                View in trip itinerary &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritePlaces;
