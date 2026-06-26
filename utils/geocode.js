const axios = require('axios');

const geocodeAddress = async (address) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: address,
        format: 'json',
        limit: 1,
      },
      headers: {
        'User-Agent': 'food-delivery-app-learning-project',
      },
    });

    if (response.data.length === 0) {
      throw new Error('Address not found');
    }

    const { lat, lon } = response.data[0];
    return [parseFloat(lon), parseFloat(lat)]; // [longitude, latitude] order for MongoDB
  } catch (error) {
    throw new Error('Geocoding failed: ' + error.message);
  }
};

module.exports = geocodeAddress;