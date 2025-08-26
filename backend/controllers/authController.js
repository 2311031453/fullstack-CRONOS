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