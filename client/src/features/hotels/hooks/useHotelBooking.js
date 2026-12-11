import { useState } from "react";
import { toast } from "sonner";
import {
  addDaysToDateInput,
  estimateHotelNightlyPrice,
  getTodayDateInput,
  getTripDays,
  getTripTravelerCount,
} from "@/utils/tripHelpers";
import { ROOM_TYPES } from "../data/roomTypes";

export default function useHotelBooking(hotel, trip, onBookHotel, onDone) {
  const defaultGuests = getTripTravelerCount(trip);
  const defaultNights = Math.max(1, getTripDays(trip) - 1);
  const today = getTodayDateInput();
  const [bookingForm, setBookingForm] = useState({
    guests: defaultGuests,
    roomType: "standard",
    nights: defaultNights,
    checkIn: "",
    paymentMethod: "Pay at hotel",
    paymentStatus: "pay_later",
  });
  const nightlyPrice = estimateHotelNightlyPrice(
    hotel,
    trip?.userSelection?.budget,
  );
  const selectedRoomType =
    ROOM_TYPES.find((room) => room.id === bookingForm.roomType) ||
    ROOM_TYPES[0];
  const roomNightlyPrice = Number(
    (nightlyPrice * selectedRoomType.multiplier).toFixed(2),
  );
  const checkoutDate = addDaysToDateInput(
    bookingForm.checkIn,
    bookingForm.nights,
  );
  const totalPrice =
    roomNightlyPrice * Number(bookingForm.nights || defaultNights);
  const handleBookingChange = (name, value) => {
    setBookingForm((current) => {
      const nextForm = { ...current, [name]: value };

      return nextForm;
    });
  };

  const handleConfirmBooking = () => {
    if (!bookingForm.checkIn) {
      toast.error("Please choose check-in date.");
      return;
    }

    if (bookingForm.checkIn < today) {
      toast.error("Check-in date cannot be in the past.");
      return;
    }

    if (Number(bookingForm.nights || 0) < 1) {
      toast.error("Nights must be at least 1.");
      return;
    }

    onBookHotel?.(hotel, {
      ...bookingForm,
      guests: Number(bookingForm.guests || defaultGuests),
      nights: Number(bookingForm.nights || defaultNights),
      checkOut: checkoutDate,
      roomType: selectedRoomType.id,
      roomTypeLabel: selectedRoomType.label,
      nightlyPrice,
      roomNightlyPrice,
      totalPrice,
      paymentLabel: "Pay at hotel",
    });
    onDone();
  };

  return {
    bookingForm,
    handleBookingChange,
    handleConfirmBooking,
    today,
    checkoutDate,
    selectedRoomType,
    nightlyPrice,
    roomNightlyPrice,
    totalPrice,
  };
}
