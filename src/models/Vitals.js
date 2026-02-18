import mongoose from "mongoose";

const VitalsSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    height: {
      type: Number, // in cm
      required: true,
      min: 0
    },

    weight: {
      type: Number, // in kg
      required: true,
      min: 0
    },

    bmi: {
      type: Number // Store the raw BMI value
    },

    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

/**
 * Automatically calculate BMI before saving
 */
VitalsSchema.pre("save", function () {
  if (this.height && this.weight) {
    const heightInMeters = this.height / 100;
    this.bmi = this.weight / (heightInMeters * heightInMeters);
  }
});

export default mongoose.model("Vitals", VitalsSchema);
