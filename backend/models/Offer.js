const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    requiredPoints: { type: Number, required: true },
    discount: { type: Number, required: true }, 
  },
  { timestamps: true }
);

module.exports = mongoose.model("Offer", offerSchema);


/* const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: String,
    type: { type: String, enum: ["discount", "points", "bundle"], default: "discount" },
    criteria: {
      minAttendances: { type: Number, default: 0 },
      minPurchaseAmount: { type: Number, default: 0 },
      startDate: { type: Date },
      endDate: { type: Date },
      membershipRequired: { type: mongoose.Schema.Types.ObjectId, ref: "Membership" },
    },
    reward: {
      discountPercent: { type: Number, min: 0, max: 100 },
      points: { type: Number },
    },
    isActive: { type: Boolean, default: true },
    autoApply: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

offerSchema.index({ isActive: 1, "criteria.endDate": 1, sortOrder: 1 });

module.exports = mongoose.model("Offer", offerSchema); */
