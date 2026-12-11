import { useParams } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { Calendar } from "lucide-react";
import Itinerary from "@/features/trips/components/Itinerary";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import HotelCard from "@/features/hotels/components/HotelCard";
import Autoplay from "embla-carousel-autoplay";
import TripStats from "@/features/trips/components/TripStats";
import BudgetPlanner from "@/features/budget/components/BudgetPlanner";
import FoodSuggestions from "@/features/food/components/FoodSuggestions";
import TransportBooking from "@/features/transport/components/TransportBooking";
import TripShareActions from "@/features/trips/components/TripShareActions";
import TripCompletionPanel from "@/features/trips/components/TripCompletionPanel";

import useTripDetails from "@/features/trips/hooks/useTripDetails";
import { getDestinationImage } from "@/features/trips/utils/destinationImages";

const TripDetails = () => {
  const { tripId } = useParams();
  const {
    trip,
    setTrip,
    photoUrl,
    navigate,
    destination,
    hotels,
    totalActivities,
    visitedCount,
    completionPercent,
    handleBookHotel,
    handleToggleFavorite,
    handleToggleVisited,
  } = useTripDetails(tripId);

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading trip...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="min-h-screen bg-background">
        <div className="relative h-[22rem] md:h-[28rem] bg-gray-900">
          <img
            src={photoUrl}
            alt={destination || "Trip destination"}
            className="w-full h-full object-cover opacity-60"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getDestinationImage(destination);
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 text-white px-8 pb-10">
            <button
              onClick={() => navigate("/create-trip")}
              className="flex items-center gap-2 mb-4 text-sm bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full hover:bg-white/30 transition-colors"
            >
              <FaArrowLeftLong />
              Plan Another Trip
            </button>

            <h1 className="mb-2 text-4xl font-bold">
              {destination || "Trip Details"}
            </h1>

            <p className="max-w-2xl mb-10 text-gray-300">
              {trip?.tripData?.travelPlan?.tripNote?.split(".")[0]}
            </p>
          </div>
        </div>

        <div className="max-padd-container py-12">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column -> Itineraries */}
            <div className="lg:col-span-2 space-y-6">
              <div className="sm:bg-white rounded-2xl sm:shadow-sm sm:border border-gray-100 sm:p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-indigo-600" />
                  Your Daily Plan
                </h2>

                <Itinerary
                  trip={trip}
                  onToggleFavorite={handleToggleFavorite}
                  onToggleVisited={handleToggleVisited}
                />
              </div>

              <TransportBooking
                trip={trip}
                tripId={tripId}
                onTripUpdate={setTrip}
              />
            </div>

            {/* Right Column -> Hotels & Trip Summary */}
            <div className="space-y-6">
              <Carousel
                plugins={[
                  Autoplay({
                    delay: 3000,
                  }),
                ]}
              >
                <CarouselContent>
                  {hotels.map((hotel, index) => (
                    <CarouselItem key={index}>
                      <HotelCard
                        hotel={hotel}
                        trip={trip}
                        isBooked={
                          trip?.bookedHotel?.hotelName === hotel?.hotelName
                        }
                        onBookHotel={handleBookHotel}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>

              <TripStats trip={trip} />

              <TripCompletionPanel
                trip={trip}
                tripId={tripId}
                onTripUpdate={setTrip}
                totalActivities={totalActivities}
                visitedCount={visitedCount}
                completionPercent={completionPercent}
              />

              <BudgetPlanner
                trip={trip}
                tripId={tripId}
                onTripUpdate={setTrip}
              />

              <FoodSuggestions
                trip={trip}
                tripId={tripId}
                onTripUpdate={setTrip}
              />

              <TripShareActions
                trip={trip}
                tripId={tripId}
                onTripUpdate={setTrip}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetails;
