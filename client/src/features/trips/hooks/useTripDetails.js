import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tripApi } from "@/services/api";
import {
  estimateHotelNightlyPrice,
  getCoordinates,
  getTripDestination,
} from "@/utils/tripHelpers";
import { toast } from "sonner";
import useDestinationPhoto from "./useDestinationPhoto";

export default function useTripDetails(tripId) {
  const [trip, setTrip] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    if (!tripId) return;
    tripApi
      .getTripById(tripId)
      .then((data) => {
        if (active) setTrip(data);
      })
      .catch((error) => {
        if (!active) return;
        console.log("Error getting trip:", error);
        navigate("/create-trip");
      });
    return () => {
      active = false;
    };
  }, [tripId, navigate]);

  const destination = getTripDestination(trip);

  const photoUrl = useDestinationPhoto(destination);

  const hotels = trip?.tripData?.travelPlan?.hotelsOptions || [];
  const activities = (trip?.tripData?.travelPlan?.itinerary || []).flatMap(
    (day) =>
      (day.activities || []).map((activity) => ({
        dayNumber: day.dayNumber,
        theme: day.theme,
        activity,
      })),
  );
  const totalActivities = activities.length;
  const visitedCount = Object.keys(trip?.visitedPlaces || {}).length;
  const completionPercent = totalActivities
    ? Math.round((visitedCount / totalActivities) * 100)
    : 0;

  const handleBookHotel = async (hotel, bookingDetails = {}) => {
    const bookedHotel = {
      ...hotel,
      status: "pending",
      bookedAt: new Date().toISOString(),
      estimatedNightlyPrice: estimateHotelNightlyPrice(
        hotel,
        trip?.userSelection?.budget,
      ),
      ...bookingDetails,
      coordinates: getCoordinates(hotel),
    };

    const updated = await tripApi.updateTrip(tripId, {
      bookedHotel,
    });

    setTrip(updated || { ...trip, bookedHotel });
    toast.success("Hotel request sent. Waiting for admin confirmation!");
  };

  const buildFavoritePlace = (activityKey, activity, itinerary) => ({
    key: activityKey,
    activityName: activity?.activityName || "",
    description: activity?.description || "",
    imageUrl: activity?.imageUrl || "",
    ticketPrice: activity?.ticketPrice || "",
    timeRange: activity?.timeRange || "",
    dayNumber: itinerary?.dayNumber || "",
    theme: itinerary?.theme || "",
    destination,
    tripId,
    tripName: destination || "Trip",
    savedAt: new Date().toISOString(),
  });

  const handleToggleFavorite = async (activityKey, activity, itinerary) => {
    const nextFavorites = { ...(trip?.favoritePlaces || {}) };

    if (nextFavorites[activityKey]) {
      delete nextFavorites[activityKey];
    } else {
      nextFavorites[activityKey] = buildFavoritePlace(
        activityKey,
        activity,
        itinerary,
      );
    }

    const updated = await tripApi.updateTrip(tripId, {
      favoritePlaces: nextFavorites,
    });

    setTrip(updated || { ...trip, favoritePlaces: nextFavorites });
  };

  const handleToggleVisited = async (activityKey, activity, itinerary) => {
    const nextVisited = { ...(trip?.visitedPlaces || {}) };

    if (nextVisited[activityKey]) {
      delete nextVisited[activityKey];
    } else {
      nextVisited[activityKey] = {
        key: activityKey,
        activityName: activity?.activityName || "",
        dayNumber: itinerary?.dayNumber || "",
        visitedAt: new Date().toISOString(),
      };
    }

    const updated = await tripApi.updateTrip(tripId, {
      visitedPlaces: nextVisited,
    });

    setTrip(updated || { ...trip, visitedPlaces: nextVisited });
  };

  return {
    trip,
    setTrip,
    photoUrl,
    navigate,
    destination,
    hotels,
    totalActivities,
    visitedCount,
    completionPercent,
    handleBookHotel,
    handleToggleFavorite,
    handleToggleVisited,
  };
}
