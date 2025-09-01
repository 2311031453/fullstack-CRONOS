const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Fungsi validasi register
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

// Fungsi validasi login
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

// Fungsi validasi stock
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

// Fungsi validasi order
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

// Fungsi validasi farm location
const validateFarmLocationInput = (location_name, capacity, area, ownership_status) => {
  const errors = {};
  
  if (!location_name || location_name.trim() === '') {
    errors.location_name = 'Location name is required';
  } else if (location_name.length < 2) {
    errors.location_name = 'Location name must be at least 2 characters';
  } else if (location_name.length > 100) {
    errors.location_name = 'Location name cannot exceed 100 characters';
  }
  
  if (!capacity || isNaN(capacity)) {
    errors.capacity = 'Capacity must be a number';
  } else if (capacity <= 0) {
    errors.capacity = 'Capacity must be positive';
  }
  
  if (!area || isNaN(area)) {
    errors.area = 'Area must be a number';
  } else if (area <= 0) {
    errors.area = 'Area must be positive';
  }
  
  if (!ownership_status || !['owned', 'rented'].includes(ownership_status)) {
    errors.ownership_status = 'Ownership status must be either owned or rented';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

// Fungsi validasi shrimp seed (diperbarui dengan validasi tanggal)
const validateShrimpSeedInput = (grade, age_days, shrimp_type, quantity, seeding_date, estimated_harvest_date) => {
  const errors = {};
  
  if (!grade || !['A', 'B', 'C'].includes(grade)) {
    errors.grade = 'Grade must be A, B, or C';
  }
  
  if (!age_days || isNaN(age_days)) {
    errors.age_days = 'Age must be a number';
  } else if (age_days < 0) {
    errors.age_days = 'Age cannot be negative';
  } else if (age_days > 365) {
    errors.age_days = 'Age seems unrealistic (max 365 days)';
  }
  
  if (!shrimp_type || !['vaname', 'windu'].includes(shrimp_type)) {
    errors.shrimp_type = 'Shrimp type must be vaname or windu';
  }
  
  if (!quantity || isNaN(quantity)) {
    errors.quantity = 'Quantity must be a number';
  } else if (quantity <= 0) {
    errors.quantity = 'Quantity must be positive';
  } else if (quantity > 1000000) {
    errors.quantity = 'Quantity seems unrealistic (max 1,000,000)';
  }
  
  // Validasi tanggal tebar
  if (seeding_date) {
    const seedingDate = new Date(seeding_date);
    if (isNaN(seedingDate.getTime())) {
      errors.seeding_date = 'Format tanggal tebar tidak valid';
    } else if (seedingDate > new Date()) {
      errors.seeding_date = 'Tanggal tebar tidak boleh di masa depan';
    }
  }
  
  // Validasi tanggal estimasi panen
  if (estimated_harvest_date) {
    const harvestDate = new Date(estimated_harvest_date);
    if (isNaN(harvestDate.getTime())) {
      errors.estimated_harvest_date = 'Format tanggal estimasi panen tidak valid';
    }
    
    // Jika ada tanggal tebar, pastikan tanggal panen setelah tanggal tebar
    if (seeding_date && !errors.seeding_date) {
      const seedingDate = new Date(seeding_date);
      if (harvestDate <= seedingDate) {
        errors.estimated_harvest_date = 'Tanggal estimasi panen harus setelah tanggal tebar';
      }
    }
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

// Fungsi validasi feed
const validateFeedInput = (feed_type, feed_date, planned_quantity, actual_quantity) => {
  const errors = {};
  
  if (!feed_type || feed_type.trim() === '') {
    errors.feed_type = 'Feed type is required';
  }
  
  if (!feed_date) {
    errors.feed_date = 'Feed date is required';
  } else {
    const date = new Date(feed_date);
    if (isNaN(date.getTime())) {
      errors.feed_date = 'Invalid date format';
    } else if (date > new Date()) {
      errors.feed_date = 'Feed date cannot be in the future';
    }
  }
  
  if (!planned_quantity || isNaN(planned_quantity)) {
    errors.planned_quantity = 'Planned quantity must be a number';
  } else if (planned_quantity <= 0) {
    errors.planned_quantity = 'Planned quantity must be positive';
  }
  
  if (actual_quantity && isNaN(actual_quantity)) {
    errors.actual_quantity = 'Actual quantity must be a number';
  } else if (actual_quantity && actual_quantity < 0) {
    errors.actual_quantity = 'Actual quantity cannot be negative';
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

// Export semua fungsi
module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateStockInput,
  validateOrderInput,
  validateFarmLocationInput,
  validateShrimpSeedInput,
  validateFeedInput
};