import {
  Compass,
  LayoutDashboard,
  LogOut,
  MapPin,
  UserRound,
} from "lucide-react";

function Sidebar({ activeTab, onTabChange, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Compass size={24} />
        </div>
        <div>
          <strong>TripBuddy</strong>
          <span>Admin Console</span>
        </div>
      </div>

      <nav>
        <button
          className={activeTab === "services" ? "active" : ""}
          onClick={() => onTabChange("services")}
        >
          <LayoutDashboard size={18} />
          Service Queue
        </button>
        <button
          className={activeTab === "customers" ? "active" : ""}
          onClick={() => onTabChange("customers")}
        >
          <UserRound size={18} />
          Customers
        </button>
        <button
          className={activeTab === "places" ? "active" : ""}
          onClick={() => onTabChange("places")}
        >
          <MapPin size={18} />
          Places
        </button>
      </nav>

      <div className="admin-profile">
        <span>AD</span>
        <div>
          <strong>Admin</strong>
          <p>Signed in</p>
        </div>
      </div>

      <button className="logout-button" onClick={onLogout}>
        <LogOut size={18} />
        Sign out
      </button>
    </aside>
  );
}

export default Sidebar;
