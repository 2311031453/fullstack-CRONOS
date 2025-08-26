//backend/models/UserClient.js
const pool = require('../config/db');

const UserClient = {
  async findByEmail(email) {
    const query = 'SELECT * FROM userclient WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    return rows[0];
  },

  async create({ name, email, password }) {
    const query = 'INSERT INTO userclient (name, email, password) VALUES ($1, $2, $3) RETURNING *';
    const { rows } = await pool.query(query, [name, email, password]);
    return rows[0];
  },

  async findById(id) {
    const query = 'SELECT id, name, email FROM userclient WHERE id = $1';
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  }
};

module.exports = UserClient;