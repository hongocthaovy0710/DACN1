import { useState } from "react";
import { Calendar } from "lucide-react";
import usePlaceAutocomplete from "@/hooks/usePlaceAutocomplete";

export default function DestinationStep({ formData, handleInputChange }) {
  const [selected, setSelected] = useState(Boolean(formData.destination));
  const { suggestions, clearSuggestions } = usePlaceAutocomplete(
    formData.destination,
    { enabled: !selected },
  );
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="mb-2">Where's your next adventure?</h3>
        <p>Select your destination and duration (max 5 days).</p>
      </div>

      <div className="space-y-6">
        <label className="text-sm font-medium ml-1">Destination</label>

        <input
          id="destination"
          type="text"
          value={formData.destination}
          placeholder="Search for a city..."
          className="w-full p-3 border rounded-xl mt-2"
          onChange={(e) => {
            handleInputChange("destination", e.target.value);
            setSelected(false);
          }}
        />

        {suggestions.length > 0 && (
          <div className="absolute z-10 w-full bg-white border rounded-xl mt-2 shadow">
            {suggestions.map((item) => (
              <div
                key={item.properties.place_id}
                className="p-3 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  handleInputChange("destination", item.properties.formatted);
                  clearSuggestions();
                  setSelected(true);
                }}
              >
                {item.properties.formatted}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 pt-2">
          <label className="text-sm font-medium ml-1">How many days?</label>

          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

            <input
              type="number"
              min={1}
              max={5}
              placeholder="1"
              value={formData.noOfDays}
              onChange={(e) => handleInputChange("noOfDays", e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all bg-gray-50"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
