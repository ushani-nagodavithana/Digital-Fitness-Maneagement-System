const express = require("express");
const { protect, requireAdmin } = require("../middleware/auth");
const {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan,
  assignSubscription,
  getSubscriptions,
  getSubscriptionById,
  renewSubscription,
  updateSubscription,
  cancelSubscription,
} = require("../Controllers/membershipController");

const router = express.Router();

// Plans (admin)
router.get("/plans", getPlans);
router.get("/plans/:id", getPlanById);
router.post("/plans", protect, requireAdmin, createPlan);
router.put("/plans/:id", protect, requireAdmin, updatePlan);
router.delete("/plans/:id", protect, requireAdmin, deletePlan);

// Subscriptions
router.get("/subscriptions", protect, getSubscriptions);
router.get("/subscriptions/:id", protect, getSubscriptionById);
router.post("/subscriptions", protect, assignSubscription);
router.post("/subscriptions/:id/renew", protect, renewSubscription);
router.put("/subscriptions/:id", protect, updateSubscription);
router.post("/subscriptions/:id/cancel", protect, cancelSubscription);

module.exports = router;
