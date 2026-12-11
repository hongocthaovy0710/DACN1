import axios from "axios";
import { auth } from "./firebaseConfig";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (config.url.startsWith("/trips/share/")) return config;
  await auth.authStateReady();
  if (!auth.currentUser) {
    localStorage.removeItem("user");
    toast.error("Please sign in again to continue.");
    throw new Error("Please sign in again.");
  }
  config.headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  return config;
});

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401) {
    localStorage.removeItem("user");
    toast.error("Session expired. Please sign in again.");
  }
  return Promise.reject(error);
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
