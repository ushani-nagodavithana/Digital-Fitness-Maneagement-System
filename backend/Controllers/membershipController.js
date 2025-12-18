const Membership = require("../models/Membership");
const MembershipSubscription = require("../models/MembershipSubscription");
const User = require("../models/user");

// ===== Membership Plans (admin) =====
exports.createPlan = async (req, res) => {
  try {
    const plan = await Membership.create({ ...req.body });
    res.status(201).json(plan);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getPlans = async (req, res) => {
  try {
    const plans = await Membership.find().sort({ sortOrder: 1, price: 1 });
    res.json(plans);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPlanById = async (req, res) => {
  try {
    const plan = await Membership.findById(req.params.id);
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    res.json(plan);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    const plan = await Membership.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    res.json(plan);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deletePlan = async (req, res) => {
  try {
    const plan = await Membership.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    res.json({ message: "Plan deactivated" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ===== Membership Subscriptions (users/admin) =====
exports.assignSubscription = async (req, res) => {
  try {
    const { userId, planId, startDate } = req.body;
    const plan = await Membership.findById(planId);
    if (!plan || !plan.isActive) return res.status(400).json({ message: "Invalid plan" });

    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(start);
    if (plan.durationUnit === "days") end.setDate(end.getDate() + plan.duration);
    if (plan.durationUnit === "weeks") end.setDate(end.getDate() + plan.duration * 7);
    if (plan.durationUnit === "months") end.setMonth(end.getMonth() + plan.duration);
    if (plan.durationUnit === "years") end.setFullYear(end.getFullYear() + plan.duration);

    const sub = await MembershipSubscription.create({
      user: userId,
      membershipPlan: planId,
      startDate: start,
      endDate: end,
      status: end > new Date() ? "active" : "expired",
      createdBy: req.user?._id,
      updatedBy: req.user?._id,
    });

    res.status(201).json(sub);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getSubscriptions = async (req, res) => {
  try {
    const { userId } = req.query;
    const q = {};
    if (userId) q.user = userId;
    const subs = await MembershipSubscription.find(q).populate("membershipPlan").sort({ createdAt: -1 });
    res.json(subs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSubscriptionById = async (req, res) => {
  try {
    const sub = await MembershipSubscription.findById(req.params.id).populate("membershipPlan user");
    if (!sub) return res.status(404).json({ message: "Subscription not found" });
    res.json(sub);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.renewSubscription = async (req, res) => {
  try {
    const { amountPaid = 0, notes = "" } = req.body;
    const sub = await MembershipSubscription.findById(req.params.id).populate("membershipPlan");
    if (!sub) return res.status(404).json({ message: "Subscription not found" });
    const plan = sub.membershipPlan;
    sub.extend(plan.duration, plan.durationUnit, req.user?._id, amountPaid, notes);
    sub.updatedBy = req.user?._id;
    await sub.save();
    res.json(sub);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateSubscription = async (req, res) => {
  try {
    const sub = await MembershipSubscription.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!sub) return res.status(404).json({ message: "Subscription not found" });
    res.json(sub);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const { reason } = req.body;
    const sub = await MembershipSubscription.findById(req.params.id);
    if (!sub) return res.status(404).json({ message: "Subscription not found" });
    sub.cancel(reason, req.user?._id);
    await sub.save();
    res.json(sub);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
