const FarmLocation = require('../models/FarmLocation');
const { validateFarmLocationInput } = require('../utils/validation');

const getFarmLocations = async (req, res) => {
  try {
    const farmerId = req.user?.id || req.userId;
    const locations = await FarmLocation.findByFarmer(farmerId);
    
    res.json({
      success: true,
      data: locations,
      count: locations.length
    });
  } catch (err) {
    console.error('[ERROR] Getting farm locations:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get farm locations',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const createFarmLocation = async (req, res) => {
  try {
    const { location_name, capacity, area, ownership_status } = req.body;
    const farmerId = req.user?.id || req.userId;
    
    // Validate input
    const { valid, errors } = validateFarmLocationInput(location_name, capacity, area, ownership_status);
    if (!valid) {
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    // Check if location name already exists for this farmer
    const existingLocations = await FarmLocation.findByFarmer(farmerId);
    const nameExists = existingLocations.some(loc => 
      loc.location_name.toLowerCase() === location_name.toLowerCase()
    );
    
    if (nameExists) {
      return res.status(400).json({
        success: false,
        errors: { location_name: 'Location name already exists for this farmer' }
      });
    }
    
    const location = await FarmLocation.create({
      farmer_id: farmerId,
      location_name,
      capacity: parseFloat(capacity),
      area: parseFloat(area),
      ownership_status
    });
    
    res.status(201).json({
      success: true,
      message: 'Farm location created successfully!',
      data: location
    });
  } catch (err) {
    console.error('[ERROR] Creating farm location:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to create farm location',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const updateFarmLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    const updates = req.body;
    const farmerId = req.user?.id || req.userId;
    
    const updatedLocation = await FarmLocation.update(locationId, farmerId, updates);
    
    if (!updatedLocation) {
      return res.status(404).json({
        success: false,
        message: 'Farm location not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Farm location updated successfully!',
      data: updatedLocation
    });
  } catch (err) {
    console.error('[ERROR] Updating farm location:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update farm location',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const deleteFarmLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    const farmerId = req.user?.id || req.userId;
    
    const deletedLocation = await FarmLocation.delete(locationId, farmerId);
    
    if (!deletedLocation) {
      return res.status(404).json({
        success: false,
        message: 'Farm location not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Farm location deleted successfully!',
      data: deletedLocation
    });
  } catch (err) {
    console.error('[ERROR] Deleting farm location:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete farm location',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  getFarmLocations,
  createFarmLocation,
  updateFarmLocation,
  deleteFarmLocation
};