export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const getAllTrips = async () => {
  const response = await fetch(`${API_BASE_URL}/trips`);
  if (!response.ok) {
    throw new Error(`Failed to load trips: ${response.statusText}`);
  }
  const result = await response.json();
  return result.data || [];
};

export const updateHotelStatusApi = async (tripId, status, reviewedBy = "admin") => {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/hotel-status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, reviewedBy }),
  });
  if (!response.ok) {
    throw new Error("Failed to update hotel status");
  }
  const result = await response.json();
  return result.data;
};

export const updateTransportStatusApi = async (
  tripId,
  bookingId,
  status,
  reviewedBy = "admin"
) => {
  const response = await fetch(`${API_BASE_URL}/trips/${tripId}/transport-status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId, status, reviewedBy }),
  });
  if (!response.ok) {
    throw new Error("Failed to update transport status");
  }
  const result = await response.json();
  return result.data;
};

export const adminLoginApi = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return response.json();
};
