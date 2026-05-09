const bcrypt = require('bcrypt');
const UserModel = require('../models/userModel');

const authController = {
  // POST /api/auth/register
  async register(req, res) {
    try {
      const { username, email, password, role } = req.body;

      // Validation
      if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      // Only allow safe roles from frontend
      const allowedRoles = ['worker', 'technician'];
      const userRole = allowedRoles.includes(role) ? role : 'worker';

      // Check if email already exists
      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const userId = await UserModel.create({
        username, email,
        password: hashedPassword,
        role: userRole
      });

      res.status(201).json({ 
        message: 'Registration successful', 
        userId 
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ message: 'Server error during registration' });
    }
  },

  // POST /api/auth/login
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
      }

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Compare password
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Set session
      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      };

      res.json({ 
        message: 'Login successful',
        user: req.session.user
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ message: 'Server error during login' });
    }
  },

  // POST /api/auth/logout
  logout(req, res) {
    req.session.destroy((err) => {
      if (err) return res.status(500).json({ message: 'Logout failed' });
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  },

  // GET /api/auth/me
  getMe(req, res) {
    if (req.session && req.session.user) {
      return res.json({ user: req.session.user });
    }
    res.status(401).json({ message: 'Not logged in' });
  }
};

module.exports = authController;