// backend/controllers/loyaltyController.js
const LoyaltyOffer = require("../models/Loyalty.js");

// Add points for attendance
exports.addPoints = async (req, res) => {
  const { userId, points } = req.body;
  try {
    let loyalty = await LoyaltyOffer.findOne({ userId });
    if (!loyalty) {
      loyalty = new LoyaltyOffer({ userId, points });
    } else {
      loyalty.points += points;
    }
    await loyalty.save();
    res.status(200).json(loyalty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new offer
exports.createOffer = async (req, res) => {
  const { userId, name, description, requiredPoints, discount } = req.body;
  try {
    const loyalty = await LoyaltyOffer.findOne({ userId });
    if (!loyalty) return res.status(404).json({ message: "User not found" });

    loyalty.offers.push({ name, description, requiredPoints, discount });
    await loyalty.save();
    res.status(201).json(loyalty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update offer
exports.updateOffer = async (req, res) => {
  const { userId, offerId } = req.params;
  const { name, description, requiredPoints, discount, status } = req.body;
  try {
    const loyalty = await LoyaltyOffer.findOne({ userId });
    if (!loyalty) return res.status(404).json({ message: "User not found" });

    const offer = loyalty.offers.id(offerId);
    if (!offer) return res.status(404).json({ message: "Offer not found" });

    offer.name = name || offer.name;
    offer.description = description || offer.description;
    offer.requiredPoints = requiredPoints || offer.requiredPoints;
    offer.discount = discount || offer.discount;
    offer.status = status || offer.status;

    await loyalty.save();
    res.status(200).json(loyalty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete offer
exports.deleteOffer = async (req, res) => {
  const { userId, offerId } = req.params;
  try {
    const loyalty = await LoyaltyOffer.findOne({ userId });
    if (!loyalty) return res.status(404).json({ message: "User not found" });

    loyalty.offers.id(offerId).remove();
    await loyalty.save();
    res.status(200).json({ message: "Offer deleted", loyalty });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get user's loyalty info
exports.getLoyalty = async (req, res) => {
  const { userId } = req.params;
  try {
    const loyalty = await LoyaltyOffer.findOne({ userId });
    if (!loyalty) return res.status(404).json({ message: "User not found" });
    res.status(200).json(loyalty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Note: Points are derived from attendance; redemption not implemented by design


/*const LoyaltyAccount = require("../models/Loyalty");
const { addTransaction, getOrCreateAccount } = require("../utils/loyalty");

// Get loyalty account
exports.getAccount = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const account = await getOrCreateAccount(userId);
    res.json(account);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Adjust points (admin or self redeem)
exports.adjustPoints = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { type = "adjust", points, reason = "manual", notes } = req.body;
    const account = await addTransaction({ userId, type, points, reason, performedBy: req.user?._id, notes });
    res.json(account);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}; */
