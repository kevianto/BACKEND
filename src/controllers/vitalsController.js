import mongoose from "mongoose";
import Vitals from "../models/Vitals.js";
import Patient from "../models/Patient.js";

/**
 * @desc    Create new vitals record for a patient
 * @route   POST /api/vitals
 */
export const createVitals = async (req, res) => {
  try {
    console.log("Received vitals data:", req.body);

    const { patientId, height, weight, recordedAt } = req.body;

    // Ensure patient exists
    const patient = await Patient.findOne({ patientId });
    if (!patient) {
      console.log(`Patient with patientId ${patientId} not found.`);
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    const vitalsData = {
      patient: patient._id,
      height,
      weight,
    };

    // If recordedAt is provided and valid, use it. Otherwise, model default will apply.
    if (recordedAt) {
      const parsedDate = new Date(recordedAt);
      if (isNaN(parsedDate.getTime())) {
        console.log(`Invalid recordedAt date format: ${recordedAt}`);
        return res.status(400).json({
          success: false,
          message: "Invalid recordedAt date format. Please use a valid date string."
        });
      }
      vitalsData.recordedAt = parsedDate;
    }

    const vitals = await Vitals.create(vitalsData);

    res.status(201).json({
      success: true,
      message: "Vitals recorded successfully",
      data: vitals
    });

  } catch (error) {
    console.error("Error creating vitals record:", error);
    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: error.message || "Server Error"
    });
  }
};


/**
 * @desc    Get all vitals records
 * @route   GET /api/vitals
 */
export const getAllVitals = async (req, res) => {
  try {
    const vitals = await Vitals.find().populate("patient", "patientId firstName lastName gender");

    res.status(200).json({
      success: true,
      count: vitals.length,
      data: vitals
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


/**
 * @desc    Get all vitals for a specific patient
 * @route   GET /api/vitals/patient/:patientId
 */
export const getVitalsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findOne({ patientId });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    const vitals = await Vitals.find({ patient: patient._id }).sort({ recordedAt: -1 });

    res.status(200).json({
      success: true,
      count: vitals.length,
      data: vitals
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


/**
 * @desc    Update a vitals record by ID
 * @route   PUT /api/vitals/:id
 */
export const updateVitals = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vitals record ID"
      });
    }

    const vitals = await Vitals.findByIdAndUpdate(
      id,
      {
        height: req.body.height,
        weight: req.body.weight
      },
      { new: true, runValidators: true }
    );

    if (!vitals) {
      return res.status(404).json({
        success: false,
        message: "Vitals record not found"
      });
    }

    // Recalculate BMI if height/weight changed. findByIdAndUpdate bypasses pre-save hooks,
    // so we need to save the document explicitly to trigger the hook.
    await vitals.save();

    res.status(200).json({
      success: true,
      message: "Vitals updated successfully",
      data: vitals
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


/**
 * @desc    Delete a vitals record by ID
 * @route   DELETE /api/vitals/:id
 */
export const deleteVitals = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vitals record ID"
      });
    }

    const vitals = await Vitals.findByIdAndDelete(id);

    if (!vitals) {
      return res.status(404).json({
        success: false,
        message: "Vitals record not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Vitals record deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
