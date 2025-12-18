const Offer = require("../models/Offer.js");

// ➕ Create new offer
exports.createOffer = async (req, res) => {
  try {
    const { title, description, requiredPoints, discount } = req.body;
    const offer = new Offer({ title, description, requiredPoints, discount });
    await offer.save();
    res.status(201).json(offer);
  } catch (err) {
    res.status(500).json({ message: "Error creating offer", error: err.message });
  }
};

// 📋 Get all offers
exports.getOffers = async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) {
    res.status(500).json({ message: "Error fetching offers", error: err.message });
  }
};

// ✏️ Update offer
exports.updateOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Offer.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Offer not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating offer", error: err.message });
  }
};

// ❌ Delete offer
exports.deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Offer.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Offer not found" });
    res.json({ message: "Offer deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting offer", error: err.message });
  }
};



/* const Offer = require("../models/Offer");

exports.createOffer = async (req, res) => {
  try {
    const offer = await Offer.create({ ...req.body, createdBy: req.user?._id, updatedBy: req.user?._id });
    res.status(201).json(offer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getOffers = async (req, res) => {
  try {
    const offers = await Offer.find({}).sort({ isActive: -1, sortOrder: 1, createdAt: -1 });
    res.json(offers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    res.json(offer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, { ...req.body, updatedBy: req.user?._id }, { new: true, runValidators: true });
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    res.json(offer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    res.json({ message: "Offer deactivated" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}; */
