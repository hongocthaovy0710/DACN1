import { useMemo } from "react";
import { Coffee, ExternalLink, MapPin, Star } from "lucide-react";
import { getTripDestination } from "@/utils/tripHelpers";

import { buildFoodSuggestions } from "../utils/foodSuggestions";

const FoodSuggestions = ({ trip }) => {
  const destination = getTripDestination(trip);
  const suggestions = useMemo(
    () => buildFoodSuggestions(destination, trip?.userSelection?.budget),
    [destination, trip?.userSelection?.budget],
  );

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h4 className="text-gray-900 flex items-center gap-2">
          <Coffee className="h-4 w-4 text-orange-600" />
          Food Suggestions
        </h4>
        <span className="text-xs text-gray-500">
          {suggestions.length} places
        </span>
      </div>

      <div className="max-h-[34rem] space-y-3 overflow-y-auto pr-1">
        {suggestions.map((item) => (
          <div key={item.id} className="rounded-xl border border-gray-100 p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wide text-orange-600">
                  {item.meal}
                </span>
                <h5 className="mt-1">{item.name}</h5>
              </div>
              <span className="rounded-full bg-gray-50 px-2 py-1 text-xs font-bold text-gray-700">
                {item.priceLevel}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {item.area || item.cuisine}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {item.rating}
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-700">
              <b>Try:</b> {item.dish}
            </p>
            <p className="mt-2 text-sm">{item.note}</p>
            <a
              href={item.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50"
            >
              <ExternalLink className="h-4 w-4" />
              Open map
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FoodSuggestions;
