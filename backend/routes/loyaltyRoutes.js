// backend/routes/loyaltyRoutes.js
const express = require("express");
const router = express.Router();
const loyaltyController = require("../Controllers/loyaltyController");

router.post("/add-points", loyaltyController.addPoints);
router.post("/create-offer", loyaltyController.createOffer);
router.put("/update-offer/:userId/:offerId", loyaltyController.updateOffer);
router.delete("/delete-offer/:userId/:offerId", loyaltyController.deleteOffer);
router.get("/user/:userId", loyaltyController.getLoyalty);

module.exports = router;

/*import express from "express";
import { addPoints, redeemPoints, getLoyalty } from "../controllers/loyaltyController.js";

const router = express.Router();

router.post("/add", addPoints);
router.post("/redeem", redeemPoints);
router.get("/:userId", getLoyalty);

export default router; */
