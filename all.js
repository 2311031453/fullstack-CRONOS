untuk tabel user coba di ganti menjadi 2 tabel yaitu userclient dan userfarmer, dan untuk table orders buat jadi 2 yaitu ordersclient dan ordersfarmer
buat kode query tabelnya untuk postgresql dan terapkan pada kode backend dan front end
buat untuk multiuser dan tampilkan farmer mana yang update stock dan client mana yang membuat order dan client bisa memilih farmer manapun yang sudah update stock
buat sebagus mungkin dan selengkap mungkin
register dan login dilakukan secara otomatis tanpa demo account
buat register dulu munculkan notifikasi berhasil register, lalu login muncul notifikasi berhasil login.
kalau client pilih delivery bisa cek ordertracking sesuai dengan urutan pengiriman dan jika sudah sampai client bisa menandakan pesanan selesai, jika client pilih pick up berarti ditandai selesai otomatis
dan saat mau log out tanya iya atau tidak
logout dikanan atas
untuk app.js backend ini dganti "origin: 'http://localhost:3001', // Diubah sesuai kode pertama (frontend URL)" takutnya menyusahkan saat build

"//KODE BACKEND VANAME TRACEABILITY SYSTEM

#backend
DB_HOST=c-greenproject.org
DB_DATABASE=VSTATS
DB_USER=adminvps
DB_PASSWORD=pwdDB@123
DB_PORT=5432
JWT_SECRET=c387cf15d92cdf3f87f4be00c90fb4f3cb779757b913bfef081927ff9b9be7edbdf1de525882b155e9cbb68e543d6f7eef7d0acf200320bccdfa0ae380ed5fcf
JWT_EXPIRES_IN=30d
PORT=5000
NODE_ENV=development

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

