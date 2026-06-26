const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createRestaurant,
  getRestaurants,
  getRestaurantById,
  getNearbyRestaurants,
} = require('../controllers/restaurantController');

router.post('/', protect, createRestaurant);
router.get('/', getRestaurants);
router.get('/nearby', getNearbyRestaurants);
router.get('/:id', getRestaurantById);

module.exports = router;