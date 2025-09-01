const pool = require('../config/db');

const ShrimpSeed = {
  async create({ farmer_id, location_id, grade, age_days, shrimp_type, quantity, seeding_date, estimated_harvest_date }) {
    const query = `
      INSERT INTO shrimp_seeds (farmer_id, location_id, grade, age_days, shrimp_type, quantity, seeding_date, estimated_harvest_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id, location_id, grade, age_days, shrimp_type, quantity, seeding_date, estimated_harvest_date]);
      return rows[0];
    } catch (err) {
      console.error('Error creating shrimp seed:', err);
      throw err;
    }
  },

  async findByFarmer(farmer_id) {
    const query = `
      SELECT ss.*, fl.location_name,
             CASE 
               WHEN ss.estimated_harvest_date <= CURRENT_DATE THEN 'ready'
               WHEN ss.estimated_harvest_date IS NULL THEN 'unknown'
               ELSE 'growing'
             END as harvest_status
      FROM shrimp_seeds ss
      LEFT JOIN farm_locations fl ON ss.location_id = fl.id
      WHERE ss.farmer_id = $1
      ORDER BY ss.created_at DESC
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows;
    } catch (err) {
      console.error('Error finding shrimp seeds by farmer:', err);
      throw err;
    }
  },

  async update(id, farmer_id, updates) {
    const fields = Object.keys(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 3}`).join(', ');
    const values = [id, farmer_id, ...fields.map(field => updates[field])];
    
    const query = `
      UPDATE shrimp_seeds 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1 AND farmer_id = $2
      RETURNING *
    `;
    
    try {
      const { rows } = await pool.query(query, values);
      return rows[0];
    } catch (err) {
      console.error('Error updating shrimp seed:', err);
      throw err;
    }
  }
};

module.exports = ShrimpSeed;