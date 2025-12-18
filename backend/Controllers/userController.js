const User = require("../models/user");
const { hashPassword, sanitizeUser } = require("../utils/auth");

// GET /api/users (admin)
exports.getUsers = async (req, res) => {
  try {
    const { search = "", role, page = 1, limit 
      = 20 } = req.query;
    const q = {};

    if (search) {
      q.$or = [
        { firstName: new RegExp(search, "i") },
        { lastName: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { username: new RegExp(search, "i") },
      ];
    }
    if (role) q.role = role;

    const skip = (Number(page) - 1) * Number(limit);
    const [items, count] = await Promise.all([
      User.find(q).select("-password").skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      User.countDocuments(q),
    ]);

    res.json({ items, total: count, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/:id (admin or self)
exports.getUserById = async (req, res) => {
  try {
    if (req.user.role !== "admin" && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/users/:id (admin or self)
exports.updateUser = async (req, res) => {
  try {
    if (req.user.role !== "admin" && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const updates = { ...req.body };
    if (updates.password) {
      updates.password = await hashPassword(updates.password);
    }

    // Prevent role changes by non-admins
    if (req.user.role !== "admin") delete updates.role;

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true,
    }).select("-password");

    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/users/:id (admin)
exports.deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/users/enrolled-plans
exports.getUserEnrolledPlans = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log('Getting enrolled plans for user:', userId);
    
    const user = await User.findById(userId)
      .populate({
        path: 'enrolledPlans.plan',
        model: 'WorkoutPlan',
        select: 'name description level duration price trainerInfo averageRating images features'
      })
      .select('enrolledPlans');

    if (!user) {
      console.log('User not found');
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Filter out enrollments where the plan no longer exists (plan is null)
    const validEnrollments = user.enrolledPlans?.filter(enrollment => enrollment.plan !== null) || [];

    console.log('User enrolled plans:', validEnrollments);
    console.log('Number of valid enrolled plans:', validEnrollments.length);

    res.json({
      success: true,
      message: "Enrolled plans retrieved successfully",
      data: validEnrollments
    });
  } catch (err) {
    console.error("Get enrolled plans error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to retrieve enrolled plans"
    });
  }
};

// GET /api/users/admin/enrollments (admin only)
exports.getAdminEnrollments = async (req, res) => {
  try {
    console.log('Fetching admin enrollments...');
    
    // Get all users with their enrolled plans
    const users = await User.find({ 
      'enrolledPlans.0': { $exists: true } // Only users with enrollments
    })
    .populate({
      path: 'enrolledPlans.plan',
      model: 'WorkoutPlan'
    })
    .select('firstName lastName email username enrolledPlans');

    console.log(`Found ${users.length} users with enrollments`);

    // Flatten the enrollments with user info
    const enrollments = [];
    users.forEach(user => {
      user.enrolledPlans.forEach(enrollment => {
        // Only include enrollments where plan exists
        if (enrollment.plan) {
          enrollments.push({
            _id: enrollment._id,
            user: {
              _id: user._id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              username: user.username
            },
            plan: enrollment.plan,
            enrolledAt: enrollment.enrolledAt,
            status: enrollment.status,
            progress: enrollment.progress,
            currentWeek: enrollment.currentWeek,
            completedSessions: enrollment.completedSessions
          });
        }
      });
    });

    // Sort by enrollment date (newest first)
    enrollments.sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt));

    res.json({
      success: true,
      message: "Admin enrollments retrieved successfully",
      data: enrollments
    });
  } catch (err) {
    console.error("Get admin enrollments error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to retrieve admin enrollments"
    });
  }
};
