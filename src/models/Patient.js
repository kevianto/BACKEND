import mongoose from "mongoose";

const PatientSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      unique: true,
      required: true
    },
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"]
    },
    dob: {
      type: Date,
      required: true
    },
    dateOfRegistration: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }, // Ensure virtuals are included when converting to JSON
    toObject: { virtuals: true } // Ensure virtuals are included when converting to object
  }
);

// Virtual for Vitals records
PatientSchema.virtual("vitals", {
  ref: "Vitals", // The model to use for populating
  localField: "_id", // Find vitals where `localField` (Patient's _id)
  foreignField: "patient", // is equal to `foreignField` (Vitals's patient field)
  justOne: false // A patient can have multiple vitals records
});

export default mongoose.model("Patient", PatientSchema);

