//backend/models/UserFarmer.js
const pool = require('../config/db');

const UserFarmer = {
  async findByEmail(email) {
    const query = 'SELECT * FROM userfarmer WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    return rows[0];
  },

  async create({ name, email, password }) {
    const query = 'INSERT INTO userfarmer (name, email, password) VALUES ($1, $2, $3) RETURNING *';
    const { rows } = await pool.query(query, [name, email, password]);
    return rows[0];
  },

  async findById(id) {
    const query = 'SELECT id, name, email FROM userfarmer WHERE id = $1';
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  },

  async getAllFarmers() {
    const query = 'SELECT id, name, email FROM userfarmer ORDER BY name';
    const { rows } = await pool.query(query);
    return rows;
  }
};

module.exports = UserFarmer;