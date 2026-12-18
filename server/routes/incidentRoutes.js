const express = require('express');
const {
  getIncidentStats,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');
const {
  validateObjectId,
  validateIncidentQuery,
  validateCreateIncident,
  validateUpdateIncident,
} = require('../middleware/validateIncident');

const router = express.Router();

// Must precede /:id so "stats" is not matched as an incident ID
router.get('/stats', getIncidentStats);

router.route('/')
  .get(validateIncidentQuery, getIncidents)
  .post(validateCreateIncident, createIncident);

router.route('/:id')
  .get(validateObjectId, getIncidentById)
  .put(validateObjectId, validateUpdateIncident, updateIncident)
  .delete(validateObjectId, deleteIncident);

module.exports = router;
