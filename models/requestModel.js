const db = require('../config/db');

const RequestModel = {
  // Create a new maintenance request
  async create({ equipment_id, description, priority, location, submitted_by }) {
    const [result] = await db.query(
      `INSERT INTO maintenance_requests 
       (equipment_id, description, priority, location, submitted_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [equipment_id, description, priority, location, submitted_by]
    );
    return result.insertId;
  },

  // Get all requests (admin)
  async getAll({ status, priority, search } = {}) {
    let query = `
      SELECT r.*, 
        u1.username AS submitted_by_name,
        u2.username AS assigned_to_name
      FROM maintenance_requests r
      LEFT JOIN users u1 ON r.submitted_by = u1.id
      LEFT JOIN users u2 ON r.assigned_to = u2.id
      WHERE 1=1
    `;
    const params = [];

    if (status) { query += ' AND r.status = ?'; params.push(status); }
    if (priority) { query += ' AND r.priority = ?'; params.push(priority); }
    if (search) {
      query += ' AND (r.equipment_id LIKE ? OR r.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY r.created_at DESC';
    const [rows] = await db.query(query, params);
    return rows;
  },

  // Get requests submitted by a specific user (worker)
  async getByUser(userId) {
    const [rows] = await db.query(
      `SELECT r.*, u.username AS assigned_to_name
       FROM maintenance_requests r
       LEFT JOIN users u ON r.assigned_to = u.id
       WHERE r.submitted_by = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );
    return rows;
  },

  // Get requests assigned to a technician
  async getByTechnician(techId) {
    const [rows] = await db.query(
      `SELECT r.*, u.username AS submitted_by_name
       FROM maintenance_requests r
       LEFT JOIN users u ON r.submitted_by = u.id
       WHERE r.assigned_to = ?
       ORDER BY r.created_at DESC`,
      [techId]
    );
    return rows;
  },

  // Assign a technician to a request (admin)
  async assignTechnician(requestId, technicianId) {
    const [result] = await db.query(
      `UPDATE maintenance_requests 
       SET assigned_to = ?, status = 'In Progress' 
       WHERE id = ?`,
      [technicianId, requestId]
    );
    return result.affectedRows;
  },

  // Update status and notes (technician)
  async updateStatus(requestId, status, notes, techId) {
    const [result] = await db.query(
      `UPDATE maintenance_requests 
       SET status = ?, notes = ? 
       WHERE id = ? AND assigned_to = ?`,
      [status, notes, requestId, techId]
    );
    return result.affectedRows;
  },

  // Get analytics counts (admin)
  async getAnalytics() {
    const [rows] = await db.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(status = 'Pending') AS pending,
        SUM(status = 'In Progress') AS in_progress,
        SUM(status = 'Resolved') AS resolved,
        SUM(priority = 'critical') AS critical
      FROM maintenance_requests
    `);
    return rows[0];
  }
};

module.exports = RequestModel;