import usePlaceAutocomplete from "@/hooks/usePlaceAutocomplete";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { tripApi } from "@/services/api";
import {
  calculateDistanceKm,
  getCoordinates,
  getNowDateTimeInput,
  getTripDestination,
  getTripTravelerCount,
} from "@/utils/tripHelpers";
import { VEHICLE_OPTIONS, PROVIDERS } from "../data/transportOptions";

export default function useTransportBooking(
  trip,
  tripId,
  onTripUpdate,
  readOnly,
) {
  const destination = getTripDestination(trip);
  const travelerCount = getTripTravelerCount(trip);
  const bookings = trip?.transportBookings || [];
  const bookedHotel = trip?.bookedHotel;
  const dropoffCoordinates = getCoordinates(bookedHotel);
  const nowDateTime = getNowDateTimeInput();
  const [form, setForm] = useState({
    pickupText: "",
    pickupPlace: null,
    pickupTime: "",
    vehicleType: "Car 4 seats",
    providerName: "Kakao T",
    paymentStatus: "pay_later",
  });
  const {
    suggestions: pickupSuggestions,
    clearSuggestions: clearPickupSuggestions,
  } = usePlaceAutocomplete(form.pickupText, {
    enabled: !readOnly && !form.pickupPlace && form.pickupText.length >= 3,
    delay: 400,
  });

  const selectedVehicle = useMemo(
    () => VEHICLE_OPTIONS.find((vehicle) => vehicle.type === form.vehicleType),
    [form.vehicleType],
  );
  const selectedProvider = useMemo(
    () => PROVIDERS.find((provider) => provider.name === form.providerName),
    [form.providerName],
  );
  const pickupCoordinates = getCoordinates(form.pickupPlace);
  const distanceKm = calculateDistanceKm(pickupCoordinates, dropoffCoordinates);

  const estimatedPrice = useMemo(() => {
    const distance = Number(distanceKm || 0);
    const basePrice =
      selectedVehicle.basePrice + selectedVehicle.pricePerKm * distance;

    return Number((basePrice * selectedProvider.multiplier).toFixed(2));
  }, [distanceKm, selectedProvider.multiplier, selectedVehicle]);

  const handleChange = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleBooking = async () => {
    if (!bookedHotel) {
      return toast.error("Please select a hotel before booking transport.");
    }

    if (!form.pickupPlace || !form.pickupTime) {
      return toast.error("Please select pickup place and time.");
    }

    if (form.pickupTime < nowDateTime) {
      return toast.error("Pickup time cannot be in the past.");
    }

    if (!distanceKm) {
      return toast.error(
        "Distance is missing. Please select pickup from suggestions.",
      );
    }

    const newBooking = {
      id: Date.now().toString(),
      pickup: form.pickupText,
      pickupPlace: form.pickupPlace,
      dropoff: bookedHotel.hotelName,
      dropoffAddress: bookedHotel.hotelAddress,
      dropoffCoordinates,
      pickupTime: form.pickupTime,
      vehicleType: form.vehicleType,
      providerName: form.providerName,
      providerEta: selectedProvider.eta,
      providerRating: selectedProvider.rating,
      distanceKm,
      estimatedPrice,
      paymentStatus: form.paymentStatus,
      paymentLabel: "Pay later",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    const nextBookings = [...bookings, newBooking];

    const updated = await tripApi.updateTrip(tripId, {
      transportBookings: nextBookings,
    });

    onTripUpdate(updated);
    setForm({
      pickupText: "",
      pickupPlace: null,
      pickupTime: "",
      vehicleType: "Car 4 seats",
      providerName: "Kakao T",
      paymentStatus: "pay_later",
    });
    clearPickupSuggestions();
    toast.success("Ride request sent. Waiting for admin confirmation!");
  };

  return {
    travelerCount,
    bookings,
    bookedHotel,
    destination,
    nowDateTime,
    form,
    setForm,
    pickupSuggestions,
    clearPickupSuggestions,
    selectedVehicle,
    selectedProvider,
    distanceKm,
    estimatedPrice,
    handleChange,
    handleBooking,
  };
}
