//KODE BACKEND VANAME TRACEABILITY SYSTEM
//BACKEND EXPRESSJS

//backend/config/db.js
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: process.env.NODE_ENV === 'production' 
    ? { rejectUnauthorized: false } 
    : false
});
// Test the connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Error connecting to PostgreSQL:', err);
  } else {
    console.log('Connected to PostgreSQL at:', res.rows[0].now);
  }
});

module.exports = pool;

//backend/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserClient = require('../models/UserClient');
const UserFarmer = require('../models/UserFarmer');
const { validateRegisterInput, validateLoginInput } = require('../utils/validation');

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validasi input
    const { valid, errors } = validateRegisterInput(name, email, password, role);
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }

    // Cek email sudah dipakai di kedua tabel
    const existingClient = await UserClient.findByEmail(email);
    const existingFarmer = await UserFarmer.findByEmail(email);
    
    if (existingClient || existingFarmer) {
      return res.status(400).json({ success: false, errors: { email: 'Email already in use' } });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    let newUser;
    
    // Simpan user berdasarkan role
    if (role === 'client') {
      newUser = await UserClient.create({
        name,
        email,
        password: hashedPassword
      });
    } else {
      newUser = await UserFarmer.create({
        name,
        email,
        password: hashedPassword
      });
    }

    // Generate token
    const token = jwt.sign(
      {
        userId: newUser.id,
        role: role,
        name: newUser.name,
        email: newUser.email
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: role
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: err.message
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { valid, errors } = validateLoginInput(email, password);
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }

    // Cari user di kedua tabel
    let user = await UserClient.findByEmail(email);
    let role = 'client';
    
    if (!user) {
      user = await UserFarmer.findByEmail(email);
      role = 'farmer';
    }
    
    if (!user) {
      return res.status(400).json({ success: false, errors: { email: 'User not found' } });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, errors: { password: 'Invalid credentials' } });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: role,
        name: user.name,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: err.message
    });
  }
};

module.exports = { register, login };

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

//backend/middlewares/authMiddleware.js

const jwt = require('jsonwebtoken');

// Middleware autentikasi
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  console.log('[AUTH] Incoming request to:', req.path);
  console.log('[AUTH] Token received:', token ? '*****' + token.slice(-5) : 'none');

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'missing_token',
      message: 'Authorization token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Konsisten menggunakan req.user.id
    req.user = {
      id: decoded.userId,
      role: decoded.role,
      name: decoded.name,
      email: decoded.email
    };
    
    // Juga set req.userId untuk kompatibilitas
    req.userId = decoded.userId;

    console.log(`[AUTH] Authenticated user - ID: ${req.user.id}, Role: ${req.user.role}`);
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: err.name === 'TokenExpiredError' ? 'token_expired' : 'invalid_token',
      message: 'Invalid or expired token'
    });
  }
};

// Middleware otorisasi role
const roleMiddleware = (requiredRole) => (req, res, next) => {
  const userRole = req.user?.role;
  const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  console.log('[ROLE] Checking authorization:', { path: req.path, requiredRole: allowedRoles, userRole });

  if (!userRole || !allowedRoles.includes(userRole)) {
    console.log('[ROLE] Role mismatch:', { required: allowedRoles, actual: userRole });
    return res.status(403).json({
      success: false,
      error: 'role_mismatch',
      message: `Access denied. Requires role: ${allowedRoles.join(' or ')}`,
      yourRole: userRole,
      requiredRole: allowedRoles
    });
  }

  console.log('[ROLE] Authorization granted');
  next();
};

module.exports = {
  authMiddleware,
  roleMiddleware
};

//backend/middlewares/errorMiddleware.js
const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);
  
  // Default error message and status code
  let message = 'Something went wrong';
  let statusCode = 500;
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
  }
  
  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorMiddleware;

//backend/models/OrderClient.js
const pool = require('../config/db');

