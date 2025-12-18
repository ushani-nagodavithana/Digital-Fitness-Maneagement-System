// backend/models/LoyaltyOffer.js
const mongoose = require("mongoose");

const LoyaltyOfferSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  points: { type: Number, default: 0 }, // Loyalty points earned
  offers: [
    {
      name: { type: String, required: true },
      description: { type: String },
      requiredPoints: { type: Number, required: true }, // Points needed to redeem
      discount: { type: Number, default: 0 }, // e.g., 10 for 10%
      status: { type: String, enum: ["active", "expired"], default: "active" },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model("LoyaltyOffer", LoyaltyOfferSchema);


/*const mongoose = require("mongoose");

const loyaltyTransactionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["earn", "redeem", "adjust"], required: true },
    points: { type: Number, required: true },
    reason: { type: String, enum: ["attendance", "purchase", "promotion", "manual", "offer"], default: "manual" },
    relatedModel: { type: String }, // e.g., "Order", "Attendance", "Offer"
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    balanceAfter: { type: Number, required: true },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: String,
  },
  { timestamps: true }
);

const loyaltyAccountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    totalPoints: { type: Number, default: 0 },
    transactions: [loyaltyTransactionSchema],
    status: { type: String, enum: ["active", "suspended", "closed"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LoyaltyAccount", loyaltyAccountSchema); */
