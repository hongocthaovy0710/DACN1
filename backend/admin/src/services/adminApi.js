import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const ADMIN_SESSION_KEY = "tripbuddy_admin_session";
api.interceptors.request.use((config) => {
  if (config.url === "/admin/login") return config;
  try {
    const session = JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY));
    if (session?.token)
      config.headers.Authorization = `Bearer ${session.token}`;
  } catch {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.url !== "/admin/login"
    ) {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      window.dispatchEvent(new Event("admin-session-expired"));
    }
    return Promise.reject(error);
  },
);

export const adminApi = {
  logout: () => api.post("/admin/logout"),
  login: async (username, password) => {
    const res = await api.post("/admin/login", { username, password });
    return res.data;
  },

  getAllTrips: async () => {
    const res = await api.get("/admin/trips");
    return res.data.trips;
  },

  updateHotelStatus: async (tripId, status) => {
    const res = await api.patch(`/admin/trips/${tripId}/hotel`, {
      status,
    });
    return res.data;
  },

  updateTransportStatus: async (tripId, bookingId, status) => {
    const res = await api.patch(
      `/admin/trips/${tripId}/transport/${bookingId}`,
      {
        status,
      },
    );
    return res.data;
  },
};

export default api;
