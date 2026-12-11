import useAdminDashboard from "@/hooks/useAdminDashboard";
import {
  BedDouble,
  Car,
  Clock,
  Compass,
  RefreshCw,
  Search,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import LoginScreen from "@/pages/LoginScreen";
import Sidebar from "@/components/layout/Sidebar";
import HotelRequests from "@/components/bookings/HotelRequests";
import RideRequests from "@/components/bookings/RideRequests";
import CustomersPage from "@/pages/CustomersPage";
import PlacesPage from "@/pages/PlacesPage";

function App() {
  const {
    isAuthed,
    setIsAuthed,
    trips,
    loading,
    updatingId,
    searchText,
    setSearchText,
    activeTab,
    setActiveTab,
    loadTrips,
    filteredTrips,
    hotelBookings,
    transportBookings,
    pendingCount,
    allPlaces,
    updateHotelStatus,
    updateTransportStatus,
    logout,
  } = useAdminDashboard();

  if (!isAuthed) {
    return <LoginScreen onLogin={() => setIsAuthed(true)} />;
  }

  return (
    <main className="admin-shell">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={logout}
      />

      <section className="content">
        <header className="dashboard-hero">
          <div>
            <p>Operations workspace</p>
            <h1>Admin Dashboard</h1>
            <span>
              {pendingCount} pending request{pendingCount === 1 ? "" : "s"} need
              review
            </span>
          </div>
          <button
            className="ghost-button"
            onClick={loadTrips}
            disabled={loading}
          >
            <RefreshCw size={18} className={loading ? "spin" : ""} />
            Refresh data
          </button>
        </header>

        <div className="stats-grid">
          <StatCard
            label="Trips"
            value={trips.length}
            icon={Compass}
            tone="teal"
          />
          <StatCard
            label="Pending"
            value={pendingCount}
            icon={Clock}
            tone="amber"
          />
          <StatCard
            label="Hotel bookings"
            value={hotelBookings.length}
            icon={BedDouble}
            tone="blue"
          />
          <StatCard
            label="Ride bookings"
            value={transportBookings.length}
            icon={Car}
            tone="coral"
          />
        </div>

        <div className="toolbar">
          <Search size={18} />
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by email, destination, or hotel..."
          />
        </div>

        {activeTab === "services" && (
          <div className="section-stack">
            <HotelRequests
              hotelBookings={hotelBookings}
              updatingId={updatingId}
              updateHotelStatus={updateHotelStatus}
            />
            <RideRequests
              transportBookings={transportBookings}
              updatingId={updatingId}
              updateTransportStatus={updateTransportStatus}
            />
          </div>
        )}
        {activeTab === "customers" && (
          <CustomersPage filteredTrips={filteredTrips} />
        )}
        {activeTab === "places" && <PlacesPage allPlaces={allPlaces} />}
      </section>
    </main>
  );
}

export default App;
