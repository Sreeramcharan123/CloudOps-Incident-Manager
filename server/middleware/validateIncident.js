const mongoose = require('mongoose');
const { PRIORITIES, STATUSES } = require('../models/Incident');
const { AppError } = require('./errorHandler');

const ALLOWED_FIELDS = [
  'title',
  'description',
  'serviceName',
  'category',
  'priority',
  'status',
  'assignedTo',
];

const FIELD_LIMITS = {
  title: { min: 3, max: 120, label: 'Title', required: true },
  description: { min: 10, max: 2000, label: 'Description', required: true },
  serviceName: { min: 1, max: 80, label: 'Service name', required: true },
  category: { min: 1, max: 60, label: 'Category', required: true },
  assignedTo: { min: 0, max: 80, label: 'Assigned To', required: false },
};

/**
 * Validate that :id route parameter is a valid MongoDB ObjectId.
 */
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid incident ID format: ${req.params.id}`, 400));
  }
  return next();
}

/**
 * Validate optional query string filters (status, priority) on GET /api/incidents.
 */
function validateIncidentQuery(req, res, next) {
  const { search, status, priority } = req.query;
  const errors = [];

  if (search !== undefined && typeof search !== 'string') {
    errors.push({
      field: 'search',
      message: 'Search query must be a string',
    });
  }

  if (status !== undefined && status !== '' && !STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status filter must be one of: ${STATUSES.join(', ')}`,
    });
  }

  if (priority !== undefined && priority !== '' && !PRIORITIES.includes(priority)) {
    errors.push({
      field: 'priority',
      message: `Priority filter must be one of: ${PRIORITIES.join(', ')}`,
    });
  }

  if (errors.length > 0) {
    return next(new AppError('Invalid query filter parameters', 400, errors));
  }

  return next();
}

/**
 * Build request body validation middleware for create or update operations.
 */
function createPayloadValidator(isUpdate = false) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return next(new AppError('Request body must be a JSON object', 400));
    }

    const sanitized = {};
    const errors = [];

    for (const field of ALLOWED_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field) && req.body[field] !== undefined) {
        sanitized[field] = req.body[field];
      }
    }

    if (isUpdate && Object.keys(sanitized).length === 0) {
      return next(
        new AppError('Provide at least one valid field to update', 400)
      );
    }

    for (const [field, rules] of Object.entries(FIELD_LIMITS)) {
      const hasField = Object.prototype.hasOwnProperty.call(sanitized, field);

      if (!isUpdate && rules.required && !hasField) {
        errors.push({ field, message: `${rules.label} is required` });
        continue;
      }

      if (!hasField) continue;

      if (typeof sanitized[field] !== 'string') {
        errors.push({ field, message: `${rules.label} must be a string` });
        continue;
      }

      const trimmed = sanitized[field].trim();
      sanitized[field] = trimmed;

      if (rules.required && trimmed.length === 0) {
        errors.push({ field, message: `${rules.label} is required` });
        continue;
      }

      if (trimmed.length > 0 && trimmed.length < rules.min) {
        errors.push({
          field,
          message: `${rules.label} must be at least ${rules.min} characters`,
        });
      }

      if (trimmed.length > rules.max) {
        errors.push({
          field,
          message: `${rules.label} cannot exceed ${rules.max} characters`,
        });
      }
    }

    if (sanitized.priority !== undefined && !PRIORITIES.includes(sanitized.priority)) {
      errors.push({
        field: 'priority',
        message: `Priority must be one of: ${PRIORITIES.join(', ')}`,
      });
    }

    if (sanitized.status !== undefined && !STATUSES.includes(sanitized.status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${STATUSES.join(', ')}`,
      });
    }

    if (errors.length > 0) {
      return next(new AppError('Validation failed', 400, errors));
    }

    if (
      Object.prototype.hasOwnProperty.call(sanitized, 'assignedTo') &&
      sanitized.assignedTo === ''
    ) {
      sanitized.assignedTo = 'Unassigned';
    }

    req.validatedBody = sanitized;
    return next();
  };
}

module.exports = {
  validateObjectId,
  validateIncidentQuery,
  validateCreateIncident: createPayloadValidator(false),
  validateUpdateIncident: createPayloadValidator(true),
};
