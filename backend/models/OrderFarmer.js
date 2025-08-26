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
