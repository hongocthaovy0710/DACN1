export const getHotelStatusMeta = (hotelStatus) => {
  return hotelStatus === "confirmed"
    ? {
        label: "Booked",
        className: "bg-emerald-600 text-white",
        panelClassName: "bg-emerald-50 text-emerald-800",
        textClassName: "text-emerald-700",
      }
    : hotelStatus === "rejected"
      ? {
          label: "Rejected",
          className: "bg-red-600 text-white",
          panelClassName: "bg-red-50 text-red-800",
          textClassName: "text-red-700",
        }
      : {
          label: "Pending admin",
          className: "bg-amber-500 text-white",
          panelClassName: "bg-amber-50 text-amber-800",
          textClassName: "text-amber-700",
        };
};
