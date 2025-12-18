const LoyaltyAccount = require("../models/Loyalty");

async function getOrCreateAccount(userId) {
  let account = await LoyaltyAccount.findOne({ user: userId });
  if (!account) {
    account = await LoyaltyAccount.create({ user: userId, totalPoints: 0, transactions: [] });
  }
  return account;
}

async function addTransaction({ userId, type, points, reason = "manual", relatedModel, relatedId, performedBy, notes }) {
  if (!Number.isFinite(points)) throw new Error("Points must be a number");
  const account = await getOrCreateAccount(userId);

  const newBalance = Math.max(0, (account.totalPoints || 0) + (type === "redeem" ? -points : points));

  account.transactions.push({
    type,
    points,
    reason,
    relatedModel,
    relatedId,
    balanceAfter: newBalance,
    performedBy,
    notes,
  });

  account.totalPoints = newBalance;
  await account.save();
  return account;
}

module.exports = {
  getOrCreateAccount,
  addTransaction,
};
