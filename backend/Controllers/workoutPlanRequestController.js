const WorkoutPlanRequest = require("../models/WorkoutPlanRequest");

// Create a new workout plan request (by authenticated user)
exports.createRequest = async (req, res) => {
  try {
    const {
      weightKg,
      heightCm,
      age,
      gender,
      experienceLevel,
      goals = [],
      injuriesOrConditions = "",
      preferredSessionsPerWeek = 3,
      notesForTrainer = "",
    } = req.body;

    if (!weightKg || !heightCm) {
      return res.status(400).json({
        success: false,
        message: "weightKg and heightCm are required",
      });
    }

    const requestDoc = await WorkoutPlanRequest.create({
      user: req.user._id,
      weightKg,
      heightCm,
      age,
      gender,
      experienceLevel,
      goals,
      injuriesOrConditions,
      preferredSessionsPerWeek,
      notesForTrainer,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Workout plan request submitted",
      data: requestDoc,
    });
  } catch (err) {
    console.error("Create workout plan request error:", err);
    res.status(500).json({ success: false, message: err.message || "Failed to create request" });
  }
};

// List requests (admin/trainer)
exports.getRequests = async (req, res) => {
  try {
    console.log('========================================');
    console.log('getRequests called');
    console.log('Query params:', req.query);
    console.log('User:', req.user ? { 
      id: req.user._id, 
      role: req.user.role,
      email: req.user.email 
    } : 'No user (SHOULD NOT HAPPEN - protected route)');
    console.log('========================================');
    
    const { page = 1, limit = 20, status } = req.query;
    const query = status ? { status } : {};
    
    console.log('MongoDB query:', query);
    const total = await WorkoutPlanRequest.countDocuments(query);
    console.log('Total requests in DB:', total);
    
    const items = await WorkoutPlanRequest.find(query)
      .populate("user", "firstName lastName email profileImage")
      .populate("linkedPlan", "name _id")
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    console.log(`Returning ${items.length} items to client`);
    console.log('Request details:', items.map(r => ({
      id: r._id,
      user: r.user?.firstName + ' ' + r.user?.lastName,
      status: r.status,
      hasLinkedPlan: !!r.linkedPlan
    })));
    
    res.json({
      success: true,
      data: items,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)) || 1,
      },
    });
  } catch (err) {
    console.error("❌ Get requests error:", err);
    res.status(500).json({ success: false, message: err.message || "Failed to load requests" });
  }
};

// Get single request (admin/trainer or owner)
exports.getRequestById = async (req, res) => {
  try {
    const doc = await WorkoutPlanRequest.findById(req.params.id)
      .populate("user", "firstName lastName email profileImage")
      .populate("linkedPlan", "name _id");
    if (!doc) return res.status(404).json({ success: false, message: "Request not found" });

    const isOwner = doc.user && doc.user._id && doc.user._id.toString() === req.user._id.toString();
    const isPrivileged = req.user.role === "admin" || req.user.role === "trainer";
    if (!isOwner && !isPrivileged) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
};

// Update request status (admin/trainer)
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "reviewed", "in-progress", "fulfilled", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const doc = await WorkoutPlanRequest.findByIdAndUpdate(
      req.params.id,
      { status, handledBy: req.user._id },
      { new: true }
    )
      .populate("user", "firstName lastName email profileImage")
      .populate("linkedPlan", "name _id");
    if (!doc) return res.status(404).json({ success: false, message: "Request not found" });

    res.json({ success: true, message: "Status updated", data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || "Failed to update status" });
  }
};

// Link a created workout plan to this request (admin/trainer)
exports.linkPlan = async (req, res) => {
  try {
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ success: false, message: "planId is required" });

    const doc = await WorkoutPlanRequest.findByIdAndUpdate(
      req.params.id,
      { linkedPlan: planId, status: "fulfilled", handledBy: req.user._id },
      { new: true }
    )
      .populate("user", "firstName lastName email profileImage")
      .populate("linkedPlan", "name _id");
    if (!doc) return res.status(404).json({ success: false, message: "Request not found" });

    res.json({ success: true, message: "Request linked to plan", data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || "Failed to link plan" });
  }
};

// Get user's own requests with linked plans (authenticated user)
exports.getMyRequests = async (req, res) => {
  try {
    const items = await WorkoutPlanRequest.find({ user: req.user._id })
      .populate({
        path: "linkedPlan",
        select: "name description level duration price trainerInfo averageRating images features",
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: items,
    });
  } catch (err) {
    console.error("Get my requests error:", err);
    res.status(500).json({ success: false, message: err.message || "Failed to load requests" });
  }
};
