const db = require('../db');

module.exports = {
  create: async (userId, data) => {
    const fields = ['user_id'];
    const values = [userId];
    const placeholders = ['$1'];
    const allowed = ['company', 'position', 'status', 'location', 'applied_date', 'link', 'notes', 'job_listing_id'];

    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined && data[key] !== '') {
        fields.push(key);
        values.push(key === 'status' ? data[key] : data[key]);
        placeholders.push(`$${values.length}`);
      }
    }

    if (!fields.includes('status')) {
      fields.push('status');
      values.push('applied');
      placeholders.push(`$${values.length}`);
    }

    const query = `INSERT INTO applications (${fields.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`;
    const res = await db.query(query, values);
    return res.rows[0];
  },

  getByUser: async (userId, { limit = 50, offset = 0 } = {}) => {
    const res = await db.query(
      'SELECT * FROM applications WHERE user_id = $1 ORDER BY applied_date DESC, created_at DESC LIMIT $2 OFFSET $3',
      [userId, limit, offset]
    );
    return res.rows;
  },
  getSummaryByUser: async (userId) => {
    const res = await db.query(
      `SELECT status, COUNT(*) AS count
       FROM applications
       WHERE user_id = $1
       GROUP BY status`,
      [userId]
    );

    const status = res.rows.reduce((acc, row) => {
      acc[row.status] = Number(row.count);
      return acc;
    }, {});

    const total = Object.values(status).reduce((sum, value) => sum + value, 0);
    return { total, status };
  },
  getById: async (id) => {
    const res = await db.query('SELECT * FROM applications WHERE id = $1', [id]);
    return res.rows[0];
  },

  getByListingForEmployer: async (listingId, employerId) => {
    const res = await db.query(
      `SELECT a.*, u.email AS candidate_email
       FROM applications a
       JOIN job_listings jl ON jl.id = a.job_listing_id
       JOIN users u ON u.id = a.user_id
       WHERE a.job_listing_id = $1 AND jl.employer_id = $2
       ORDER BY a.updated_at DESC, a.created_at DESC`,
      [listingId, employerId]
    );
    return res.rows;
  },

  updateStatusForEmployer: async (applicationId, listingId, employerId, status) => {
    const res = await db.query(
      `UPDATE applications a
       SET status = $4, updated_at = now()
       FROM job_listings jl
       WHERE a.id = $1
         AND a.job_listing_id = $2
         AND jl.id = a.job_listing_id
         AND jl.employer_id = $3
       RETURNING a.*`,
      [applicationId, listingId, employerId, status]
    );
    return res.rows[0];
  },

  update: async (id, userId, data) => {
    const fields = [];
    const values = [id, userId];
    let idx = 3;

    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }

    if (fields.length === 0) return module.exports.getById(id);

    const query = `UPDATE applications SET ${fields.join(', ')}, updated_at = now() WHERE id = $1 AND user_id = $2 RETURNING *`;
    const res = await db.query(query, values);
    return res.rows[0];
  },

  remove: async (id, userId) => {
    const res = await db.query('DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    return res.rows[0];
  }
};
