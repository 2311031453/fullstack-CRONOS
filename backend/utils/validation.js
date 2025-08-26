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