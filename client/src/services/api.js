import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const tripApi = {
  generateTrip: async (tripParams) => {
    const res = await api.post("/trips/generate", tripParams);
    return res.data;
  },

  getMyTrips: async (email) => {
    const res = await api.get(`/trips/my-trips?email=${encodeURIComponent(email)}`);
    return res.data.trips;
  },

  getTripById: async (id) => {
    const res = await api.get(`/trips/${id}`);
    return res.data.trip;
  },

  getSharedTrip: async (shareId) => {
    const res = await api.get(`/trips/share/${shareId}`);
    return res.data.trip;
  },

  updateTrip: async (id, data) => {
    const res = await api.put(`/trips/${id}`, data);
    return res.data.trip;
  },

  deleteTrip: async (id) => {
    const res = await api.delete(`/trips/${id}`);
    return res.data;
  },
};

export default api;
