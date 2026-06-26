const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createReview, getReviewsByRestaurant } = require('../controllers/reviewController');

router.post('/', protect, createReview);
router.get('/:restaurantId', getReviewsByRestaurant);

module.exports = router;