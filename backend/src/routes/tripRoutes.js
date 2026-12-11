import { Router } from "express";
import { requireUser } from "../middleware/auth.js";
import {
  generateTrip,
  getMyTrips,
  getTripById,
  getSharedTrip,
  updateTrip,
  deleteTrip,
} from "../controllers/tripController.js";

const router = Router();

router.get("/share/:shareId", getSharedTrip);
router.use(requireUser);
router.post("/generate", generateTrip);
router.get("/my-trips", getMyTrips);
router.get("/:id", getTripById);
router.put("/:id", updateTrip);
router.delete("/:id", deleteTrip);

export default router;
