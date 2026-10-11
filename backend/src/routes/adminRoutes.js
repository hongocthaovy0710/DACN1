import { Router } from "express";
import {
  adminLogin,
  getAllTrips,
  updateHotelBookingStatus,
  updateTransportBookingStatus,
} from "../controllers/adminController.js";

const router = Router();

router.post("/login", adminLogin);
router.get("/trips", getAllTrips);
router.patch("/trips/:tripId/hotel", updateHotelBookingStatus);
router.patch("/trips/:tripId/transport/:bookingId", updateTransportBookingStatus);

export default router;
