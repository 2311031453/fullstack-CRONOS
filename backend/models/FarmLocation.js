const pool = require('../config/db');

const FarmLocation = {
  async create({ farmer_id, location_name, capacity, area, ownership_status }) {
    const query = `
      INSERT INTO farm_locations (farmer_id, location_name, capacity, area, ownership_status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id, location_name, capacity, area, ownership_status]);
      return rows[0];
    } catch (err) {
      console.error('Error creating farm location:', err);
      throw err;
    }
  },

  async findByFarmer(farmer_id) {
    const query = 'SELECT * FROM farm_locations WHERE farmer_id = $1 ORDER BY location_name';
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows;
    } catch (err) {
      console.error('Error finding farm locations by farmer:', err);
      throw err;
    }
  },

  async update(id, farmer_id, updates) {
    const fields = Object.keys(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 3}`).join(', ');
    const values = [id, farmer_id, ...fields.map(field => updates[field])];
    
    const query = `
      UPDATE farm_locations 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1 AND farmer_id = $2
      RETURNING *
    `;
    
    try {
      const { rows } = await pool.query(query, values);
      return rows[0];
    } catch (err) {
      console.error('Error updating farm location:', err);
      throw err;
    }
  },

  async delete(id, farmer_id) {
    const query = 'DELETE FROM farm_locations WHERE id = $1 AND farmer_id = $2 RETURNING *';
    try {
      const { rows } = await pool.query(query, [id, farmer_id]);
      return rows[0];
    } catch (err) {
      console.error('Error deleting farm location:', err);
      throw err;
    }
  }
};

module.exports = FarmLocation;