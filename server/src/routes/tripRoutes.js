import { Router } from "express";
import {
  generateTrip,
  getMyTrips,
  getTripById,
  getSharedTrip,
  updateTrip,
  deleteTrip,
} from "../controllers/tripController.js";

const router = Router();

router.post("/generate", generateTrip);
router.get("/my-trips", getMyTrips);
router.get("/share/:shareId", getSharedTrip);
router.get("/:id", getTripById);
router.put("/:id", updateTrip);
router.delete("/:id", deleteTrip);

export default router;
