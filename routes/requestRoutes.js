const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// All routes require login
router.use(isAuthenticated);

// Get all requests (role-based inside controller)
router.get('/', requestController.getAll);

// Worker creates request
router.post('/', requireRole('worker'), requestController.create);

// Admin assigns technician
router.patch('/:id/assign', requireRole('admin'), requestController.assign);

// Technician updates status
router.patch('/:id/status', requireRole('technician'), requestController.updateStatus);

// Admin: get technicians list
router.get('/technicians', requireRole('admin'), requestController.getTechnicians);

// Admin analytics
router.get('/analytics', requireRole('admin'), requestController.getAnalytics);

module.exports = router;