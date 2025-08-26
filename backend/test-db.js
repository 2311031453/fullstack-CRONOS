// test-db.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT
});

pool.query('SELECT NOW()')
  .then(res => console.log('Success:', res.rows[0]))
  .catch(err => console.error('Error details:', {
    message: err.message,
    stack: err.stack
  }))
  .finally(() => pool.end());