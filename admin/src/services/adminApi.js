import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const adminApi = {
  login: async (username, password) => {
    const res = await api.post("/admin/login", { username, password });
    return res.data;
  },

  getAllTrips: async () => {
    const res = await api.get("/admin/trips");
    return res.data.trips;
  },

  updateHotelStatus: async (tripId, status, reviewedBy) => {
    const res = await api.patch(`/admin/trips/${tripId}/hotel`, {
      status,
      reviewedBy,
    });
    return res.data;
  },

  updateTransportStatus: async (tripId, bookingId, status, reviewedBy) => {
    const res = await api.patch(
      `/admin/trips/${tripId}/transport/${bookingId}`,
      {
        status,
        reviewedBy,
      },
    );
    return res.data;
  },
};

export default api;
