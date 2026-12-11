import { Router } from "express";
import { bearerToken, requireAdmin } from "../middleware/auth.js";
import { revokeAdminSession } from "../services/adminSessions.js";
import {
  adminLogin,
  getAllTrips,
  updateHotelBookingStatus,
  updateTransportBookingStatus,
} from "../controllers/adminController.js";

const router = Router();

router.post("/login", adminLogin);
router.use(requireAdmin);
router.post("/logout", (req, res) => {
  revokeAdminSession(bearerToken(req));
  res.json({ success: true });
});
router.get("/trips", getAllTrips);
router.patch("/trips/:tripId/hotel", updateHotelBookingStatus);
router.patch("/trips/:tripId/transport/:bookingId", updateTransportBookingStatus);

export default router;
