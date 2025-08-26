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