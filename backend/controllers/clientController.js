//backend/controllers/clientController.js
const OrderClient = require('../models/OrderClient');
const Stock = require('../models/Stock');
const UserFarmer = require('../models/UserFarmer');
const { validateOrderInput } = require('../utils/validation');

// Get all farmers for client to choose from
const getFarmers = async (req, res) => {
  try {
    const farmers = await UserFarmer.getAllFarmers();
    
    // Get stock information for each farmer
    const farmersWithStock = await Promise.all(
      farmers.map(async (farmer) => {
        const stock = await Stock.findByFarmer(farmer.id);
        return {
          ...farmer,
          stock: stock || { 
            quantity_kg: 0, 
            price_per_kg: null,
            isAvailable: false
          }
        };
      })
    );
    
    res.json({
      success: true,
      data: farmersWithStock
    });
  } catch (err) {
    console.error('[ERROR] Getting farmers:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get farmers',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const createOrder = async (req, res) => {
  try {
    // 🔥 DEBUG: Tambahkan logging untuk memeriksa request
    console.log("Request body:", req.body);
    console.log("Headers:", req.headers);
    
    const { quantity_kg, delivery_method, vehicle_type, farmer_id } = req.body;
    
    // Validasi farmer_id
    if (!farmer_id) {
      return res.status(400).json({
        success: false,
        errors: { farmer_id: "Farmer selection is required" }
      });
    }
    
    // Input validation - tambahkan farmer_id sebagai parameter
    const { valid, errors } = validateOrderInput(quantity_kg, delivery_method, vehicle_type, farmer_id);
    if (!valid) {
      return res.status(400).json({ 
        success: false,
        errors 
      });
    }

    // Quantity validation
    const quantity = parseFloat(quantity_kg);
    if (isNaN(quantity) || quantity <= 0) {
      return res.status(400).json({ 
        success: false,
        errors: { quantity_kg: 'Invalid quantity: must be a positive number' }
      });
    }

    // Check farmer stock
    const farmerStock = await Stock.findByFarmer(farmer_id);
    if (!farmerStock) {
      return res.status(400).json({ 
        success: false,
        errors: { farmer_id: 'Farmer has no stock available' }
      });
    }
    
    if (farmerStock.quantity_kg < quantity) {
      return res.status(400).json({ 
        success: false,
        errors: { 
          quantity_kg: 'Insufficient stock',
          available: farmerStock.quantity_kg,
          requested: quantity
        }
      });
    }
    
    // Calculate total price
    const total_price = quantity * parseFloat(farmerStock.price_per_kg);
    
    // Create order
    const clientId = req.user?.id || req.userId;
    const order = await OrderClient.create({
      client_id: clientId,
      farmer_id,
      quantity_kg: quantity,
      total_price,
      delivery_method,
      vehicle_type: delivery_method === 'delivery' ? vehicle_type : null,
      status: 'pending'
    });

    // Add initial tracking
    await OrderClient.addTracking(order.id, 'pending', null, 'Order placed');

    res.status(201).json({
      success: true,
      message: 'Order created successfully!',
      data: order
    });
  } catch (err) {
    console.error('[ERROR] Creating order:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create order',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const clientId = req.user?.id || req.userId;
    const orders = await OrderClient.findByClient(clientId);
    
    res.json({
      success: true,
      data: orders || [],
      count: orders?.length || 0
    });
  } catch (err) {
    console.error('[ERROR] Fetching orders:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get orders',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const completeOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const clientId = req.user?.id || req.userId;
    
    // Get order details (dengan clientId)
    const order = await OrderClient.findById(orderId, clientId);
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    // Hapus pengecekan redundan karena sudah difilter di query
    // Check status
    if (order.status !== 'delivered' && order.delivery_method === 'delivery') {
      return res.status(400).json({ 
        success: false,
        message: 'Order must be delivered before completion',
        currentStatus: order.status
      });
    }
    
    // Update status
    const updatedOrder = await OrderClient.updateStatus(orderId, 'completed');
    
    // Add tracking for completion
    await OrderClient.addTracking(orderId, 'completed', null, 'Order completed by client');
    
    res.json({
      success: true,
      message: 'Order marked as completed!',
      data: updatedOrder
    });
  } catch (err) {
    console.error('[ERROR] Completing order:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to complete order',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const getOrderTracking = async (req, res) => {
  try {
    const { orderId } = req.params;
    const clientId = req.user?.id || req.userId;
    
    // Verify order ownership
    const order = await OrderClient.findById(orderId, clientId);
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    const tracking = await OrderClient.getTracking(orderId, clientId);
    
    res.json({
      success: true,
      data: tracking
    });
  } catch (err) {
    console.error('[ERROR] Getting order tracking:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to get order tracking',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  getFarmers,
  createOrder,
  getOrders,
  completeOrder,
  getOrderTracking
};