import { useEffect, useMemo, useState } from "react";
import { adminApi, ADMIN_SESSION_KEY } from "@/services/adminApi";
import { getDestination, getTripPlaces } from "@/utils/tripHelpers";

export default function useAdminDashboard() {
  const [isAuthed, setIsAuthed] = useState(() =>
    Boolean(localStorage.getItem(ADMIN_SESSION_KEY)),
  );
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("services");

  useEffect(() => {
    const onExpired = () => {
      setIsAuthed(false);
      setTrips([]);
    };
    window.addEventListener("admin-session-expired", onExpired);
    return () => window.removeEventListener("admin-session-expired", onExpired);
  }, []);

  const loadTrips = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAllTrips();
      setTrips(data || []);
    } catch (error) {
      console.log("Admin load trips error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthed) {
      loadTrips();
    }
  }, [isAuthed]);

  const filteredTrips = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    if (!keyword) return trips;

    return trips.filter((trip) => {
      const haystack = [
        trip.userEmail,
        getDestination(trip),
        trip.bookedHotel?.hotelName,
        trip.bookedHotel?.hotelAddress,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [searchText, trips]);

  const hotelBookings = filteredTrips
    .filter((trip) => trip.bookedHotel)
    .map((trip) => ({ trip, booking: trip.bookedHotel }));

  const transportBookings = filteredTrips.flatMap((trip) =>
    (trip.transportBookings || []).map((booking) => ({ trip, booking })),
  );

  const pendingCount =
    hotelBookings.filter(({ booking }) => booking.status === "pending").length +
    transportBookings.filter(({ booking }) => booking.status === "pending")
      .length;

  const allPlaces = filteredTrips.flatMap((trip) =>
    getTripPlaces(trip).map((place) => ({ trip, place })),
  );

  const updateHotelStatus = async (trip, status) => {
    setUpdatingId(`hotel-${trip.id}`);
    try {
      const res = await adminApi.updateHotelStatus(trip.id, status);
      const nextHotel = res.bookedHotel;

      setTrips((current) =>
        current.map((item) =>
          item.id === trip.id ? { ...item, bookedHotel: nextHotel } : item,
        ),
      );
    } catch (err) {
      console.error("Failed to update hotel status", err);
    } finally {
      setUpdatingId("");
    }
  };

  const updateTransportStatus = async (trip, bookingId, status) => {
    setUpdatingId(`transport-${bookingId}`);
    try {
      const res = await adminApi.updateTransportStatus(
        trip.id,
        bookingId,
        status,
      );
      const nextBookings = res.transportBookings;

      setTrips((current) =>
        current.map((item) =>
          item.id === trip.id
            ? { ...item, transportBookings: nextBookings }
            : item,
        ),
      );
    } catch (err) {
      console.error("Failed to update transport status", err);
    } finally {
      setUpdatingId("");
    }
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } finally {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      setTrips([]);
      setIsAuthed(false);
    }
  };
  return {
    isAuthed,
    setIsAuthed,
    trips,
    loading,
    updatingId,
    searchText,
    setSearchText,
    activeTab,
    setActiveTab,
    loadTrips,
    filteredTrips,
    hotelBookings,
    transportBookings,
    pendingCount,
    allPlaces,
    updateHotelStatus,
    updateTransportStatus,
    logout,
  };
}
