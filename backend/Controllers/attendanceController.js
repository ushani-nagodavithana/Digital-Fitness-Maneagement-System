const Attendance = require("../models/Attendance");
const { addTransaction } = require("../utils/loyalty");

// Create attendance (check-in)
exports.createAttendance = async (req, res) => {
  try {
    const { userId, method = "manual", checkedInAt } = req.body;
    const doc = await Attendance.create({
      user: userId || req.user._id,
      method,
      checkedInAt: checkedInAt ? new Date(checkedInAt) : new Date(),
      createdBy: req.user?._id,
      updatedBy: req.user?._id,
    });

    // Award loyalty points for attendance (e.g., 10 points)
    try {
      await addTransaction({ userId: doc.user, type: "earn", points: 10, reason: "attendance", relatedModel: "Attendance", relatedId: doc._id, performedBy: req.user?._id, notes: "Check-in reward" });
    } catch (e) {
      // Fail silently; don't block attendance on loyalty errors
      console.warn("Loyalty addTransaction failed:", e.message);
    }

    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Read attendance list
exports.getAttendance = async (req, res) => {
  try {
    const { userId, start, end, page = 1, limit = 50 } = req.query;
    const q = {};
    if (userId) q.user = userId;
    if (start || end) {
      q.checkedInAt = {};
      if (start) q.checkedInAt.$gte = new Date(start);
      if (end) q.checkedInAt.$lte = new Date(end);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [items, count] = await Promise.all([
      Attendance.find(q).sort({ checkedInAt: -1 }).skip(skip).limit(Number(limit)),
      Attendance.countDocuments(q),
    ]);
    res.json({ items, total: count, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update attendance (fix mistakes)
exports.updateAttendance = async (req, res) => {
  try {
    const updated = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: "Attendance not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete attendance
exports.deleteAttendance = async (req, res) => {
  try {
    const deleted = await Attendance.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Attendance not found" });
    res.json({ message: "Attendance deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