const OrderClient = {
  // Client membuat order
  async create({ client_id, farmer_id, quantity_kg, total_price, delivery_method, vehicle_type, status = 'pending' }) {
    const query = `
      INSERT INTO orders 
      (client_id, farmer_id, role_created, quantity_kg, total_price, delivery_method, vehicle_type, status) 
      VALUES ($1, $2, 'client', $3, $4, $5, $6, $7) 
      RETURNING *
    `;
    
    // Pastikan tipe data sesuai dengan database
    const values = [
      parseInt(client_id),        // pastikan integer
      parseInt(farmer_id),        // pastikan integer
      parseFloat(quantity_kg),    // pastikan float/numeric
      parseFloat(total_price),    // pastikan float/numeric
      delivery_method,
      vehicle_type,
      status
    ];
    
    try {
      const { rows } = await pool.query(query, values);
      return rows[0];
    } catch (err) {
      console.error('Error creating client order:', err);
      throw err;
    }
  },

  // Client melihat semua order miliknya
  async findByClient(client_id) {
    const query = `
      SELECT o.*, uf.name as farmer_name, uf.email as farmer_email
      FROM orders o 
      JOIN userfarmer uf ON o.farmer_id = uf.id 
      WHERE o.client_id = $1 
      ORDER BY o.created_at DESC
    `;
    try {
      const { rows } = await pool.query(query, [client_id]);
      return rows;
    } catch (err) {
      console.error('Error finding client orders:', err);
      throw err;
    }
  },

  // Client melihat detail order tertentu
  async findById(id, client_id) {
    const query = `
      SELECT * FROM orders 
      WHERE id = $1 AND client_id = $2
    `;
    try {
      const { rows } = await pool.query(query, [id, client_id]);
      return rows[0];
    } catch (err) {
      console.error('Error finding client order by ID:', err);
      throw err;
    }
  },

  // Update status (digunakan saat client complete order)
  async updateStatus(id, status) {
    const query = `
      UPDATE orders 
      SET status = $1, updated_at = NOW() 
      WHERE id = $2
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [status, id]);
      return rows[0];
    } catch (err) {
      console.error('Error updating order status:', err);
      throw err;
    }
  },

  // Client bisa cancel order sebelum diproses farmer
  async cancelOrder(id, client_id) {
    const query = `
      UPDATE orders
      SET status = 'cancelled', updated_at = NOW()
      WHERE id = $1 AND client_id = $2 AND status = 'pending'
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [id, client_id]);
      return rows[0];
    } catch (err) {
      console.error('Error cancelling order:', err);
      throw err;
    }
  },

  // Tambahkan tracking untuk order
  async addTracking(order_id, status, location = null, notes = null) {
    const query = `
      INSERT INTO order_tracking (order_id, order_type, status, location, notes)
      VALUES ($1, 'client', $2, $3, $4)
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [order_id, status, location, notes]);
      return rows[0];
    } catch (err) {
      console.error('Error adding client tracking:', err);
      throw err;
    }
  },

  // Ambil tracking order
  async getTracking(order_id, client_id) {
    const query = `
      SELECT t.* 
      FROM order_tracking t
      JOIN orders o ON t.order_id = o.id
      WHERE t.order_id = $1 AND o.client_id = $2
      ORDER BY t.created_at ASC
    `;
    try {
      const { rows } = await pool.query(query, [order_id, client_id]);
      return rows;
    } catch (err) {
      console.error('Error getting client tracking:', err);
      throw err;
    }
  }
};

module.exports = OrderClient;

// backend/models/OrderFarmer.js
const pool = require('../config/db');

const OrderFarmer = {
  // Farmer melihat semua order yang ditujukan ke dia
  async findByFarmer(farmer_id) {
    const query = `
      SELECT o.*, uc.name as client_name, uc.email as client_email
      FROM orders o
      JOIN userclient uc ON o.client_id = uc.id
      WHERE o.farmer_id = $1
      ORDER BY o.created_at DESC
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows;
    } catch (err) {
      console.error('Error finding farmer orders:', err);
      throw err;
    }
  },

  // Farmer melihat detail order tertentu
  async findById(id, farmer_id) {
    const query = `
      SELECT * FROM orders 
      WHERE id = $1 AND farmer_id = $2
    `;
    try {
      const { rows } = await pool.query(query, [id, farmer_id]);
      return rows[0];
    } catch (err) {
      console.error('Error finding farmer order by ID:', err);
      throw err;
    }
  },

  // Farmer menerima / menolak order
  async updateStatus(id, farmer_id, status) {
    const allowedStatuses = ['approved', 'cancelled', 'shipped', 'delivered', 'completed'];
    if (!allowedStatuses.includes(status)) {
      throw new Error(`Status ${status} tidak diizinkan untuk farmer`);
    }

    const query = `
      UPDATE orders
      SET status = $1, updated_at = NOW()
      WHERE id = $2 AND farmer_id = $3
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [status, id, farmer_id]);
      return rows[0];
    } catch (err) {
      console.error('Error updating farmer order status:', err);
      throw err;
    }
  },

  // Farmer bisa menambahkan tracking (misal sudah dikirim)
  async addTracking(order_id, farmer_id, status, location = null, notes = null) {
    // Pastikan order benar milik farmer ini
    const checkQuery = `SELECT id FROM orders WHERE id = $1 AND farmer_id = $2`;
    const { rowCount } = await pool.query(checkQuery, [order_id, farmer_id]);
    if (rowCount === 0) throw new Error('Order tidak ditemukan atau bukan milik farmer ini');

    const query = `
      INSERT INTO order_tracking (order_id, order_type, status, location, notes)
      VALUES ($1, 'farmer', $2, $3, $4)
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [order_id, status, location, notes]);
      return rows[0];
    } catch (err) {
      console.error('Error adding farmer tracking:', err);
      throw err;
    }
  },

  // Farmer lihat semua tracking untuk order tertentu
  async getTracking(order_id, farmer_id) {
    const query = `
      SELECT t.* 
      FROM order_tracking t
      JOIN orders o ON t.order_id = o.id
      WHERE t.order_id = $1 AND o.farmer_id = $2
      ORDER BY t.created_at ASC
    `;
    try {
      const { rows } = await pool.query(query, [order_id, farmer_id]);
      return rows;
    } catch (err) {
      console.error('Error getting farmer tracking:', err);
      throw err;
    }
  }
};

