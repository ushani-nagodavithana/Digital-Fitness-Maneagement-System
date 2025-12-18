const express = require("express");
const {
  createPlan,
  getPlans,
  getPlanById,
  getPlanBySlug,
  updatePlan,
  deletePlan,
  toggleStatus,
  addReview,
  joinPlan,
  enrollPlan,
  leavePlan,
  getFeaturedPlans,
  getPlansOnSale,
  searchPlans,
  getPlanAnalytics,
} = require("../Controllers/workoutPlanController");
const { protect, requireAdmin, requireAdminOrTrainer, optionalAuth } = require("../middleware/auth");
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
  linkPlan,
  getMyRequests,
} = require("../Controllers/workoutPlanRequestController");
const { validateWorkoutPlan, validateObjectId, validatePagination } = require("../middleware/validation");

const router = express.Router();

// Public routes
// Use optionalAuth so we can return only public plans for customers/anon, and all for admins/trainers
router.get("/", optionalAuth, validatePagination, getPlans);
router.get("/search", searchPlans);
router.get("/featured", getFeaturedPlans);
router.get("/on-sale", getPlansOnSale);
router.get("/slug/:slug", getPlanBySlug);
// Important: define specific non-ID routes BEFORE the generic ":id" route
// Admin/trainer requests listing with inline auth to avoid being captured by ":id"
router.get("/requests", validatePagination, protect, requireAdminOrTrainer, getRequests);
router.get("/requests/my-requests", protect, getMyRequests); // User's own requests - MUST be before /:id
router.get("/requests/:id", protect, requireAdminOrTrainer, validateObjectId, getRequestById);
router.get("/:id", validateObjectId, getPlanById);

// Protected routes (authenticated users)
router.use(protect);

// Workout plan request routes (creation by any authenticated user)
router.post("/requests", createRequest);

router.post("/:planId/reviews", addReview); // Add workout plan review
router.post("/:planId/join", joinPlan); // Join workout plan
router.post("/:planId/enroll", enrollPlan); // Enroll in workout plan (after payment)
router.post("/:planId/leave", leavePlan); // Leave workout plan
router.get("/:planId/analytics", getPlanAnalytics); // Get plan analytics

// Admin and trainer routes
router.use(requireAdminOrTrainer);

router.post("/", validateWorkoutPlan, createPlan);
router.put("/:id", validateObjectId, validateWorkoutPlan, updatePlan);
router.delete("/:id", validateObjectId, deletePlan);
router.patch("/:id/toggle-status", validateObjectId, toggleStatus);
// Requests management (admin/trainer)
router.patch("/requests/:id/status", updateRequestStatus);
router.patch("/requests/:id/link-plan", linkPlan);

module.exports = router;
