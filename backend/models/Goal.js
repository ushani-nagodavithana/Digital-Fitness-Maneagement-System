const mongoose = require("mongoose");

const progressEntrySchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    metric: { type: String, enum: ["weight", "bodyFat", "attendance", "workoutCount", "custom"], default: "custom" },
    value: { type: Number, required: true },
    notes: String,
  },
  { _id: false }
);

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["weight-loss", "muscle-gain", "endurance", "strength", "flexibility", "attendance", "custom"], default: "custom" },
    targetValue: { type: Number },
    unit: { type: String }, // e.g., kg, sessions, %
    startDate: { type: Date, default: Date.now },
    targetDate: { type: Date },
    progress: [progressEntrySchema],
    status: { type: String, enum: ["active", "achieved", "abandoned"], default: "active" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

goalSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model("Goal", goalSchema);