module.exports = OrderFarmer;

//backend/models/Stock.js
const pool = require('../config/db');

const Stock = {
  async findByFarmer(farmer_id) {
    const query = 'SELECT * FROM stock WHERE farmer_id = $1';
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows[0];
    } catch (err) {
      console.error('Error finding stock by farmer:', err);
      throw err;
    }
  },

  async createOrUpdate({ farmer_id, quantity_kg, price_per_kg = 65000 }) {
    // Check if stock exists
    const existing = await this.findByFarmer(farmer_id);
    
    if (existing) {
      const query = `
        UPDATE stock 
        SET quantity_kg = $1, price_per_kg = $2, updated_at = NOW() 
        WHERE farmer_id = $3 
        RETURNING *
      `;
      try {
        const { rows } = await pool.query(query, [quantity_kg, price_per_kg, farmer_id]);
        return rows[0];
      } catch (err) {
        console.error('Error updating stock:', err);
        throw err;
      }
    } else {
      const query = `
        INSERT INTO stock (farmer_id, quantity_kg, price_per_kg) 
        VALUES ($1, $2, $3) 
        RETURNING *
      `;
      try {
        const { rows } = await pool.query(query, [farmer_id, quantity_kg, price_per_kg]);
        return rows[0];
      } catch (err) {
        console.error('Error creating stock:', err);
        throw err;
      }
    }
  },

  async reduceStock(farmer_id, quantity_kg) {
    const query = `
      UPDATE stock 
      SET quantity_kg = quantity_kg - $1, updated_at = NOW() 
      WHERE farmer_id = $2 AND quantity_kg >= $1
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [quantity_kg, farmer_id]);
      if (rows.length === 0) {
        throw new Error('Insufficient stock or stock not found');
      }
      return rows[0];
    } catch (err) {
      console.error('Error reducing stock:', err);
      throw err;
    }
  }
};

module.exports = Stock;

//backend/models/UserClient.js
const pool = require('../config/db');

const UserClient = {
  async findByEmail(email) {
    const query = 'SELECT * FROM userclient WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    return rows[0];
  },

  async create({ name, email, password }) {
    const query = 'INSERT INTO userclient (name, email, password) VALUES ($1, $2, $3) RETURNING *';
    const { rows } = await pool.query(query, [name, email, password]);
    return rows[0];
  },

  async findById(id) {
    const query = 'SELECT id, name, email FROM userclient WHERE id = $1';
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  }
};

module.exports = UserClient;

//backend/models/UserFarmer.js
const pool = require('../config/db');

const UserFarmer = {
  async findByEmail(email) {
    const query = 'SELECT * FROM userfarmer WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    return rows[0];
  },

  async create({ name, email, password }) {
    const query = 'INSERT INTO userfarmer (name, email, password) VALUES ($1, $2, $3) RETURNING *';
    const { rows } = await pool.query(query, [name, email, password]);
    return rows[0];
  },

  async findById(id) {
    const query = 'SELECT id, name, email FROM userfarmer WHERE id = $1';
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  },

  async getAllFarmers() {
    const query = 'SELECT id, name, email FROM userfarmer ORDER BY name';
    const { rows } = await pool.query(query);
    return rows;
  }
};

module.exports = UserFarmer;

//backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;


//backend/routes/clientRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const clientController = require('../controllers/clientController');

router.use(authMiddleware);
router.use(roleMiddleware('client')); // hanya client

router.get('/auth-check', (req, res) => {
  res.json({
    success: true,
    user: req.user,
    message: 'Authenticated as client'
  });
});

// Farmers
router.get('/farmers', clientController.getFarmers);

// Orders
router.route('/orders')
  .get(clientController.getOrders)
  .post(clientController.createOrder);

router.put('/orders/:orderId/complete', clientController.completeOrder);
router.get('/orders/:orderId/tracking', clientController.getOrderTracking);

module.exports = router;


//backend/routes/farmerRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const farmerController = require('../controllers/farmerController');

router.use(authMiddleware);
router.use(roleMiddleware('farmer')); // hanya farmer

// Stock
router.route('/stock')
  .get(farmerController.getStock)
  .put(farmerController.updateStock);

// Orders
router.get('/orders', farmerController.getOrders);
router.put('/orders/:orderId/status', farmerController.updateOrderStatus); // Diubah endpoint

module.exports = router;

//backend/utils/security.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 12);
};

const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken
};

//backend/utils/validation.js
const validateRegisterInput = (name, email, password, role) => {
  const errors = {};
  
  if (!name || name.trim() === '') {
    errors.name = 'Name is required';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }
  
  if (!email || email.trim() === '') {
    errors.email = 'Email is required';
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.email = 'Email is invalid';
    }
  }
  
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  } else if (password.length > 50) {
    errors.password = 'Password cannot exceed 50 characters';
  }
  
  if (!role || !['farmer', 'client'].includes(role)) {
    errors.role = 'Role must be either farmer or client';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

const validateLoginInput = (email, password) => {
  const errors = {};
  
  if (!email || email.trim() === '') {
    errors.email = 'Email is required';
  }
  
  if (!password || password.trim() === '') {
    errors.password = 'Password is required';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

const validateStockInput = (quantity_kg, price_per_kg) => {
  const errors = {};
  
  if (!quantity_kg || isNaN(quantity_kg)) {
    errors.quantity_kg = 'Quantity must be a number';
  } else if (quantity_kg < 0) {
    errors.quantity_kg = 'Quantity cannot be negative';
  } else if (quantity_kg > 9000000000000000000) {
    errors.quantity_kg = 'Quantity is too large';
  }
  
  if (price_per_kg && (isNaN(price_per_kg) || price_per_kg <= 0)) {
    errors.price_per_kg = 'Price per kg must be a positive number';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

const validateOrderInput = (quantity_kg, delivery_method, vehicle_type, farmer_id) => {
  const errors = {};
  
  if (!quantity_kg || isNaN(quantity_kg)) {
    errors.quantity_kg = 'Quantity must be a number';
  } else if (quantity_kg <= 0) {
    errors.quantity_kg = 'Quantity must be positive';
  } else if (quantity_kg > 9000000000000000000) {
    errors.quantity_kg = 'Maximum order quantity is 9000000000000000000 kg';
  }
  
  if (!delivery_method || !['pickup', 'delivery'].includes(delivery_method)) {
    errors.delivery_method = 'Delivery method must be pickup or delivery';
  }
  
  if (delivery_method === 'delivery') {
    if (!vehicle_type) {
      errors.vehicle_type = 'Vehicle type is required for delivery';
    } else if (!['pick-up', 'truck'].includes(vehicle_type)) {
      errors.vehicle_type = 'Vehicle type must be pick-up or truck';
    }
  }
  
  // Validasi farmer_id
  if (!farmer_id) {
    errors.farmer_id = 'Farmer selection is required';
  } else if (isNaN(farmer_id)) {
    errors.farmer_id = 'Farmer ID must be a valid number';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateStockInput,
  validateOrderInput
};

//backend/app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const clientRoutes = require('./routes/clientRoutes');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

// 🔥 MIDDLEWARE DEBUG: Tambahkan middleware untuk debugging request
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  next();
});

// Security middlewares
app.use(helmet());
app.use(cors({
  origin: true, // Mengizinkan semua origin
  credentials: true
}));

// ⚠️ MIDDLEWARE PENTING: Pastikan express.json() dan express.urlencoded() 
// ditempatkan SEBELUM routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/client', clientRoutes);

// Error handling middleware
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


#backend
DB_HOST=c-greenproject.org
DB_DATABASE=vstats
DB_USER=adminvps
DB_PASSWORD=pwdDB@123
DB_PORT=5432
JWT_SECRET=c387cf15d92cdf3f87f4be00c90fb4f3cb779757b913bfef081927ff9b9be7edbdf1de525882b155e9cbb68e543d6f7eef7d0acf200320bccdfa0ae380ed5fcf
JWT_EXPIRES_IN=30d
PORT=5000
NODE_ENV=development

CREATE TABLE order_tracking (
  id SERIAL PRIMARY KEY,
  order_id INTEGER,
  order_type VARCHAR(10) CHECK (order_type IN ('client', 'farmer')),
  status VARCHAR(50) NOT NULL,
  location VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES userclient(id),
  farmer_id INTEGER REFERENCES userfarmer(id),
  role_created VARCHAR(20) NOT NULL CHECK (role_created IN ('client','farmer')),
  quantity_kg DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(15,2) NOT NULL,
  delivery_method VARCHAR(50) NOT NULL CHECK (delivery_method IN ('pickup', 'delivery')),
  vehicle_type VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending' 
       CHECK (status IN ('pending', 'approved', 'shipped', 'delivered', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE userfarmer (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE userclient (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stock (
  id SERIAL PRIMARY KEY,
  farmer_id INTEGER REFERENCES userfarmer(id) UNIQUE,
  quantity_kg DECIMAL(10,2) DEFAULT 0,
  price_per_kg DECIMAL(10,2) DEFAULT 65000,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);