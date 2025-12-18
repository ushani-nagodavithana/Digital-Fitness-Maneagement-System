const express = require("express");
const {
  createOffer,
  getOffers,
  updateOffer,
  deleteOffer,
} = require("../Controllers/offerController.js");

const router = express.Router();

router.post("/", createOffer);
router.get("/", getOffers);
router.put("/:id", updateOffer);
router.delete("/:id", deleteOffer);

module.exports = router;
