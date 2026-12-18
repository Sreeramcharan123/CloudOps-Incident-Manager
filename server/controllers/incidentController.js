const { Incident } = require('../models/Incident');
const { AppError } = require('../middleware/errorHandler');

/**
 * Wrap async route handlers to forward rejected promises to centralized errorHandler.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Escape RegExp metacharacters in user-supplied search strings.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/incidents/stats
 * Return dashboard summary counts grouped by incident status.
 */
const getIncidentStats = asyncHandler(async (_req, res) => {
  const grouped = await Incident.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
  };

  for (const item of grouped) {
    counts.total += item.count;
    if (item._id === 'Open') counts.open = item.count;
    else if (item._id === 'In Progress') counts.inProgress = item.count;
    else if (item._id === 'Resolved') counts.resolved = item.count;
  }

  res.status(200).json({
    success: true,
    data: counts,
  });
});

/**
 * GET /api/incidents
 * List incidents with optional title search, status, and priority filters.
 */
const getIncidents = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  const filter = {};

  if (typeof search === 'string' && search.trim() !== '') {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  const incidents = await Incident.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents,
  });
});

/**
 * GET /api/incidents/:id
 * Fetch a single incident by MongoDB ObjectId.
 */
const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.status(200).json({
    success: true,
    data: incident,
  });
});

/**
 * POST /api/incidents
 * Create a new incident using validated payload fields.
 */
const createIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.create(req.validatedBody);

  res.status(201).json({
    success: true,
    data: incident,
  });
});

/**
 * PUT /api/incidents/:id
 * Update an existing incident with Mongoose validators enforced.
 */
const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndUpdate(
    req.params.id,
    req.validatedBody,
    { new: true, runValidators: true }
  );

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.status(200).json({
    success: true,
    data: incident,
  });
});

/**
 * DELETE /api/incidents/:id
 * Permanently remove an incident by ID.
 */
const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Incident deleted successfully',
    data: { id: incident._id },
  });
});

module.exports = {
  getIncidentStats,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};
