export const searchPlaces = async (text, { signal } = {}) => {
  const params = new URLSearchParams({ text, limit: "5", apiKey: import.meta.env.VITE_GEOAPIFY_API_KEY || "" });
  const response = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?${params}`, { signal });
  if (!response.ok) throw new Error("Unable to search places.");
  const data = await response.json();
  return data.features || [];
};
