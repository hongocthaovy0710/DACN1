import { useEffect, useState } from "react";
import { BedDouble, CheckCircle2, ExternalLink, Star } from "lucide-react";
import { getPlacePhoto } from "@/services/placePhotoApi";
import { estimateHotelNightlyPrice, formatUsd } from "@/utils/tripHelpers";
import { getHotelStatusMeta } from "../utils/hotelStatus";
import HotelBookingForm from "./HotelBookingForm";

const DEFAULT_HOTEL_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80";

const HotelCard = ({
  hotel,
  trip,
  isBooked = false,
  onBookHotel,
  readOnly = false,
}) => {
  const [placePhoto, setPlacePhoto] = useState(DEFAULT_HOTEL_IMAGE);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const nightlyPrice = estimateHotelNightlyPrice(
    hotel,
    trip?.userSelection?.budget,
  );
  const mapsUrl =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(`${hotel?.hotelName}, ${hotel?.hotelAddress}`);
  const hotelStatusMeta = getHotelStatusMeta(
    trip?.bookedHotel?.status || "pending",
  );

  useEffect(() => {
    if (!hotel?.hotelName) return;

    const loadPhoto = async () => {
      const searchText = `${hotel?.hotelName || ""} ${
        hotel?.hotelAddress || ""
      }`;

      const photoUrl = await getPlacePhoto(searchText);

      setPlacePhoto(photoUrl || hotel?.imageUrl || DEFAULT_HOTEL_IMAGE);
    };

    loadPhoto();
  }, [hotel?.hotelName, hotel?.hotelAddress, hotel?.imageUrl]);

  return (
    hotel && (
      <div
        className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${
          isBooked
            ? "border-emerald-300 ring-2 ring-emerald-100"
            : "border-gray-100"
        }`}
      >
        <div className="h-40 bg-gray-200 relative">
          <img
            src={placePhoto || hotel?.imageUrl || DEFAULT_HOTEL_IMAGE}
            alt={hotel?.hotelName || "Hotel image"}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = hotel?.imageUrl || DEFAULT_HOTEL_IMAGE;
            }}
          />

          <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-md shadow-sm text-xs font-bold flex items-center">
            <Star className="w-3 h-3 text-yellow-400 mr-1 fill-yellow-400" />
            {hotel?.rating || "N/A"}
          </div>

          {isBooked && (
            <span
              className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-md shadow-sm text-xs font-bold ${hotelStatusMeta.className}`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {hotelStatusMeta.label}
            </span>
          )}
        </div>

        <div className="p-5">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1 block">
            Where you'll stay
          </span>

          <h5>{hotel?.hotelName || "Hotel name unavailable"}</h5>

          <p className="text-xs text-gray-500 mt-1 mb-2 line-clamp-1">
            📍 {hotel?.hotelAddress || "Address unavailable"}
          </p>

          <p className="text-sm mt-1 mb-2 line-clamp-3">
            {hotel?.description || "No description available"}
          </p>

          <div className="flexBetween mt-auto pt-3 gap-3">
            <div>
              <h5>{formatUsd(nightlyPrice)}</h5>

              <span className="text-[10px] text-gray-500 font-normal uppercase">
                est per night
              </span>
            </div>

            <div className="flex gap-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-sm font-medium hover:bg-gray-50"
              >
                <ExternalLink className="h-4 w-4" />
                Map
              </a>

              {!readOnly && (
                <button
                  onClick={() => setShowBookingForm((current) => !current)}
                  className={`inline-flex h-8 items-center justify-center rounded-lg px-2.5 text-sm font-medium ${
                    isBooked
                      ? "border border-gray-200 bg-white hover:bg-gray-50"
                      : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  }`}
                >
                  {isBooked ? "Edit" : "Book"}
                </button>
              )}
            </div>
          </div>

          {isBooked && trip?.bookedHotel && !showBookingForm && (
            <div
              className={`mt-4 rounded-xl p-3 text-sm ${hotelStatusMeta.panelClassName}`}
            >
              <div className="flex items-center gap-2 font-bold">
                <BedDouble className="h-4 w-4" />
                {trip.bookedHotel.roomTypeLabel || "Standard Room"},{" "}
                {trip.bookedHotel.guests} guest(s), {trip.bookedHotel.nights}{" "}
                night(s)
              </div>
              <p className={`mt-1 ${hotelStatusMeta.textClassName}`}>
                {formatUsd(trip.bookedHotel.totalPrice)} -{" "}
                {trip.bookedHotel.paymentLabel} - {hotelStatusMeta.label}
              </p>
            </div>
          )}

          {!readOnly && (
            <HotelBookingForm
              hotel={hotel}
              trip={trip}
              onBookHotel={onBookHotel}
              visible={showBookingForm}
              onDone={() => setShowBookingForm(false)}
            />
          )}
        </div>
      </div>
    )
  );
};

export default HotelCard;
