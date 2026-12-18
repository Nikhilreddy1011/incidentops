const express = require('express');
const {
  getIncidents,
  getStats,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
  addUpdate,
} = require('../controllers/incidentController');
const {
  validateCreateIncident,
  validateUpdateIncident,
  validateAddUpdate,
} = require('../middleware/validate');

const router = express.Router();

router.get('/', getIncidents);
router.get('/stats', getStats);
router.get('/:id', getIncidentById);
router.post('/', validateCreateIncident, createIncident);
router.put('/:id', validateUpdateIncident, updateIncident);
router.delete('/:id', deleteIncident);
router.post('/:id/updates', validateAddUpdate, addUpdate);

module.exports = router;
