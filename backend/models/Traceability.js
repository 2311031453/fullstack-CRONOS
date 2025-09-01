const pool = require('../config/db');

const Traceability = {
  async create(order_id, location_id, seed_id, feed_records, harvest_data) {
    const query = `
      INSERT INTO traceability (order_id, location_id, seed_id, feed_records, harvest_data)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [order_id, location_id, seed_id, feed_records, harvest_data]);
      return rows[0];
    } catch (err) {
      console.error('Error creating traceability record:', err);
      throw err;
    }
  },

  async findByOrder(order_id) {
    const query = `
      SELECT t.*, fl.location_name, fl.capacity, fl.area, fl.ownership_status,
             ss.grade as seed_grade, ss.age_days as seed_age, ss.shrimp_type,
             o.quantity_kg, o.total_price, uc.name as client_name
      FROM traceability t
      LEFT JOIN farm_locations fl ON t.location_id = fl.id
      LEFT JOIN shrimp_seeds ss ON t.seed_id = ss.id
      LEFT JOIN orders o ON t.order_id = o.id
      LEFT JOIN userclient uc ON o.client_id = uc.id
      WHERE t.order_id = $1
    `;
    try {
      const { rows } = await pool.query(query, [order_id]);
      return rows[0];
    } catch (err) {
      console.error('Error finding traceability by order:', err);
      throw err;
    }
  },

  async getFullTraceability(order_id) {
    const traceability = await this.findByOrder(order_id);
    
    if (!traceability) return null;
    
    // Get additional feed records if needed
    if (traceability.seed_id) {
      const feedQuery = `
        SELECT * FROM feed_management 
        WHERE seed_id = $1 
        ORDER BY feed_date DESC
      `;
      const { rows: feedRecords } = await pool.query(feedQuery, [traceability.seed_id]);
      traceability.detailed_feed_records = feedRecords;
    }
    
    return traceability;
  }
};

module.exports = Traceability;