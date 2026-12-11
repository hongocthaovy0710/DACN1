import { CreditCard } from "lucide-react";
import { formatUsd } from "@/utils/tripHelpers";
import { ROOM_TYPES } from "../data/roomTypes";
import useHotelBooking from "../hooks/useHotelBooking";

export default function HotelBookingForm({
  hotel,
  trip,
  onBookHotel,
  onDone,
  visible,
}) {
  const {
    bookingForm,
    handleBookingChange,
    handleConfirmBooking,
    today,
    checkoutDate,
    selectedRoomType,
    nightlyPrice,
    roomNightlyPrice,
    totalPrice,
  } = useHotelBooking(hotel, trip, onBookHotel, onDone);
  if (!visible) return null;
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs font-medium text-gray-700">
          Guests
          <input
            type="number"
            min={1}
            value={bookingForm.guests}
            onChange={(e) => handleBookingChange("guests", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2"
          />
        </label>
        <label className="text-xs font-medium text-gray-700">
          Nights
          <input
            type="number"
            min={1}
            value={bookingForm.nights}
            onChange={(e) => handleBookingChange("nights", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <label className="text-xs font-medium text-gray-700">
          Room type
          <select
            value={bookingForm.roomType}
            onChange={(e) => handleBookingChange("roomType", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2"
          >
            {ROOM_TYPES.map((room) => (
              <option key={room.id} value={room.id}>
                {room.label} - {formatUsd(nightlyPrice * room.multiplier)}
                /night
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs text-gray-500">
          {selectedRoomType.desc} - {formatUsd(roomNightlyPrice)} per night
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs font-medium text-gray-700">
          Check-in
          <input
            type="date"
            min={today}
            value={bookingForm.checkIn}
            onChange={(e) => handleBookingChange("checkIn", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2"
          />
        </label>
        <label className="text-xs font-medium text-gray-700">
          Check-out
          <input
            value={checkoutDate || "Choose check-in"}
            readOnly
            className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-100 p-2"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs font-medium text-gray-700">
          Payment
          <select
            value={bookingForm.paymentStatus}
            onChange={(e) =>
              handleBookingChange("paymentStatus", e.target.value)
            }
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2"
          >
            <option value="pay_later">Pay at hotel</option>
          </select>
        </label>
        <label className="text-xs font-medium text-gray-700">
          Method
          <select
            value={bookingForm.paymentMethod}
            onChange={(e) =>
              handleBookingChange("paymentMethod", e.target.value)
            }
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2"
          >
            <option>Pay at hotel</option>
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg bg-white p-3">
        <div>
          <p className="text-xs text-gray-500">Total hotel price</p>
          <h5>{formatUsd(totalPrice)}</h5>
        </div>
        <button
          onClick={handleConfirmBooking}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-gray-900 px-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          <CreditCard className="h-4 w-4" />
          Confirm
        </button>
      </div>
    </div>
  );
}
