import { useEffect, useState } from "react";
import { getPlacePhoto } from "@/services/placePhotoApi";
import { getDestinationImage } from "../utils/destinationImages";

export default function useDestinationPhoto(destination) {
  const [photoUrl, setPhotoUrl] = useState("/private.png");
  useEffect(() => {
    if (!destination) return;

    const fetchPhoto = async () => {
      const url = await getPlacePhoto(destination);

      if (url && url !== "/private.png") {
        setPhotoUrl(url);
      } else {
        setPhotoUrl(getDestinationImage(destination));
      }
    };

    fetchPhoto();
  }, [destination]);

  return photoUrl;
}
