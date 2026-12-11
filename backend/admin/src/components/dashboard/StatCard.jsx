function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <article className={`stat-card ${tone || ""}`}>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
      <span className="stat-icon">
        <Icon size={22} />
      </span>
    </article>
  );
}

export default StatCard;
