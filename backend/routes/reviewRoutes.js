// backend/routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const {
  addProductReview,
  getProductReviews,
} = require('../controllers/reviewController');

// Add a review to a product
router.post('/products/:id/reviews', addProductReview);

// Get reviews for a product
router.get('/products/:id/reviews', getProductReviews);

module.exports = router;
