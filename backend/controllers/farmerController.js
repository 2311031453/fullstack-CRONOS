//backend/controllers/farmerController.js
const Stock = require('../models/Stock');
const OrderFarmer = require('../models/OrderFarmer');
const { validateStockInput } = require('../utils/validation');

const getStock = async (req, res) => {
  try {
    const farmerId = req.user?.id || req.userId;
    const stock = await Stock.findByFarmer(farmerId);
    
    if (!stock) {
      return res.json({
        success: true,
        data: {
          farmer_id: farmerId,
          quantity_kg: 0,
          price_per_kg: 65000
        }
      });
    }
    
    res.json({
      success: true,
      data: stock
    });
  } catch (err) {
    console.error('[ERROR] Getting stock:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get stock information',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const updateStock = async (req, res) => {
  try {
    const { quantity_kg, price_per_kg } = req.body;
    const farmerId = req.user?.id || req.userId;
    
    // Validate input
    const { valid, errors } = validateStockInput(quantity_kg);
    if (!valid) {
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    // Update or create stock
    const stock = await Stock.createOrUpdate({
      farmer_id: farmerId,
      quantity_kg,
      price_per_kg: price_per_kg || 65000
    });
    
    res.json({
      success: true,
      message: 'Stock updated successfully!',
      data: stock
    });
  } catch (err) {
    console.error('[ERROR] Updating stock:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update stock',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const farmerId = req.user?.id || req.userId;
    const orders = await OrderFarmer.findByFarmer(farmerId);
    
    res.json({
      success: true,
      data: orders || [],
      count: orders?.length || 0
    });
  } catch (err) {
    console.error('[ERROR] Fetching farmer orders:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get orders',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const farmerId = req.user?.id || req.userId;
    
    console.log('Updating order:', { orderId, status, farmerId });
    
    // Validate status
    const validStatuses = ['pending', 'approved', 'shipped', 'delivered', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
        validStatuses
      });
    }
    
    // Verify order exists and belongs to farmer
    const order = await OrderFarmer.findById(orderId);
    console.log('Found order:', order);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Pastikan farmer_id sesuai dan dalam format yang sama (string/ObjectId)
    if (order.farmer_id && order.farmer_id.toString() !== farmerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }
    
    // Update status
    const updatedOrder = await OrderFarmer.updateStatus(orderId, status);
    
    // Add tracking
    const OrderClient = require('../models/OrderClient');
    await OrderClient.addTracking(orderId, status, `Status updated by farmer`);
    
    // Reduce stock if order is approved
    if (status === 'approved') {
      await Stock.reduceStock(farmerId, order.quantity_kg);
    }
    
    res.json({
      success: true,
      message: `Order status updated to ${status}!`,
      data: updatedOrder
    });
  } catch (err) {
    console.error('[ERROR] Updating order status:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  getStock,
  updateStock,
  getOrders,
  updateOrderStatus
};