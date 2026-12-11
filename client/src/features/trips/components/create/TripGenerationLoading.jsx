import { Loader2 } from "lucide-react";

export default function TripGenerationLoading({ formData }) {
  return (
    <div className="min-h-screen bg-white flexCenter flex-col p-4">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-200 rounded-full animate-ping opacity-25" />
        <div className="relative bg-white p-4 rounded-full shadow-xl">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
        </div>
      </div>

      <h3 className="mt-8 text-gray-900">
        Curating your trip to {formData.destination?.split(",")[0]}...
      </h3>

      <p className="mt-2 text-gray-500 animate-pulse">
        Our AI is finding the best hotels and hidden gems...
      </p>
    </div>
  );
}
