import { Car } from "lucide-react";
import useTransportBooking from "../hooks/useTransportBooking";
import TransportBookingForm from "./TransportBookingForm";
import TransportBookingList from "./TransportBookingList";

const TransportBooking = ({ trip, tripId, onTripUpdate, readOnly = false }) => {
  const booking = useTransportBooking(trip, tripId, onTripUpdate, readOnly);
  const { travelerCount, bookedHotel, bookings } = booking;
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h4 className="text-gray-900 flex items-center gap-2">
          <Car className="h-4 w-4 text-indigo-600" />
          Transport Booking
        </h4>
        <span className="text-xs text-gray-500">
          {travelerCount} traveler(s)
        </span>
      </div>

      {!bookedHotel && !readOnly && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
          Please book/select a hotel first. The hotel address will become the
          ride dropoff.
        </p>
      )}

      {!readOnly && <TransportBookingForm booking={booking} />}

      <TransportBookingList bookings={bookings} />
    </section>
  );
};

export default TransportBooking;