//controller/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validateRegisterInput, validateLoginInput } = require('../utils/validation');

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validasi input
    const { valid, errors } = validateRegisterInput(name, email, password, role);
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }

    // Cek email sudah dipakai
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, errors: { email: 'Email already in use' } });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Simpan user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    // Generate token
    const token = jwt.sign(
      {
        userId: newUser.id,
        role: newUser.role,
        name: newUser.name,
        email: newUser.email
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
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

    const user = await User.findByEmail(email);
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
        role: user.role,
        name: user.name,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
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

// backend/controllers/clientController.js
const Order = require('../models/Order');
const Stock = require('../models/Stock');
const { validateOrderInput } = require('../utils/validation');

const createOrder = async (req, res) => {
  try {
    const { quantity_kg, delivery_method, vehicle_type, farmer_id } = req.body;
    
    // Input validation
    const { valid, errors } = validateOrderInput(quantity_kg, delivery_method, vehicle_type);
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
        message: 'Invalid quantity: must be a positive number' 
      });
    }

    // Check farmer stock
    const farmerStock = await Stock.findByFarmer(farmer_id);
    if (!farmerStock) {
      return res.status(400).json({ 
        success: false,
        message: 'Farmer has no stock available' 
      });
    }
    
    if (farmerStock.quantity_kg < quantity) {
      return res.status(400).json({ 
        success: false,
        message: 'Insufficient stock',
        available: farmerStock.quantity_kg,
        requested: quantity
      });
    }
    
    // Calculate total price
    const total_price = quantity * parseFloat(farmerStock.price_per_kg);
    
    // Create order
    const order = await Order.create({
      client_id: req.user?.id || req.userId,
      farmer_id,
      quantity_kg: quantity,
      total_price,
      delivery_method,
      vehicle_type: delivery_method === 'delivery' ? vehicle_type : null,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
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
    const orders = await Order.findByClient(clientId);
    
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
    
    // Get order details
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    // Verify ownership
    if (order.client_id.toString() !== clientId.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'You can only complete your own orders' 
      });
    }
    
    // Check status
    if (order.status !== 'delivered') {
      return res.status(400).json({ 
        success: false,
        message: 'Order must be delivered before completion',
        currentStatus: order.status
      });
    }
    
    // Update status
    const updatedOrder = await Order.updateStatus(orderId, 'completed');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Order marked as completed'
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

module.exports = {
  createOrder,
  getOrders,
  completeOrder
};

// backend/controllers/farmerController.js
const Stock = require('../models/Stock');
const Order = require('../models/Order');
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
      data: stock,
      message: 'Stock updated successfully'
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
    const orders = await Order.findByFarmer(farmerId);
    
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
    
    // Validate status
    const validStatuses = ['approved', 'shipped', 'delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
        validStatuses
      });
    }
    
    // Verify order exists and belongs to farmer
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.farmer_id.toString() !== farmerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }
    
    // Update status
    const updatedOrder = await Order.updateStatus(orderId, status);
    
    // Reduce stock if order is approved
    if (status === 'approved') {
      await Stock.reduceStock(farmerId, order.quantity_kg);
    }
    
    res.json({
      success: true,
      data: updatedOrder,
      message: `Order status updated to ${status}`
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

// backend/middlewares/authMiddleware.js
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

    req.user = {
      id: decoded.userId,
      role: decoded.role,
      name: decoded.name,
      email: decoded.email
    };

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

//backend/models/Order.js
const pool = require('../config/db');

const Order = {
  async create({ client_id, farmer_id, quantity_kg, total_price, delivery_method, vehicle_type, status = 'pending' }) {
    // Validate farmer exists
    const farmerCheck = await pool.query('SELECT 1 FROM users WHERE id = $1 AND role = $2', 
      [farmer_id, 'farmer']);
    if (farmerCheck.rows.length === 0) {
      throw new Error('Farmer not found');
    }

    // Validate client exists
    const clientCheck = await pool.query('SELECT 1 FROM users WHERE id = $1 AND role = $2', 
      [client_id, 'client']);
    if (clientCheck.rows.length === 0) {
      throw new Error('Client not found');
    }

    const query = `
      INSERT INTO orders 
      (client_id, farmer_id, quantity_kg, total_price, delivery_method, vehicle_type, status) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING *
    `;
    const values = [client_id, farmer_id, quantity_kg, total_price, delivery_method, vehicle_type, status];
    
    try {
      const { rows } = await pool.query(query, values);
      return rows[0];
    } catch (err) {
      console.error('Error creating order:', err);
      throw err;
    }
  },

  async findByFarmer(farmer_id) {
    const query = `
      SELECT o.*, u.name as client_name, u.email as client_email
      FROM orders o 
      JOIN users u ON o.client_id = u.id 
      WHERE o.farmer_id = $1 
      ORDER BY o.created_at DESC
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows;
    } catch (err) {
      console.error('Error finding orders by farmer:', err);
      throw err;
    }
  },

  async findByClient(client_id) {
    const query = `
      SELECT o.*, u.name as farmer_name, u.email as farmer_email
      FROM orders o 
      JOIN users u ON o.farmer_id = u.id 
      WHERE o.client_id = $1 
      ORDER BY o.created_at DESC
    `;
    try {
      const { rows } = await pool.query(query, [client_id]);
      return rows;
    } catch (err) {
      console.error('Error finding orders by client:', err);
      throw err;
    }
  },

  async findById(id) {
    const query = 'SELECT * FROM orders WHERE id = $1';
    try {
      const { rows } = await pool.query(query, [id]);
      return rows[0];
    } catch (err) {
      console.error('Error finding order by ID:', err);
      throw err;
    }
  },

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
  }
};

module.exports = Order;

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

//backend/models/User.js
const pool = require('../config/db');

const User = {
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    return rows[0];
  },

  async create({ name, email, password, role }) {
    const query = 'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *';
    const { rows } = await pool.query(query, [name, email, password, role]);
    return rows[0];
  },

  async findById(id) {
    const query = 'SELECT id, name, email, role FROM users WHERE id = $1';
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  }
};

module.exports = User;

//routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;

// backend/routes/clientRoutes.js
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

// Orders
router.route('/orders')
  .get(clientController.getOrders)
  .post(clientController.createOrder);

router.put('/orders/:orderId/complete', clientController.completeOrder);

module.exports = router;

// backend/routes/farmerRoutes.js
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
router.put('/orders/:orderId', farmerController.updateOrderStatus);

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
  } else if (quantity_kg > 100000) {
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

const validateOrderInput = (quantity_kg, delivery_method, vehicle_type) => {
  const errors = {};
  
  if (!quantity_kg || isNaN(quantity_kg)) {
    errors.quantity_kg = 'Quantity must be a number';
  } else if (quantity_kg <= 0) {
    errors.quantity_kg = 'Quantity must be positive';
  } else if (quantity_kg > 1000) {
    errors.quantity_kg = 'Maximum order quantity is 1000 kg';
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

//backend/app.js (backend)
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

// Security middlewares
app.use(helmet());
app.use(cors({
  origin: 'http://localhost:3001', // Diubah sesuai kode pertama (frontend URL)
  credentials: true
}));
app.use(express.json());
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


//KODE FRONTEND VANAME TRACEABILITY SYSTEM

#frontend
REACT_APP_API_URL=http://localhost:5000/api

//src/components/Auth/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Box, Button, TextField, Typography, Container, Paper } from '@mui/material';
import { styled } from '@mui/system';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: 400,
  margin: 'auto',
  marginTop: theme.spacing(8),
}));

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, authError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { success, user } = await login(email, password);
      if (success && user?.role) {
        navigate(`/${user.role}`);
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  return (
    <Container maxWidth="sm">
      <StyledPaper elevation={3}>
        <Typography variant="h4" align="center" gutterBottom>
          VTS
        </Typography>
        
        {authError && (
          <Typography color="error" align="center" gutterBottom>
            {authError}
          </Typography>
        )}
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            margin="normal"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="primary"
            sx={{ mt: 3, mb: 2 }}
          >
            Login
          </Button>
          <Typography align="center">
            Don't have an account?{' '}
            <Button color="primary" onClick={() => navigate('/register')}>
              Register
            </Button>
          </Typography>
        </Box>
      </StyledPaper>
    </Container>
  );
};

export default Login;

//src/components/Auth/Register.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Box, Button, TextField, Typography, Container, Paper, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { styled } from '@mui/system';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: 400,
  margin: 'auto',
  marginTop: theme.spacing(8),
}));

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');
  const { register, authError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { success } = await register(name, email, password, role);
      if (success) {
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      console.error('Registration error:', err);
    }
  };

  return (
    <Container maxWidth="sm">
      <StyledPaper elevation={3}>
        <Typography variant="h4" align="center" gutterBottom>
          Register
        </Typography>
        
        {authError && (
          <Typography color="error" align="center" gutterBottom>
            {authError}
          </Typography>
        )}
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            margin="normal"
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Role</InputLabel>
            <Select
              value={role}
              label="Role"
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <MenuItem value="client">Client</MenuItem>
              <MenuItem value="farmer">Farmer</MenuItem>
            </Select>
          </FormControl>
          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="primary"
            sx={{ mt: 3, mb: 2 }}
          >
            Register
          </Button>
          <Typography align="center">
            Already have an account?{' '}
            <Button color="primary" onClick={() => navigate('/login')}>
              Login
            </Button>
          </Typography>
        </Box>
      </StyledPaper>
    </Container>
  );
};

export default Register;

//components/Client/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Card, CardContent } from '@mui/material';
import OrderForm from './OrderForm';
import OrderTracking from './OrderTracking';
import api, { getApiPrefix } from '../../services/api';
import FeedInfo from '../Farmer/FeedInfo';


const Dashboard = () => {
  const [value, setValue] = useState(0);
  const [orders, setOrders] = useState([]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const fetchOrders = async () => {
    try {
      const prefix = getApiPrefix();
      const response = await api.get(`${prefix}/orders`);
      setOrders(response);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Client Dashboard
      </Typography>
      
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6">Order Information</Typography>
          <Typography>
            Standard price: Rp65,000/kg. Choose between pickup or delivery.
          </Typography>
        </CardContent>
      </Card>
      
      <Tabs value={value} onChange={handleChange} sx={{ mb: 3 }}>
        <Tab label="Place Order" />
        <Tab label="Track Orders" />
        <Tab label="Feed Information" />
      </Tabs>
      
      {value === 0 && <OrderForm fetchOrders={fetchOrders} />}
      {value === 1 && <OrderTracking orders={orders} fetchOrders={fetchOrders} />}
      {value === 2 && <FeedInfo />}
      
    </Box>
  );
};

export default Dashboard;

//src/components/Client/OrderForm.jsx
import React, { useState } from 'react';
import { Box, TextField, Button, Typography, FormControl, InputLabel, Select, MenuItem, CircularProgress, Alert } from '@mui/material';
import api, { getApiPrefix } from '../../services/api';

const OrderForm = ({ fetchOrders }) => {
  const [quantity, setQuantity] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [vehicleType, setVehicleType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [price] = useState(65000);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!quantity || isNaN(quantity)) {
      setError('Please enter a valid quantity');
      return;
    }
    
    setLoading(true);
    try {
      const prefix = getApiPrefix();
      const payload = {
        quantity_kg: parseFloat(quantity),
        delivery_method: deliveryMethod,
        farmer_id: 1
      };
      
      if (deliveryMethod === 'delivery') {
        if (!vehicleType) {
          setError('Please select vehicle type for delivery');
          setLoading(false);
          return;
        }
        payload.vehicle_type = vehicleType;
      }
      
      await api.post(`${prefix}/orders`, payload);
      fetchOrders();
      setQuantity('');
      setDeliveryMethod('pickup');
      setVehicleType('');
      setError({ type: 'success', message: 'Order created successfully!' });
    } catch (err) {
      console.error('Failed to create order:', err);
      if (err?.message) setError(err.message);
      else setError('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Place New Order
      </Typography>
      
      {error && (
        <Alert severity={typeof error === 'object' ? error.type : 'error'} sx={{ mb: 2 }}>
          {typeof error === 'object' ? error.message : error}
        </Alert>
      )}
      
      <TextField
        fullWidth
        margin="normal"
        label="Quantity (kg)"
        type="number"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        required
        inputProps={{ min: 1, max: 1000 }}
      />
      
      <Typography variant="body1" sx={{ mt: 1 }}>
        Price: Rp{price.toLocaleString()}/kg
      </Typography>
      
      <FormControl fullWidth margin="normal">
        <InputLabel>Delivery Method</InputLabel>
        <Select
          value={deliveryMethod}
          label="Delivery Method"
          onChange={(e) => setDeliveryMethod(e.target.value)}
          required
        >
          <MenuItem value="pickup">Pickup</MenuItem>
          <MenuItem value="delivery">Delivery</MenuItem>
        </Select>
      </FormControl>
      
      {deliveryMethod === 'delivery' && (
        <FormControl fullWidth margin="normal">
          <InputLabel>Vehicle Type</InputLabel>
          <Select
            value={vehicleType}
            label="Vehicle Type"
            onChange={(e) => setVehicleType(e.target.value)}
            required
          >
            <MenuItem value="pick-up">Pick-up Truck</MenuItem>
            <MenuItem value="truck">Truck</MenuItem>
          </Select>
        </FormControl>
      )}
      
      <Button type="submit" variant="contained" color="primary" disabled={loading} sx={{ mt: 2 }}>
        {loading ? <CircularProgress size={24} /> : 'Place Order'}
      </Button>
    </Box>
  );
};

export default OrderForm;

// src/components/Client/OrderTracking.jsx
import React, { useState } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, CircularProgress, Chip } from "@mui/material";
import api, { getApiPrefix } from "../../services/api";

const statusColors = {
  pending: "warning",
  confirmed: "info",
  delivered: "success",
  completed: "default",
  cancelled: "error",
};

const OrderTracking = ({ orders, fetchOrders }) => {
  const [loadingId, setLoadingId] = useState(null);

  const handleCompleteOrder = async (orderId) => {
    try {
      setLoadingId(orderId);
      const prefix = getApiPrefix();
      await api.put(`${prefix}/orders/${orderId}/complete`);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <TableContainer component={Paper} sx={{ mt: 3 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Farmer</TableCell>
            <TableCell>Quantity (kg)</TableCell>
            <TableCell>Price / kg</TableCell>
            <TableCell>Total Price</TableCell>
            <TableCell>Delivery</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.length ? (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.farmer_name}</TableCell>
                <TableCell>{order.quantity_kg}</TableCell>
                <TableCell>Rp{order.price_per_kg?.toLocaleString()}</TableCell>
                <TableCell>Rp{order.total_price?.toLocaleString()}</TableCell>
                <TableCell>{order.delivery_method}</TableCell>
                <TableCell>
                  <Chip label={order.status} color={statusColors[order.status] || "default"} />
                </TableCell>
                <TableCell>
                  {order.status === "delivered" && (
                    <Button variant="contained" size="small" onClick={() => handleCompleteOrder(order.id)} disabled={loadingId === order.id}>
                      {loadingId === order.id ? <CircularProgress size={24} /> : "Mark as Completed"}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} align="center">No orders found</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default OrderTracking;

//src/components/Farmer/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Card, CardContent } from '@mui/material';
import StockManagement from './StockManagement';
import OrderManagement from './OrderManagement';
import FeedInfo from './FeedInfo';
import api from '../../services/api';

const Dashboard = () => {
  const [value, setValue] = useState(0);
  const [stock, setStock] = useState(null);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const response = await api.get('/farmer/stock');
        setStock(response.data);
      } catch (err) {
        console.error('Failed to fetch stock:', err);
      }
    };
    fetchStock();
  }, []);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Farmer Dashboard
      </Typography>
      
      {stock && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6">Current Stock</Typography>
            <Typography>
              {stock.quantity_kg} kg available at Rp{stock.price_per_kg.toLocaleString()}/kg
            </Typography>
          </CardContent>
        </Card>
      )}
      
      <Tabs value={value} onChange={handleChange} sx={{ mb: 3 }}>
        <Tab label="Stock Management" />
        <Tab label="Order Management" />
        <Tab label="Feed Information" />
      </Tabs>
      
      {value === 0 && <StockManagement stock={stock} setStock={setStock} />}
      {value === 1 && <OrderManagement />}
      {value === 2 && <FeedInfo />}
    </Box>
  );
};

export default Dashboard;

//src/components/Farmer/FeedInfo.jsx
import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const FeedInfo = () => {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Feed Information
      </Typography>
      <Paper sx={{ p: 3, mb: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Feed Type:</strong> Crumble (5-30 days), Pelet (30 days to harvest)
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Feeding Schedule:</strong> 3 times a day at 7 AM, 11 AM, and 4 PM
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Quantity per Feeding:</strong> 3 kg per feeding
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Seed Origin:</strong> Kalianda
        </Typography>
      </Paper>
    </Box>
  );
};

export default FeedInfo;

//src/components/Farmer/OrderManagement.jsx
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Select, 
  MenuItem,
  CircularProgress,
  Chip
} from '@mui/material';
import api from '../../services/api';

const statusColors = {
  pending: 'default',
  approved: 'primary',
  shipped: 'info',
  delivered: 'warning',
  completed: 'success'
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/farmer/orders');
        setOrders(response.data);
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(prev => ({ ...prev, [orderId]: true }));
    try {
      const response = await api.put(`/farmer/orders/${orderId}`, { status });
      setOrders(orders.map(order => 
        order.id === orderId ? response.data : order
      ));
    } catch (err) {
      console.error('Failed to update order status:', err);
    } finally {
      setUpdating(prev => ({ ...prev, [orderId]: false }));
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Order Management
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Client</TableCell>
              <TableCell>Quantity (kg)</TableCell>
              <TableCell>Price/kg</TableCell>
              <TableCell>Total Price</TableCell>
              <TableCell>Delivery Method</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.client_name}</TableCell>
                <TableCell>{order.quantity_kg}</TableCell>
                <TableCell>Rp{order.price_per_kg?.toLocaleString()}</TableCell>
                <TableCell>Rp{order.total_price?.toLocaleString()}</TableCell>
                <TableCell>{order.delivery_method}</TableCell>
                <TableCell>
                  <Chip 
                    label={order.status} 
                    color={statusColors[order.status] || 'default'} 
                  />
                </TableCell>
                <TableCell>
                  <Select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    size="small"
                    disabled={updating[order.id]}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="shipped">Shipped</MenuItem>
                    <MenuItem value="delivered">Delivered</MenuItem>
                  </Select>
                  {updating[order.id] && <CircularProgress size={24} sx={{ ml: 2 }} />}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default OrderManagement;

//src/components/Farmer/StockManagement.jsx
import React, { useState } from 'react';
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  CircularProgress,
  Alert
} from '@mui/material';
import api from '../../services/api';

const StockManagement = ({ stock, setStock }) => {
  const [quantity, setQuantity] = useState(stock?.quantity_kg || '');
  const [price, setPrice] = useState(stock?.price_per_kg || 65000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!quantity || isNaN(quantity)) {
      setError('Please enter a valid quantity');
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.put('/farmer/stock', { 
        quantity_kg: parseFloat(quantity),
        price_per_kg: parseFloat(price)
      });
      setStock(response.data);
    } catch (err) {
      console.error('Failed to update stock:', err);
      setError(err.response?.data?.message || 'Failed to update stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Update Stock
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <TextField
        fullWidth
        margin="normal"
        label="Quantity (kg)"
        type="number"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        required
        inputProps={{ min: 0 }}
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Price per kg (Rp)"
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        required
        inputProps={{ min: 1 }}
      />
      
      <Button
        type="submit"
        variant="contained"
        color="primary"
        disabled={loading}
        sx={{ mt: 2 }}
      >
        {loading ? <CircularProgress size={24} /> : 'Update Stock'}
      </Button>
    </Box>
  );
};

export default StockManagement;

//src/components/Shared/Alert.jsx
import React from 'react';
import { Alert as MuiAlert, Snackbar } from '@mui/material';

const Alert = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

export default function CustomAlert({ open, onClose, severity, message }) {
  return (
    <Snackbar open={open} autoHideDuration={6000} onClose={onClose}>
      <Alert onClose={onClose} severity={severity} sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
}

//src/components/Shared/Header.jsx
import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Button } from '@mui/material';
import { PowerSettingsNew } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import LogoutDialog from './LogoutDialog';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [openDialog, setOpenDialog] = useState(false);

  const handleLogoutClick = () => {
    setOpenDialog(true);
  };

  const handleConfirmLogout = () => {
    logout();
    navigate('/login');
    setOpenDialog(false);
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Button color="inherit" onClick={() => navigate('/')}>
              VTS
            </Button>
          </Typography>
          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ mr: 2 }}>
                {user.name} ({user.role})
              </Typography>
              <IconButton color="inherit" onClick={handleLogoutClick}>
                <PowerSettingsNew />
              </IconButton>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button color="inherit" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button color="inherit" onClick={() => navigate('/register')}>
                Register
              </Button>
              <Button color="inherit" onClick={() => navigate('/about')}>
                Mobile Apps
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
      
      <LogoutDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default Header;

//src/components/Shared/LogoutDialog.jsx
import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';

const LogoutDialog = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Confirm Logout</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to logout?
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={onConfirm} color="primary" autoFocus>
          Yes, Logout
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LogoutDialog;

//src/components/Shared/Notification.jsx
import React from 'react';
import { Snackbar, Alert } from '@mui/material';

const Notification = ({ open, message, severity, onClose }) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert onClose={onClose} severity={severity} sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default Notification;

//src/components/Shared/ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ role, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;

//src/components/Homepage.jsx
import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { styled } from '@mui/system';

const HomeContainer = styled(Container)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '80vh',
  textAlign: 'center'
});

const ButtonGroup = styled(Box)({
  display: 'flex',
  gap: '20px',
  marginTop: '40px',
  flexWrap: 'wrap',
  justifyContent: 'center'
});

const HomeButton = styled(Button)({
  minWidth: '200px',
  padding: '15px 30px',
  fontSize: '1.1rem'
});

const Homepage = () => {
  const navigate = useNavigate();

  return (
    <HomeContainer maxWidth="lg">
      <Typography variant="h2" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        VTS
      </Typography>
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Vaname Traceability System
      </Typography>
      <Typography variant="body1" sx={{ maxWidth: '800px', mb: 4 }}>
        Integrated management system for your shrimp farming operations, combining automation 
        and traceability for optimal productivity and quality control.
      </Typography>

      <ButtonGroup>
        <HomeButton 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/login')}
        >
          Login
        </HomeButton>
        <HomeButton 
          variant="contained" 
          color="secondary"
          onClick={() => navigate('/register')}
        >
          Register
        </HomeButton>
        <HomeButton 
          variant="outlined" 
          color="primary"
          onClick={() => navigate('/about')}
        >
          Mobile Apps
        </HomeButton>
      </ButtonGroup>
    </HomeContainer>
  );
};

export default Homepage;

//src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { login as authLogin, register as authRegister } from '../services/auth';
import Notification from '../components/Shared/Notification'; // Import Notification component

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const login = async (email, password) => {
    try {
      setAuthError(null);
      const response = await authLogin(email, password);
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      showNotification('Login successful!');
      
      return { success: true, user: response.user };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed';
      setAuthError(errorMsg);
      showNotification(errorMsg, 'error');
      throw errorMsg;
    }
  };

  const register = async (name, email, password, role) => {
    try {
      setAuthError(null);
      const response = await authRegister(name, email, password, role);
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      showNotification('Registration successful! Please login');
      
      return { success: true, user: response.user };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Registration failed';
      setAuthError(errorMsg);
      showNotification(errorMsg, 'error');
      throw errorMsg;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setAuthError(null);
    showNotification('Logged out successfully', 'info');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      authError,
      showNotification,
      login, 
      register, 
      logout 
    }}>
      {children}
      <Notification 
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({...notification, open: false})}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message || 'Server error');
  }
);

// Prefix API sesuai role
export const getApiPrefix = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return '/client';
  return user.role === 'farmer' ? '/farmer' : '/client';
};

export default api;

//src/services/auth.js
import api from './api';

// Register function
export const register = async (name, email, password, role) => {
  return api.post('/auth/register', { name, email, password, role });
};

// Example component usage for register:
/*
const handleRegister = async () => {
  try {
    await register({ name, email, password, role });
    navigate(`/${role}`);
  } catch (err) {
    setError(err.message);
  }
};
*/

// Login function
export const login = async (email, password) => {
  return api.post('/auth/login', { email, password });
};

// Example component usage for login:
/*
const handleLogin = async () => {
  try {
    const { user } = await login({ email, password });
    navigate(`/${user.role}`);
  } catch (err) {
    setError('Login failed');
  }
};
*/

// Get current user from localStorage
export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Logout function
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

//src/services/klien.js
import API from './api';

export const getAllPetambak = () => API.get('/klien/petambak');
export const getPetambakStock = (petambakId) => API.get(`/klien/petambak/${petambakId}/stock`);
export const createOrder = (orderData) => API.post('/klien/orders', orderData);
export const getAllOrders = () => API.get('/klien/orders');
export const getOrderTracking = (orderId) => API.get(`/klien/orders/${orderId}/tracking`);
export const completeOrder = (orderId) => API.put(`/klien/orders/${orderId}/complete`);
export const getOrderById = (orderId) => API.get(`/orders/${orderId}`);

//src/services/petambak.js
import API from './api';

export const register = (userData) => API.post('/auth/register', userData);
export const login = (credentials) => API.post('/auth/login', credentials);
export const getProfile = () => API.get('/auth/profile');
export const logout = () => {
  localStorage.removeItem('token');
};

//src/styles/globalStyles.js
import { GlobalStyles as MuiGlobalStyles } from '@mui/material';

const GlobalStyles = () => (
  <MuiGlobalStyles
    styles={{
      '*': {
        margin: 0,
        padding: 0,
        boxSizing: 'border-box',
      },
      html: {
        '-webkit-font-smoothing': 'antialiased',
        '-moz-osx-font-smoothing': 'grayscale',
        height: '100%',
        width: '100%',
      },
      body: {
        height: '100%',
        width: '100%',
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        lineHeight: 1.5,
        backgroundColor: '#f5f7fa',
      },
      '#root': {
        height: '100%',
        width: '100%',
      },
      a: {
        textDecoration: 'none',
      },
      'input::-webkit-outer-spin-button, input::-webkit-inner-spin-button': {
        '-webkit-appearance': 'none',
        margin: 0,
      },
      'input[type=number]': {
        '-moz-appearance': 'textfield',
      },
    }}
  />
);

export default GlobalStyles;

//src/styles/themeStyles.js
export const themeStyles = {
  palette: {
    primary: {
      main: '#FFFFFFFF',
      light: '#5dade2',
      dark: '#2980b9',
      contrastText: '#fff',
    },
    secondary: {
      main: '#2ecc71',
      light: '#58d68d',
      dark: '#27ae60',
      contrastText: '#fff',
    },
    error: {
      main: '#e74c3c',
      light: '#ec7063',
      dark: '#c0392b',
      contrastText: '#fff',
    },
    warning: {
      main: '#f39c12',
      light: '#f5b041',
      dark: '#d35400',
      contrastText: '#fff',
    },
    info: {
      main: '#3498db',
      light: '#5dade2',
      dark: '#2980b9',
      contrastText: '#fff',
    },
    success: {
      main: '#2ecc71',
      light: '#58d68d',
      dark: '#27ae60',
      contrastText: '#fff',
    },
    background: {
      default: '#f5f7fa',
      paper: '#fff',
    },
    text: {
      primary: '#2c3e50',
      secondary: '#7f8c8d',
      disabled: '#bdc3c7',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 700,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 700,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 700,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        },
      },
    },
  },
};

//src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import theme from './theme';
import Header from './components/Shared/Header';
import Homepage from './components/Homepage'; // Add this import
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import FarmerDashboard from './components/Farmer/Dashboard';
import ClientDashboard from './components/Client/Dashboard';
import ProtectedRoute from './components/Shared/ProtectedRoute';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Header />
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/farmer/*" 
              element={
                <ProtectedRoute role="farmer">
                  <FarmerDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/client/*" 
              element={
                <ProtectedRoute role="client">
                  <ClientDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/about" 
              element={
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '100vh',
                  fontSize: '5rem',
                  fontWeight: 'bold',
                  background: 'linear-gradient(to right, #ffffff, #2196f3)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  COMING SOON
                </div>
              } 
            />
            <Route path="*" element={<div>404 Not Found</div>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

//src/index.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import reportWebVitals from './reportWebVitals';

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();

//src/theme.js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#000000FF', // Green
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#9C0981FF', // Blue
    },
    background: {
      default: '#DBF1F8FF',
      paper: '#ffffff',
    },
    text: {
      primary: '#333333',
      secondary: '#555555',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
      color: '#000000FF',
    },
    h5: {
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          padding: '8px 16px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          transition: 'transform 0.3s, box-shadow 0.3s',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
  },
});

export default theme;



"