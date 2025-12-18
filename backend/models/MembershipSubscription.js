const mongoose = require("mongoose");

const renewalHistorySchema = new mongoose.Schema(
  {
    renewedAt: { type: Date, default: Date.now },
    oldEndDate: { type: Date },
    newEndDate: { type: Date },
    amount: { type: Number, default: 0 },
    method: { type: String, enum: ["manual", "online", "cash", "other"], default: "manual" },
    notes: String,
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

const membershipSubscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    membershipPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      required: true,
      index: true,
    },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "expired", "canceled", "paused", "pending"],
      default: "pending",
      index: true,
    },
    autoRenew: { type: Boolean, default: false },
    renewalHistory: [renewalHistorySchema],
    canceledAt: { type: Date },
    cancelReason: { type: String },
    notes: String,

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

membershipSubscriptionSchema.virtual("isActive").get(function () {
  return this.status === "active" && this.endDate > new Date();
});

// Keep status in sync with dates
membershipSubscriptionSchema.pre("save", function (next) {
  const now = new Date();
  if (this.status !== "canceled" && this.status !== "paused") {
    this.status = this.endDate > now ? "active" : "expired";
  }
  next();
});

// Helper to extend subscription by duration and unit
membershipSubscriptionSchema.methods.extend = function (amount, unit, performedBy, amountPaid = 0, notes = "") {
  const oldEnd = this.endDate;
  const newEnd = new Date(oldEnd);
  const map = { days: "Date", weeks: "Date", months: "Month", years: "FullYear" };

  if (!map[unit]) throw new Error("Invalid duration unit");

  if (unit === "days") newEnd.setDate(newEnd.getDate() + amount);
  if (unit === "weeks") newEnd.setDate(newEnd.getDate() + amount * 7);
  if (unit === "months") newEnd.setMonth(newEnd.getMonth() + amount);
  if (unit === "years") newEnd.setFullYear(newEnd.getFullYear() + amount);

  this.endDate = newEnd;
  this.status = newEnd > new Date() ? "active" : "expired";
  this.renewalHistory.push({ renewedAt: new Date(), oldEndDate: oldEnd, newEndDate: newEnd, amount: amountPaid, method: "manual", notes, performedBy });
};

membershipSubscriptionSchema.methods.cancel = function (reason = "", performedBy) {
  this.status = "canceled";
  this.canceledAt = new Date();
  this.cancelReason = reason;
  if (performedBy) this.updatedBy = performedBy;
};

membershipSubscriptionSchema.index({ user: 1, status: 1 });
membershipSubscriptionSchema.index({ endDate: 1 });

module.exports = mongoose.model("MembershipSubscription", membershipSubscriptionSchema);
