const FeedManagement = require('../models/FeedManagement');
const { validateFeedInput } = require('../utils/validation');

const getFeedRecords = async (req, res) => {
  try {
    const farmerId = req.user?.id || req.userId;
    const records = await FeedManagement.findByFarmer(farmerId);
    
    res.json({
      success: true,
      data: records,
      count: records.length
    });
  } catch (err) {
    console.error('[ERROR] Getting feed records:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get feed records',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const createFeedRecord = async (req, res) => {
  try {
    const { location_id, seed_id, feed_type, feed_date, planned_quantity, actual_quantity, notes } = req.body;
    const farmerId = req.user?.id || req.userId;
    
    // Validate input
    const { valid, errors } = validateFeedInput(feed_type, feed_date, planned_quantity, actual_quantity);
    if (!valid) {
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    const record = await FeedManagement.create({
      farmer_id: farmerId,
      location_id,
      seed_id,
      feed_type,
      feed_date,
      planned_quantity: parseFloat(planned_quantity),
      actual_quantity: actual_quantity ? parseFloat(actual_quantity) : null,
      notes
    });
    
    res.status(201).json({
      success: true,
      message: 'Feed record created successfully!',
      data: record
    });
  } catch (err) {
    console.error('[ERROR] Creating feed record:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to create feed record',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const getFeedSummary = async (req, res) => {
  try {
    const farmerId = req.user?.id || req.userId;
    const { start_date, end_date } = req.query;
    
    // Default to last 30 days if no dates provided
    const startDate = start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = end_date || new Date().toISOString().split('T')[0];
    
    const summary = await FeedManagement.getFeedSummary(farmerId, startDate, endDate);
    
    res.json({
      success: true,
      data: summary,
      period: { start_date: startDate, end_date: endDate }
    });
  } catch (err) {
    console.error('[ERROR] Getting feed summary:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get feed summary',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  getFeedRecords,
  createFeedRecord,
  getFeedSummary
};