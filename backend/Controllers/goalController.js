const Goal = require("../models/Goal");

exports.createGoal = async (req, res) => {
  try {
    const doc = await Goal.create({ ...req.body, user: req.body.user || req.user._id, createdBy: req.user?._id, updatedBy: req.user?._id });
    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getGoals = async (req, res) => {
  try {
    const { userId, status } = req.query;
    const q = {};
    if (userId) q.user = userId;
    if (status) q.status = status;
    const items = await Goal.find(q).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getGoal = async (req, res) => {
  try {
    const item = await Goal.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Goal not found" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateGoal = async (req, res) => {
  try {
    const updated = await Goal.findByIdAndUpdate(req.params.id, { ...req.body, updatedBy: req.user?._id }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: "Goal not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const deleted = await Goal.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Goal not found" });
    res.json({ message: "Goal deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addProgress = async (req, res) => {
  try {
    const { date, metric, value, notes } = req.body;
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ message: "Goal not found" });
    goal.progress.push({ date: date ? new Date(date) : new Date(), metric, value, notes });
    goal.updatedBy = req.user?._id;
    await goal.save();
    res.json(goal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
