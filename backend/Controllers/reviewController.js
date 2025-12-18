// backend/controllers/reviewController.js
const Product = require('../models/Review'); // adjust path if needed
const mongoose = require('mongoose');

exports.addProductReview = async (req, res) => {
  try {
    const productId = req.params.id;
    const { rating, title, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const review = {
      user: req.user._id, // make sure you have auth middleware
      rating,
      title,
      comment,
      createdAt: new Date(),
    };

    product.reviews.push(review);

    // Recalculate average rating
    product.averageRating =
      product.reviews.reduce((acc, r) => acc + r.rating, 0) /
      product.reviews.length;

    product.reviewCount = product.reviews.length;

    await product.save();

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getProductReviews = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).select('reviews');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ success: true, reviews: product.reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
