import { Plus } from "lucide-react";
import { formatUsd } from "@/utils/tripHelpers";
import { VEHICLE_OPTIONS, PROVIDERS } from "../data/transportOptions";
import PickupLocationFields from "./PickupLocationFields";

export default function TransportBookingForm({ booking }) {
  const {
    form,
    handleChange,
    nowDateTime,
    distanceKm,
    selectedVehicle,
    estimatedPrice,
    bookedHotel,
    handleBooking,
  } = booking;
  return (
    <div className="space-y-3">
      <PickupLocationFields booking={booking} />

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        <label className="text-sm">
          <span className="text-gray-700 font-medium">Time</span>
          <input
            type="datetime-local"
            min={nowDateTime}
            value={form.pickupTime}
            onChange={(e) => handleChange("pickupTime", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 p-3"
          />
        </label>

        <label className="text-sm">
          <span className="text-gray-700 font-medium">Vehicle</span>
          <select
            value={form.vehicleType}
            onChange={(e) => handleChange("vehicleType", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            {VEHICLE_OPTIONS.map((vehicle) => (
              <option key={vehicle.type} value={vehicle.type}>
                {vehicle.type}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="text-gray-700 font-medium">Provider</span>
          <select
            value={form.providerName}
            onChange={(e) => handleChange("providerName", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            {PROVIDERS.map((provider) => (
              <option key={provider.name} value={provider.name}>
                {provider.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="text-gray-700 font-medium">Distance</span>
          <input
            value={distanceKm ? `${distanceKm} km` : "Select pickup"}
            readOnly
            className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-100 p-3"
          />
        </label>

        <label className="text-sm">
          <span className="text-gray-700 font-medium">Payment</span>
          <select
            value={form.paymentStatus}
            onChange={(e) => handleChange("paymentStatus", e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            <option value="pay_later">Pay later</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PROVIDERS.map((provider) => {
          const providerPrice = Number(
            (
              (selectedVehicle.basePrice +
                selectedVehicle.pricePerKm * Number(distanceKm || 0)) *
              provider.multiplier
            ).toFixed(2),
          );

          return (
            <button
              key={provider.name}
              type="button"
              onClick={() => handleChange("providerName", provider.name)}
              className={`rounded-xl border p-3 text-left ${
                form.providerName === provider.name
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-gray-100 bg-white"
              }`}
            >
              <h5>{provider.name}</h5>
              <p>
                {provider.eta} - {provider.rating} rating
              </p>
              <p className="mt-1 font-bold text-indigo-700">
                {distanceKm ? formatUsd(providerPrice) : "Choose pickup"}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-indigo-50 p-3">
        <p className="font-semibold text-indigo-700">
          Estimated price: {formatUsd(estimatedPrice)}
        </p>
        <button
          onClick={handleBooking}
          disabled={!bookedHotel || !form.pickupPlace || !distanceKm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Book ride
        </button>
      </div>
    </div>
  );
}
