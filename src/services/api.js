import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000, // 60s for AI generation
});

// AI endpoints
export const generateTripAI = async (prompt, tripOptions = {}) => {
  const response = await apiClient.post("/ai/generate", {
    prompt,
    ...tripOptions,
  });
  return response.data?.data;
};

// Trip CRUD endpoints
export const createTrip = async (tripPayload) => {
  const response = await apiClient.post("/trips", tripPayload);
  return response.data?.data;
};

export const getTripById = async (id) => {
  const response = await apiClient.get(`/trips/${id}`);
  return response.data?.data;
};

export const getUserTrips = async (userEmail) => {
  const response = await apiClient.get("/trips", {
    params: { userEmail },
  });
  return response.data?.data || [];
};

export const getAllTrips = async () => {
  const response = await apiClient.get("/trips");
  return response.data?.data || [];
};

export const updateTrip = async (id, updateData) => {
  const response = await apiClient.put(`/trips/${id}`, updateData);
  return response.data?.data;
};

export const getSharedTrip = async (shareId) => {
  const response = await apiClient.get(`/trips/share/${shareId}`);
  return response.data?.data;
};

// Admin status updates
export const updateHotelStatusApi = async (id, status, reviewedBy = "admin") => {
  const response = await apiClient.patch(`/trips/${id}/hotel-status`, {
    status,
    reviewedBy,
  });
  return response.data?.data;
};

export const updateTransportStatusApi = async (
  id,
  bookingId,
  status,
  reviewedBy = "admin"
) => {
  const response = await apiClient.patch(`/trips/${id}/transport-status`, {
    bookingId,
    status,
    reviewedBy,
  });
  return response.data?.data;
};

export const adminLoginApi = async (username, password) => {
  const response = await apiClient.post("/admin/login", {
    username,
    password,
  });
  return response.data;
};

export default apiClient;
