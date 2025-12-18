const express = require("express");
const { protect, requireAdmin } = require("../middleware/auth");
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserEnrolledPlans,
  getAdminEnrollments,
} = require("../Controllers/userController");

const router = express.Router();

router.use(protect);

router.get("/", requireAdmin, getUsers);           // admin list
router.get("/enrolled-plans", getUserEnrolledPlans); // get user's enrolled plans
router.get("/admin/enrollments", requireAdmin, getAdminEnrollments); // admin get all enrollments
router.get("/:id", getUserById);                   // self or admin
router.put("/:id", updateUser);                    // self or admin
router.delete("/:id", requireAdmin, deleteUser);   // admin

module.exports = router;
