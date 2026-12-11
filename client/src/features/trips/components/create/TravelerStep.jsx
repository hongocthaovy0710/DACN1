import { TRAVELER_OPTIONS } from "../../data/tripOptions";

export default function TravelerStep({ formData, handleInputChange }) {
  return (
    <div>
      <div className="space-y-8">
        <div className="text-center">
          <h3 className="mb-2">Who are you traveling with?</h3>
          <p>Customize your experience based on your group.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pt-2">
          {TRAVELER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleInputChange("traveler", opt.id)}
              className={`p-4 rounded-xl border-2 transition-all flexCenter flex-col gap-3 ${
                formData.traveler === opt.id
                  ? "border-indigo-600 bg-indigo-50 shadow-md scale-105"
                  : "border-gray-100 hover:border-indigo-200"
              }`}
            >
              <span className="text-3xl">{opt.icon}</span>
              <div>
                <h5 className="font-bold">{opt.title}</h5>
                <p className="opacity-70">{opt.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
