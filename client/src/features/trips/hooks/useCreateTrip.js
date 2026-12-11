import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { tripApi } from "@/services/api";

export default function useCreateTrip() {
  const [openDialog, setOpenDialog] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    destination: "",
    noOfDays: "",
    traveler: "",
    budget: "",
  });

  const handleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      generateTrip();
    }
  };

  const generateTrip = async () => {
    const user = localStorage.getItem("user");

    if (!user) {
      return setOpenDialog(true);
    }

    if (
      !formData.destination ||
      !formData.noOfDays ||
      !formData.traveler ||
      !formData.budget
    ) {
      return toast.error("Please fill all details.");
    }

    if (formData.noOfDays > 5) {
      return toast.error("AI can currently generate up to 5 days only.");
    }

    setLoading(true);

    try {
      const result = await tripApi.generateTrip(formData);

      toast.success("Trip generated!");
      navigate(`/trips/${result.tripId}`);
    } catch (error) {
      const errorMessage = error?.response?.data?.error || error?.message || "";

      if (
        errorMessage.includes("429") ||
        errorMessage.includes("Quota exceeded")
      ) {
        toast.error("Rate limit hit! Wait 60s.");
      } else if (
        errorMessage.includes("503") ||
        errorMessage.includes("high demand") ||
        errorMessage.includes("UNAVAILABLE")
      ) {
        toast.error("Gemini đang quá tải, đợi 1-3 phút rồi thử lại nha.");
      } else {
        toast.error(errorMessage || "Generation failed.");
      }
    } finally {
      setLoading(false);
    }
  };
  return {
    openDialog,
    setOpenDialog,
    step,
    loading,
    formData,
    handleInputChange,
    handleBack,
    handleNext,
    generateTrip,
  };
}
