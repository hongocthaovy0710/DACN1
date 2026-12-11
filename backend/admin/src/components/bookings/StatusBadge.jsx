const statusText = {
  pending: "Pending review",
  confirmed: "Confirmed",
  rejected: "Declined",
};

function StatusBadge({ status }) {
  const normalizedStatus = status || "pending";

  return (
    <span className={`status ${normalizedStatus}`}>
      {statusText[normalizedStatus] || normalizedStatus}
    </span>
  );
}

export default StatusBadge;
