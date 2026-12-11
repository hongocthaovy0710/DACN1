import { ArrowRight, CheckCircle } from "lucide-react";
import LoginDialog from "@/features/auth/components/LoginDialog";
import DestinationStep from "@/features/trips/components/create/DestinationStep";
import BudgetStep from "@/features/trips/components/create/BudgetStep";
import TravelerStep from "@/features/trips/components/create/TravelerStep";
import TripGenerationLoading from "@/features/trips/components/create/TripGenerationLoading";
import useCreateTrip from "@/features/trips/hooks/useCreateTrip";

const CreateTrip = () => {
  const {
    openDialog,
    setOpenDialog,
    step,
    loading,
    formData,
    handleInputChange,
    handleBack,
    handleNext,
    generateTrip,
  } = useCreateTrip();
  if (loading) return <TripGenerationLoading formData={formData} />;

  return (
    <div className="flex justify-center pt-20 min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-3xl min-h-[86vh] sm:min-h-[80vh] bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col">
        <div className="h-2 bg-indigo-100 w-full">
          <div
            className="h-full bg-indigo-600 transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-5 md:p-12 flex flex-col flex-1">
          <div className="flex justify-center space-x-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${
                  step === s
                    ? "w-8 bg-indigo-600"
                    : step > s
                      ? "w-2 bg-indigo-600"
                      : "w-2 bg-gray-200"
                }`}
              />
            ))}
          </div>

          <div className="flex-1 flex flex-col pt-2 sm:pt-12">
            {/* Step 1: Destination & Days */}
            {step === 1 && (
              <DestinationStep
                formData={formData}
                handleInputChange={handleInputChange}
              />
            )}

            {/* Step 2: Budget */}
            {step === 2 && (
              <BudgetStep
                formData={formData}
                handleInputChange={handleInputChange}
              />
            )}

            {/* Step 3: Traveler Type */}
            {step === 3 && (
              <TravelerStep
                formData={formData}
                handleInputChange={handleInputChange}
              />
            )}
          </div>

          {/* NAVIGATION */}
          <div className="flexBetween pt-6 border-t border-gray-100">
            <button
              onClick={handleBack}
              className={`text-gray-500 hover:text-gray-900 font-medium px-4 py-2 ${
                step === 1 && "invisible"
              }`}
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={
                (step === 1 && !formData.destination) ||
                (step === 1 && !formData.noOfDays) ||
                (step === 2 && !formData.budget) ||
                (step === 3 && !formData.traveler)
              }
              className={`flex items-center px-8 py-3 rounded-xl font-bold text-white transition-all shadow-lg ${
                (step === 1 && !formData.destination) ||
                (step === 1 && !formData.noOfDays) ||
                (step === 2 && !formData.budget) ||
                (step === 3 && !formData.traveler)
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 active:scale-95"
              }`}
            >
              {step === 3 ? "Generate Plan" : "Continue"}
              {step === 3 ? (
                <CheckCircle className="ml-2 w-5 h-5" />
              ) : (
                <ArrowRight className="ml-2 w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
      <LoginDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onLoginSuccess={generateTrip}
      />
    </div>
  );
};

export default CreateTrip;
