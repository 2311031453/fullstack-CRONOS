const Traceability = require('../models/Traceability');

const getOrderTraceability = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const traceability = await Traceability.getFullTraceability(orderId);
    
    if (!traceability) {
      return res.status(404).json({
        success: false,
        message: 'Traceability data not found for this order'
      });
    }
    
    res.json({
      success: true,
      data: traceability
    });
  } catch (err) {
    console.error('[ERROR] Getting order traceability:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get order traceability',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  getOrderTraceability
};