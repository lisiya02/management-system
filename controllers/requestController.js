const RequestModel = require('../models/requestModel');
const UserModel = require('../models/userModel');

const requestController = {
  // POST /api/requests — Worker creates request
  async create(req, res) {
    try {
      const { equipment_id, description, priority, location } = req.body;
      const submitted_by = req.session.user.id;

      if (!equipment_id || !description) {
        return res.status(400).json({ message: 'Equipment ID and description are required' });
      }

      const id = await RequestModel.create({
        equipment_id, description,
        priority: priority || 'medium',
        location,
        submitted_by
      });

      res.status(201).json({ message: 'Request submitted successfully', id });
    } catch (err) {
      console.error('Create request error:', err);
      res.status(500).json({ message: 'Failed to create request' });
    }
  },

  // GET /api/requests — Role-based fetch
  async getAll(req, res) {
    try {
      const { role, id } = req.session.user;
      const { status, priority, search } = req.query;

      let requests;
      if (role === 'admin') {
        requests = await RequestModel.getAll({ status, priority, search });
      } else if (role === 'technician') {
        requests = await RequestModel.getByTechnician(id);
      } else {
        requests = await RequestModel.getByUser(id);
      }

      res.json({ requests });
    } catch (err) {
      console.error('Get requests error:', err);
      res.status(500).json({ message: 'Failed to fetch requests' });
    }
  },

  // PATCH /api/requests/:id/assign — Admin assigns technician
  async assign(req, res) {
    try {
      const { technician_id } = req.body;
      const requestId = req.params.id;

      if (!technician_id) {
        return res.status(400).json({ message: 'Technician ID required' });
      }

      const affected = await RequestModel.assignTechnician(requestId, technician_id);
      if (!affected) {
        return res.status(404).json({ message: 'Request not found' });
      }

      res.json({ message: 'Technician assigned successfully' });
    } catch (err) {
      console.error('Assign error:', err);
      res.status(500).json({ message: 'Failed to assign technician' });
    }
  },

  // PATCH /api/requests/:id/status — Technician updates status
  async updateStatus(req, res) {
    try {
      const { status, notes } = req.body;
      const requestId = req.params.id;
      const techId = req.session.user.id;

      const validStatuses = ['In Progress', 'Resolved'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status value' });
      }

      const affected = await RequestModel.updateStatus(requestId, status, notes, techId);
      if (!affected) {
        return res.status(403).json({ message: 'Request not found or not assigned to you' });
      }

      res.json({ message: 'Status updated successfully' });
    } catch (err) {
      console.error('Update status error:', err);
      res.status(500).json({ message: 'Failed to update status' });
    }
  },

  // GET /api/requests/technicians — Admin gets technician list
  async getTechnicians(req, res) {
    try {
      const technicians = await UserModel.getAllTechnicians();
      res.json({ technicians });
    } catch (err) {
      res.status(500).json({ message: 'Failed to fetch technicians' });
    }
  },

  // GET /api/requests/analytics — Admin analytics
  async getAnalytics(req, res) {
    try {
      const data = await RequestModel.getAnalytics();
      res.json(data);
    } catch (err) {
      res.status(500).json({ message: 'Failed to fetch analytics' });
    }
  }
};

module.exports = requestController;