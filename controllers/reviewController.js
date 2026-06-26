const Review = require('../models/Review');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');

// CREATE a review
const createReview = async (req, res) => {
  try {
    const { orderId, rating, comment } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only review your own orders' });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({ message: 'You can only review delivered orders' });
    }

    const existingReview = await Review.findOne({ order: orderId });
    if (existingReview) {
      return res.status(400).json({ message: 'You already reviewed this order' });
    }

    const review = await Review.create({
      user: req.user.id,
      restaurant: order.restaurant,
      order: orderId,
      rating,
      comment,
    });

    // Recalculate the restaurant's average rating
    const allReviews = await Review.find({ restaurant: order.restaurant });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Restaurant.findByIdAndUpdate(order.restaurant, { rating: avgRating });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create review', error: error.message });
  }
};

// GET all reviews for a restaurant
const getReviewsByRestaurant = async (req, res) => {
  try {
    const reviews = await Review.find({ restaurant: req.params.restaurantId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reviews', error: error.message });
  }
};

module.exports = { createReview, getReviewsByRestaurant };