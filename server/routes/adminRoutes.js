import express from "express";
import {
  adminUpload,
  getAdminProfile,
  updateAdminProfile,
  getAppointmentReport,
  getDoctorReport,
  getPatientReport,
} from "../controllers/adminController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/profile", requireAuth, requireAdmin, getAdminProfile);
router.put("/profile", requireAuth, requireAdmin, adminUpload.single("image"), updateAdminProfile);

router.get("/reports/appointments", requireAuth, requireAdmin, getAppointmentReport);
router.get("/reports/doctors", requireAuth, requireAdmin, getDoctorReport);
router.get("/reports/patients", requireAuth, requireAdmin, getPatientReport);

export default router;

