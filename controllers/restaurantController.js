const Restaurant = require('../models/Restaurant');
const geocodeAddress = require('../utils/geocode');

// CREATE a restaurant
const createRestaurant = async (req, res) => {
  try {
    const { name, description, cuisine, address, image } = req.body;

    // Only restaurant owners can create restaurants
    if (req.user.role !== 'restaurant_owner') {
      return res.status(403).json({ message: 'Only restaurant owners can create restaurants' });
    }

    // Convert the address into coordinates
    const coordinates = await geocodeAddress(address);

    const restaurant = await Restaurant.create({
      name,
      description,
      cuisine,
      address,
      location: {
        type: 'Point',
        coordinates,
      },
      owner: req.user.id,
      image,
    });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create restaurant', error: error.message });
  }
};

// GET all restaurants
const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.status(200).json(restaurants);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch restaurants', error: error.message });
  }
};

// GET a single restaurant by ID
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.status(200).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch restaurant', error: error.message });
  }
};

// GET nearby restaurants (geospatial query)
const getNearbyRestaurants = async (req, res) => {
  try {
    const { lng, lat, maxDistance } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({ message: 'Longitude and latitude are required' });
    }

    const restaurants = await Restaurant.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: maxDistance ? parseInt(maxDistance) : 5000, // default 5km
        },
      },
    });

    res.status(200).json(restaurants);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch nearby restaurants', error: error.message });
  }
};

module.exports = {
  createRestaurant,
  getRestaurants,
  getRestaurantById,
  getNearbyRestaurants,
};