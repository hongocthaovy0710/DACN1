import { Search } from "lucide-react";

export default function PickupLocationFields({ booking }) {
  const {
    form,
    setForm,
    handleChange,
    pickupSuggestions,
    clearPickupSuggestions,
    bookedHotel,
    destination,
  } = booking;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <label className="relative text-sm">
        <span className="text-gray-700 font-medium">Pickup</span>
        <Search className="absolute left-3 top-10 h-4 w-4 text-gray-400" />
        <input
          value={form.pickupText}
          onChange={(e) => {
            handleChange("pickupText", e.target.value);
            handleChange("pickupPlace", null);
            clearPickupSuggestions();
          }}
          placeholder="Search airport, station..."
          className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 p-3 pl-9"
        />
        {pickupSuggestions.length > 0 && (
          <div className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
            {pickupSuggestions.map((place) => (
              <button
                key={place.properties.place_id}
                type="button"
                onClick={() => {
                  setForm((current) => ({
                    ...current,
                    pickupText: place.properties.formatted,
                    pickupPlace: place,
                  }));
                  clearPickupSuggestions();
                }}
                className="block w-full p-3 text-left text-sm hover:bg-gray-50"
              >
                {place.properties.formatted}
              </button>
            ))}
          </div>
        )}
      </label>

      <label className="text-sm">
        <span className="text-gray-700 font-medium">Dropoff</span>
        <input
          value={
            bookedHotel
              ? `${bookedHotel.hotelName} - ${bookedHotel.hotelAddress || ""}`
              : destination
          }
          readOnly
          className="mt-1 w-full rounded-lg border border-gray-200 bg-gray-100 p-3"
        />
      </label>
    </div>
  );
}
