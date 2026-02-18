import express from "express";
import {
  createVitals,
  getAllVitals,
  getVitalsByPatient,
  updateVitals,
  deleteVitals
} from "../controllers/vitalsController.js";
import { protect } from "../middlewares/authMiddleware.js"; // Import protect middleware

const router = express.Router();

// Create a new vitals record (protected route)
router.post("/", protect, createVitals);

// Get all vitals records
router.get("/", getAllVitals);

// Get vitals for a specific patient by patientId
router.get("/patient/:patientId", getVitalsByPatient);

// Update a vitals record by ID
router.put("/:id", updateVitals);

// Delete a vitals record by ID
router.delete("/:id", deleteVitals);

export default router;


