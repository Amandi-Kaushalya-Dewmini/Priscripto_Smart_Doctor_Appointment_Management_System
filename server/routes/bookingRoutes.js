import express from "express";
import {
  confirmOnlinePayment,
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  rescheduleAppointment,
} from "../controllers/bookingController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/payments/online/confirm", requireAuth, confirmOnlinePayment);
router.post("/appointments", requireAuth, createAppointment);
router.get("/appointments/me", requireAuth, getMyAppointments);
router.put("/appointments/:id/cancel", requireAuth, cancelAppointment);
router.put("/appointments/:id/reschedule", requireAuth, rescheduleAppointment);

export default router;

