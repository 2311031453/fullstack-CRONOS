//backend/models/logisticsController.js
const Logistics = require('../models/Logistics');
const OrderClient = require('../models/OrderClient');

const createLogistics = async (req, res) => {
  try {
    const {
      order_id,
      vehicle_type,
      license_plate,
      departure_location,
      destination_location,
      estimated_departure_time,
      estimated_arrival_time
    } = req.body;

    const client_id = req.user.id;

    // Validasi input
    if (!order_id || !vehicle_type || !license_plate || !departure_location || 
        !destination_location || !estimated_departure_time || !estimated_arrival_time) {
      return res.status(400).json({
        success: false,
        message: 'All logistics fields are required'
      });
    }

    // Pastikan order milik client
    const order = await OrderClient.findById(order_id, client_id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or not authorized'
      });
    }

    const logistics = await Logistics.create({
      order_id,
      client_id,
      vehicle_type,
      license_plate,
      departure_location,
      destination_location,
      estimated_departure_time,
      estimated_arrival_time
    });

    res.status(201).json({
      success: true,
      message: 'Logistics created successfully!',
      data: logistics
    });
  } catch (err) {
    console.error('[ERROR] Creating logistics:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to create logistics',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const getLogisticsByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const client_id = req.user.id;

    const logistics = await Logistics.findByOrder(orderId, client_id);
    
    if (!logistics) {
      return res.status(404).json({
        success: false,
        message: 'Logistics not found for this order'
      });
    }

    res.json({
      success: true,
      data: logistics
    });
  } catch (err) {
    console.error('[ERROR] Getting logistics:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get logistics',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const updateLogisticsStatus = async (req, res) => {
  try {
    const { logisticsId } = req.params;
    const { status, timestamp } = req.body;
    const client_id = req.user.id;

    const validStatuses = ['scheduled', 'departed', 'arrived', 'loading', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const logistics = await Logistics.updateStatus(logisticsId, status, timestamp);
    
    res.json({
      success: true,
      message: `Logistics status updated to ${status}!`,
      data: logistics
    });
  } catch (err) {
    console.error('[ERROR] Updating logistics status:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update logistics status',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  createLogistics,
  getLogisticsByOrder,
  updateLogisticsStatus
};