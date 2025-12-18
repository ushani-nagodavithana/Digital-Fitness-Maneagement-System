const mongoose = require("mongoose");

const workoutPlanRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    weightKg: {
      type: Number,
      min: 1,
      max: 500,
      required: true,
    },
    heightCm: {
      type: Number,
      min: 30,
      max: 300,
      required: true,
    },
    age: {
      type: Number,
      min: 10,
      max: 120,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer-not-to-say"],
    },
    experienceLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },
    goals: [
      {
        type: String,
        enum: [
          "weight-loss",
          "muscle-gain",
          "endurance",
          "strength",
          "flexibility",
          "general-fitness",
          "sports-performance",
          "rehabilitation",
        ],
      },
    ],
    injuriesOrConditions: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    preferredSessionsPerWeek: {
      type: Number,
      min: 1,
      max: 7,
      default: 3,
    },
    notesForTrainer: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "in-progress", "fulfilled", "rejected"],
      default: "pending",
      index: true,
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    linkedPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkoutPlan",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WorkoutPlanRequest", workoutPlanRequestSchema);
