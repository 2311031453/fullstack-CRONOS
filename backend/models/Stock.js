const pool = require('../config/db');

const Stock = {
  async findByFarmer(farmer_id) {
    const query = `
      SELECT s.*, g.name as grade_name, g.price_per_kg as grade_price
      FROM stock s
      LEFT JOIN shrimp_grades g ON s.grade_id = g.id
      WHERE s.farmer_id = $1
    `;
    try {
      const { rows } = await pool.query(query, [farmer_id]);
      return rows[0];
    } catch (err) {
      console.error('Error finding stock by farmer:', err);
      throw err;
    }
  },

  async createOrUpdate({ farmer_id, quantity_kg, grade_id, price_per_kg = null, seed_date, harvest_date }) {
    // Jika price_per_kg tidak diberikan, gunakan harga dari grade
    let finalPrice = price_per_kg;
    if (!finalPrice && grade_id) {
      const gradeQuery = 'SELECT price_per_kg FROM shrimp_grades WHERE id = $1';
      const { rows } = await pool.query(gradeQuery, [grade_id]);
      if (rows.length > 0) {
        finalPrice = rows[0].price_per_kg;
      }
    }
    
    // Check if stock exists
    const existing = await this.findByFarmer(farmer_id);
    
    if (existing) {
      const query = `
        UPDATE stock 
        SET quantity_kg = $1, grade_id = $2, price_per_kg = $3, 
            seed_date = $4, harvest_date = $5, updated_at = NOW() 
        WHERE farmer_id = $6 
        RETURNING *
      `;
      try {
        const { rows } = await pool.query(query, [
          quantity_kg, grade_id, finalPrice, seed_date, harvest_date, farmer_id
        ]);
        return rows[0];
      } catch (err) {
        console.error('Error updating stock:', err);
        throw err;
      }
    } else {
      const query = `
        INSERT INTO stock (farmer_id, quantity_kg, grade_id, price_per_kg, seed_date, harvest_date) 
        VALUES ($1, $2, $3, $4, $5, $6) 
        RETURNING *
      `;
      try {
        const { rows } = await pool.query(query, [
          farmer_id, quantity_kg, grade_id, finalPrice, seed_date, harvest_date
        ]);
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