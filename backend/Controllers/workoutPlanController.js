const WorkoutPlan = require("../models/WorkoutPlan");
const User = require("../models/user");

// Create Workout Plan
exports.createPlan = async (req, res) => {
  try {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('User:', req.user);
    
    const planData = {
      ...req.body,
      createdBy: req.user._id,
      trainer: req.user._id, // Assuming the creator is the trainer
    };

    console.log('Plan data:', JSON.stringify(planData, null, 2));
    const plan = await WorkoutPlan.create(planData);
    
    res.status(201).json({
      success: true,
      message: "Workout plan created successfully",
      data: plan,
    });
  } catch (err) {
    console.error("Create workout plan error:", err);
    res.status(400).json({
      success: false,
      message: "Failed to create workout plan",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// Read all (with search/filter/sort/pagination)
exports.getPlans = async (req, res) => {
  try {
    console.log('=== getPlans called ===');
    console.log('Query params:', req.query);
    console.log('User:', req.user ? { id: req.user._id, role: req.user.role } : 'No user (anonymous)');
    
    const {
      search = "",
      level,
      status,
      minPrice,
      maxPrice,
      sort = "createdAt",
      order = "desc",
      page = 1,
      limit = 10,
      visibility,
    } = req.query;

    const query = { $and: [] };

    // Search conditions
    if (search) {
      query.$and.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          // Note: trainer is an ObjectId; searching by regex on it won't match.
          // Keeping description for now.
          { description: { $regex: search, $options: "i" } },
        ],
      });
    }
    if (level) query.$and.push({ level });
    if (status) query.$and.push({ status });
    if (minPrice) query.$and.push({ price: { $gte: Number(minPrice) } });
    if (maxPrice) {
      const priceCond = (minPrice ? { $gte: Number(minPrice) } : {});
      query.$and.push({ price: { ...priceCond, $lte: Number(maxPrice) } });
    }

    // Visibility rules:
    // - If explicit visibility param is provided, apply it
    // - Else if no user or user is a customer, default to public only
    // - Admin/trainer: see all
    console.log('User role:', req.user ? req.user.role : 'anonymous');
    if (visibility) {
      console.log('Explicit visibility param:', visibility);
      query.$and.push({ visibility });
    } else {
      if (!req.user || req.user.role === 'customer') {
        console.log('Filtering to public plans only (anonymous or customer user)');
        query.$and.push({ visibility: 'public' });
      } else {
        console.log('Admin/trainer can see all plans');
      }
    }
    if (query.$and.length === 0) {
      // Ensure a valid query object for countDocuments/find
      query.$and.push({});
    }

    console.log('Final query:', JSON.stringify(query, null, 2));

    const sortObj = { [sort]: order === "asc" ? 1 : -1 };

    const total = await WorkoutPlan.countDocuments(query);
    const plans = await WorkoutPlan.find(query)
      .sort(sortObj)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    console.log(`Found ${total} total plans, returning ${plans.length} plans`);
    console.log('Plan names:', plans.map(p => p.name));

    res.json({
      data: plans,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)) || 1,
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.error('getPlans error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Read one
exports.getPlanById = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);
    if (!plan) return res.status(404).json({ message: "Workout plan not found" });
    res.json(plan);
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
};

// Update
exports.updatePlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ message: "Workout plan not found" });
    res.json(plan);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete
exports.deletePlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ message: "Workout plan not found" });
    res.json({ message: "Workout plan deleted" });
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
};

// Toggle Status
exports.toggleStatus = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    plan.status = plan.status === "active" ? "inactive" : "active";
    await plan.save();

    res.json({
      success: true,
      message: `Workout plan ${plan.status === "active" ? "activated" : "deactivated"} successfully`,
      data: plan,
    });
  } catch (err) {
    console.error("Toggle status error:", err);
    res.status(400).json({
      success: false,
      message: "Failed to toggle status",
    });
  }
};

// Add Review
exports.addReview = async (req, res) => {
  try {
    const { planId } = req.params;
    const { rating, title, comment } = req.body;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    await plan.addReview(req.user._id, rating, title, comment);

    res.json({
      success: true,
      message: "Review added successfully",
      data: plan,
    });
  } catch (err) {
    console.error("Add review error:", err);
    res.status(400).json({
      success: false,
      message: "Failed to add review",
    });
  }
};

// Join Workout Plan
exports.joinPlan = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    if (!plan.canJoin(req.user)) {
      return res.status(400).json({
        success: false,
        message: "Cannot join this workout plan",
      });
    }

    await plan.addMember();

    res.json({
      success: true,
      message: "Successfully joined workout plan",
      data: plan,
    });
  } catch (err) {
    console.error("Join plan error:", err);
    res.status(400).json({
      success: false,
      message: err.message || "Failed to join workout plan",
    });
  }
};

