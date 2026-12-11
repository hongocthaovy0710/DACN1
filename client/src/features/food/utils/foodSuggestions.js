import { FOOD_BY_CITY } from "../data/cityFoods.js";

const getCityFood = (destination) => {
  const city = String(destination || "").toLowerCase();
  const key = Object.keys(FOOD_BY_CITY).find((name) => city.includes(name));

  return key ? FOOD_BY_CITY[key] : null;
};

export const buildFoodSuggestions = (destination, budget) => {
  const city = destination || "your destination";
  const budgetText = String(budget || "").toLowerCase();
  const priceLevel = budgetText.includes("luxury")
    ? "$$$"
    : budgetText.includes("budget")
      ? "$"
      : "$$";
  const cityFoods = getCityFood(destination);

  const suggestions = cityFoods || [
    {
      id: "breakfast",
      meal: "Breakfast",
      name: `Best rated local breakfast in ${city}`,
      cuisine: "Local breakfast",
      area: "Near your first activity",
      dish: "Signature local breakfast",
      rating: 4.3,
      note: "Use the map link to choose the nearest high-rated option.",
    },
    {
      id: "lunch",
      meal: "Lunch",
      name: `Popular lunch restaurant in ${city}`,
      cuisine: "Casual dining",
      area: "Central area",
      dish: "Local lunch set",
      rating: 4.2,
      note: "Useful around midday when you want something close and quick.",
    },
    {
      id: "dinner",
      meal: "Dinner",
      name: `Recommended dinner spot in ${city}`,
      cuisine: "Dinner restaurant",
      area: "Nightlife or riverside area",
      dish: "Popular dinner menu",
      rating: 4.3,
      note: "Best saved for the end of the day after sightseeing.",
    },
  ];

  return suggestions.map((item) => ({
    ...item,
    priceLevel,
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(`${item.name} ${item.area || ""} ${city}`),
  }));
};
