const db = require('../db');

module.exports = {
  create: async (employerId, data) => {
    const { title, description, location, status, posted_date, application_deadline, link } = data;
    const res = await db.query(
      `INSERT INTO job_listings
       (employer_id, title, description, location, status, posted_date, application_deadline, link)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [employerId, title, description, location, status || 'open', posted_date, application_deadline, link]
    );
    return res.rows[0];
  },

  getByEmployer: async (employerId, { limit = 50, offset = 0 } = {}) => {
    const res = await db.query(
      'SELECT * FROM job_listings WHERE employer_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [employerId, limit, offset]
    );
    return res.rows;
  },

  getSummaryByEmployer: async (employerId) => {
    const res = await db.query(
      `SELECT status, COUNT(*) AS count
       FROM job_listings
       WHERE employer_id = $1
       GROUP BY status`,
      [employerId]
    );

    const status = res.rows.reduce((acc, row) => {
      acc[row.status] = Number(row.count);
      return acc;
    }, {});

    const total = Object.values(status).reduce((sum, value) => sum + value, 0);
    return { total, status };
  },

  getOpenListings: async ({ limit = 50, offset = 0 } = {}) => {
    const res = await db.query(
      `SELECT jl.*, u.company_name AS employer_name
       FROM job_listings jl
       LEFT JOIN users u ON u.id = jl.employer_id
       WHERE jl.status = 'open'
       ORDER BY jl.posted_date DESC NULLS LAST, jl.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return res.rows;
  },

  getByIdWithEmployer: async (id) => {
    const res = await db.query(
      `SELECT jl.*, u.company_name AS employer_name
       FROM job_listings jl
       LEFT JOIN users u ON u.id = jl.employer_id
       WHERE jl.id = $1`,
      [id]
    );
    return res.rows[0];
  },

  getById: async (id) => {
    const res = await db.query('SELECT * FROM job_listings WHERE id = $1', [id]);
    return res.rows[0];
  },

  update: async (id, employerId, data) => {
    const fields = [];
    const values = [id, employerId];
    let idx = 3;

    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }

    if (fields.length === 0) return module.exports.getById(id);

    const query = `UPDATE job_listings SET ${fields.join(', ')}, updated_at = now() WHERE id = $1 AND employer_id = $2 RETURNING *`;
    const res = await db.query(query, values);
    return res.rows[0];
  },

  remove: async (id, employerId) => {
    const res = await db.query('DELETE FROM job_listings WHERE id = $1 AND employer_id = $2 RETURNING id', [id, employerId]);
    return res.rows[0];
  }
};
