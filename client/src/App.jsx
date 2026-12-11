import { Route, Routes } from "react-router-dom";
import Header from "@/components/layout/Header";
import Home from "@/pages/Home";
import CreateTrip from "@/pages/CreateTrip";
import TripDetails from "@/pages/TripDetails";
import { Toaster } from "sonner";
import MyTrips from "@/pages/MyTrips";
import SharedTrip from "@/pages/SharedTrip";
import FavoritePlaces from "@/pages/FavoritePlaces";

const App = () => {
  return (
    <>
      <Toaster />
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create-trip" element={<CreateTrip />} />
        <Route path="/trips/:tripId" element={<TripDetails />} />
        <Route path="/shared-trip/:shareId" element={<SharedTrip />} />
        <Route path="/my-trips" element={<MyTrips />} />
        <Route path="/favorite-places" element={<FavoritePlaces />} />
      </Routes>
    </>
  );
};

export default App;
