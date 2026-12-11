import { BUDGET_OPTIONS } from "../../data/tripOptions";

export default function BudgetStep({ formData, handleInputChange }) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h3 className="mb-2">What's your budget?</h3>
        <p>We'll find spots that match your wallet.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
        {BUDGET_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handleInputChange("budget", opt.id)}
            className={`p-4 rounded-xl border-2 transition-all flexCenter flex-col gap-3 ${
              formData.budget === opt.id
                ? "border-indigo-600 bg-indigo-50 shadow-md scale-105"
                : "border-gray-100 hover:border-indigo-200"
            }`}
          >
            <div
              className={`p-3 rounded-full ${
                formData.budget === opt.id ? "bg-indigo-100" : "bg-gray-100"
              }`}
            >
              {opt.icon}
            </div>
            <h5 className="font-bold">{opt.label}</h5>
          </button>
        ))}
      </div>
    </div>
  );
}
