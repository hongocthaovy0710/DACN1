import express from "express";
import {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  getSharedTrip,
  updateHotelStatus,
  updateTransportStatus,
} from "../controllers/tripController.js";

const router = express.Router();

router.get("/share/:shareId", getSharedTrip);
router.get("/:id", getTripById);
router.get("/", getTrips);
router.post("/", createTrip);
router.put("/:id", updateTrip);
router.patch("/:id/hotel-status", updateHotelStatus);
router.patch("/:id/transport-status", updateTransportStatus);

export default router;
