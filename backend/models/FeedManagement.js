const pool = require('../config/db');

const FeedManagement = {
  async create({ farmer_id, location_id, seed_id, feed_type, feed_date, planned_quantity, actual_quantity, notes }) {
    const query = `
      INSERT INTO feed_management (farmer_id, location_id, seed_id, feed_type, feed_date, planned_quantity, actual_quantity, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id, location_id, seed_id, feed_type, feed_date, planned_quantity, actual_quantity, notes]);
      return rows[0];
    } catch (err) {
      console.error('Error creating feed record:', err);
      throw err;
    }
  },

  async findByFarmer(farmer_id) {
    const query = `
      SELECT fm.*, fl.location_name, ss.grade as seed_grade, ss.shrimp_type
      FROM feed_management fm
      LEFT JOIN farm_locations fl ON fm.location_id = fl.id
      LEFT JOIN shrimp_seeds ss ON fm.seed_id = ss.id
      WHERE fm.farmer_id = $1
      ORDER BY fm.feed_date DESC
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows;
    } catch (err) {
      console.error('Error finding feed records by farmer:', err);
      throw err;
    }
  },

  async getFeedSummary(farmer_id, start_date, end_date) {
    const query = `
      SELECT 
        feed_type,
        SUM(planned_quantity) as total_planned,
        SUM(actual_quantity) as total_actual,
        AVG(planned_quantity) as avg_planned,
        AVG(actual_quantity) as avg_actual
      FROM feed_management
      WHERE farmer_id = $1 AND feed_date BETWEEN $2 AND $3
      GROUP BY feed_type
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id, start_date, end_date]);
      return rows;
    } catch (err) {
      console.error('Error getting feed summary:', err);
      throw err;
    }
  }
};

module.exports = FeedManagement;