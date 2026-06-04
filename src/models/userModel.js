const db = require('../db');

module.exports = {
  createUser: async (email, password, role = 'candidate', companyName = null) => {
    const res = await db.query(
      'INSERT INTO users (email, password, role, company_name) VALUES ($1, $2, $3, $4) RETURNING id, email, role, company_name, created_at',
      [email, password, role, companyName]
    );
    return res.rows[0];
  },

  findByEmail: async (email) => {
    const res = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    return res.rows[0];
  },

  findById: async (id) => {
    const res = await db.query('SELECT id, email, role, company_name, created_at FROM users WHERE id = $1', [id]);
    return res.rows[0];
  }
};
