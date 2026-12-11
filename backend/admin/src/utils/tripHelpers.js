export const formatUsd = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const formatDate = (value) => {
  if (!value) return "No date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export const getDestination = (trip) =>
  trip?.userSelection?.destination ||
  trip?.tripData?.travelPlan?.destination ||
  "Unknown trip";

export const getTripPlaces = (trip) => {
  const itineraryPlaces = (trip?.tripData?.travelPlan?.itinerary || []).flatMap(
    (day) =>
      (day.activities || []).map((activity) => ({
        id: `${trip.id}-${day.dayNumber}-${activity.activityName}`,
        name: activity.activityName,
        description: activity.description,
        dayNumber: day.dayNumber,
        source: "Itinerary",
      })),
  );

  const favoritePlaces = Object.values(trip?.favoritePlaces || {}).map(
    (place) => ({
      id: `${trip.id}-${place.key}`,
      name: place.activityName,
      description: place.description,
      dayNumber: place.dayNumber,
      source: "Saved place",
    }),
  );

  return [...favoritePlaces, ...itineraryPlaces];
};
