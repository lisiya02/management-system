const db = require('../config/db');

const UserModel = {
  // Find user by email
  async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  // Find user by ID
  async findById(id) {
    const [rows] = await db.query(
      'SELECT id, username, email, role FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  // Create new user
  async create({ username, email, password, role }) {
    const [result] = await db.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, password, role]
    );
    return result.insertId;
  },

  // Get all technicians (for admin assignment dropdown)
  async getAllTechnicians() {
    const [rows] = await db.query(
      "SELECT id, username, email FROM users WHERE role = 'technician'"
    );
    return rows;
  }
};

module.exports = UserModel;