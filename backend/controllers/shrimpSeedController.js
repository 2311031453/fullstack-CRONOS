const ShrimpSeed = require('../models/ShrimpSeed');
const { validateShrimpSeedInput } = require('../utils/validation');

const getShrimpSeeds = async (req, res) => {
  try {
    const farmerId = req.user?.id || req.userId;
    const seeds = await ShrimpSeed.findByFarmer(farmerId);
    
    res.json({
      success: true,
      data: seeds,
      count: seeds.length
    });
  } catch (err) {
    console.error('[ERROR] Getting shrimp seeds:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get shrimp seeds',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const createShrimpSeed = async (req, res) => {
  try {
    const { location_id, grade, age_days, shrimp_type, quantity, seeding_date, estimated_harvest_date } = req.body;
    const farmerId = req.user?.id || req.userId;
    
    // Validate input (diperbarui dengan parameter tanggal)
    const { valid, errors } = validateShrimpSeedInput(grade, age_days, shrimp_type, quantity, seeding_date, estimated_harvest_date);
    if (!valid) {
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    const seed = await ShrimpSeed.create({
      farmer_id: farmerId,
      location_id,
      grade,
      age_days: parseInt(age_days),
      shrimp_type,
      quantity: parseInt(quantity),
      seeding_date: seeding_date || null,
      estimated_harvest_date: estimated_harvest_date || null
    });
    
    res.status(201).json({
      success: true,
      message: 'Shrimp seed record created successfully!',
      data: seed
    });
  } catch (err) {
    console.error('[ERROR] Creating shrimp seed:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to create shrimp seed record',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const updateShrimpSeed = async (req, res) => {
  try {
    const { seedId } = req.params;
    const updates = req.body;
    const farmerId = req.user?.id || req.userId;
    
    // Jika ada update pada tanggal, validasi input
    if (updates.grade || updates.age_days || updates.shrimp_type || updates.quantity || 
        updates.seeding_date || updates.estimated_harvest_date) {
      
      const { valid, errors } = validateShrimpSeedInput(
        updates.grade, 
        updates.age_days, 
        updates.shrimp_type, 
        updates.quantity,
        updates.seeding_date,
        updates.estimated_harvest_date
      );
      
      if (!valid) {
        return res.status(400).json({
          success: false,
          errors
        });
      }
    }
    
    const updatedSeed = await ShrimpSeed.update(seedId, farmerId, updates);
    
    if (!updatedSeed) {
      return res.status(404).json({
        success: false,
        message: 'Shrimp seed record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Shrimp seed record updated successfully!',
      data: updatedSeed
    });
  } catch (err) {
    console.error('[ERROR] Updating shrimp seed:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update shrimp seed record',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  getShrimpSeeds,
  createShrimpSeed,
  updateShrimpSeed
};