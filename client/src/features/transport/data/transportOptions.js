export const VEHICLE_OPTIONS = [
  { type: "Motorbike", seats: 1, basePrice: 2.5, pricePerKm: 0.45 },
  { type: "Car 4 seats", seats: 4, basePrice: 4, pricePerKm: 0.75 },
  { type: "Car 7 seats", seats: 7, basePrice: 6, pricePerKm: 0.95 },
  { type: "Airport transfer", seats: 4, basePrice: 10, pricePerKm: 0.7 },
];

export const PROVIDERS = [
  { name: "Kakao T", multiplier: 1, eta: "5-10 min", rating: 4.8 },
  { name: "Uber Taxi", multiplier: 1.12, eta: "8-12 min", rating: 4.7 },
  { name: "Airport Van", multiplier: 1.25, eta: "10-15 min", rating: 4.6 },
];