// Enroll in Workout Plan (after payment)
exports.enrollPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    const userId = req.user._id;

    console.log('Enrollment request:', { planId, userId, user: req.user });

    // Validate inputs
    if (!planId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Plan ID and User ID are required",
      });
    }

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user is already enrolled
    const existingEnrollment = await User.findById(userId).populate('enrolledPlans.plan');
    const alreadyEnrolled = existingEnrollment.enrolledPlans && existingEnrollment.enrolledPlans.some(
      enrollment => enrollment.plan && enrollment.plan._id.toString() === planId
    );

    if (alreadyEnrolled) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this workout plan",
        code: "ALREADY_ENROLLED"
      });
    }

    // Check if plan is available for enrollment
    if (!plan.canJoin(user)) {
      return res.status(400).json({
        success: false,
        message: "This workout plan is not available for enrollment",
      });
    }

    // Add enrollment to user
    const enrollment = {
      plan: planId,
      enrolledAt: new Date(),
      status: 'active',
      progress: 0,
      currentWeek: 1,
      completedSessions: 0
    };

    await User.findByIdAndUpdate(userId, {
      $push: { enrolledPlans: enrollment }
    });

    // Update plan member count
    await plan.addMember();

    console.log('Enrollment successful:', { planId, userId });

    res.json({
      success: true,
      message: "Successfully enrolled in workout plan",
      data: {
        plan,
        enrollment
      },
    });
  } catch (err) {
    console.error("Enroll plan error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to enroll in workout plan",
    });
  }
};

// Leave Workout Plan
exports.leavePlan = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    await plan.removeMember();

    res.json({
      success: true,
      message: "Successfully left workout plan",
      data: plan,
    });
  } catch (err) {
    console.error("Leave plan error:", err);
    res.status(400).json({
      success: false,
      message: "Failed to leave workout plan",
    });
  }
};

// Get Featured Plans
exports.getFeaturedPlans = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const plans = await WorkoutPlan.getFeatured(Number(limit));

    res.json({
      success: true,
      data: plans,
    });
  } catch (err) {
    console.error("Get featured plans error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve featured plans",
    });
  }
};

// Get Plans on Sale
exports.getPlansOnSale = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const plans = await WorkoutPlan.getOnSale(Number(limit));

    res.json({
      success: true,
      data: plans,
    });
  } catch (err) {
    console.error("Get plans on sale error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve plans on sale",
    });
  }
};

// Search Plans
exports.searchPlans = async (req, res) => {
  try {
    const {
      q: query,
      category,
      level,
      minPrice,
      maxPrice,
      rating,
      available,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 20,
    } = req.query;

    const options = {
      category,
      level,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      rating: rating ? Number(rating) : undefined,
      available: available === "true",
      sortBy,
      sortOrder,
      page: Number(page),
      limit: Number(limit),
    };

    const plans = await WorkoutPlan.search(query, options);
    const total = await WorkoutPlan.countDocuments({
      status: "active",
      visibility: "public",
      ...(query ? { $text: { $search: query } } : {}),
      ...(category ? { category } : {}),
      ...(level ? { level } : {}),
      ...(minPrice || maxPrice ? {
        price: {
          ...(minPrice ? { $gte: Number(minPrice) } : {}),
          ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
        }
      } : {}),
      ...(rating ? { averageRating: { $gte: Number(rating) } } : {}),
      ...(available === "true" ? { $expr: { $lt: ["$activeMembers", "$maxMembers"] } } : {}),
    });

    res.json({
      success: true,
      data: plans,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)) || 1,
      },
    });
  } catch (err) {
    console.error("Search plans error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to search plans",
    });
  }
};

// Get Plan by Slug
exports.getPlanBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const plan = await WorkoutPlan.findOne({ slug })
      .populate("trainer", "firstName lastName profileImage")
      .populate("reviews.user", "firstName lastName profileImage");

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    res.json({
      success: true,
      data: plan,
    });
  } catch (err) {
    console.error("Get plan by slug error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve workout plan",
    });
  }
};

// Get Plan Analytics
exports.getPlanAnalytics = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = await WorkoutPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    const analytics = {
      activeMembers: plan.activeMembers,
      maxMembers: plan.maxMembers,
      averageRating: plan.averageRating,
      reviewCount: plan.reviewCount,
      completionRate: plan.completionRate,
      isAvailable: plan.isAvailable,
      isOnSale: plan.isCurrentlyOnSale,
      discountPercentage: plan.discountPercentage,
    };

    res.json({
      success: true,
      data: analytics,
    });
  } catch (err) {
    console.error("Get plan analytics error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve plan analytics",
    });
  }
};
