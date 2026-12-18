const { body, validationResult } = require('express-validator');

const SEVERITIES = ['P1', 'P2', 'P3', 'P4'];
const STATUSES = ['Open', 'Investigating', 'Resolved'];

function handleValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ success: false, errors: result.array() });
  }
  return next();
}

const validateCreateIncident = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('service').trim().notEmpty().withMessage('Service is required'),
  body('severity').notEmpty().withMessage('Severity is required').isIn(SEVERITIES).withMessage('Severity must be P1, P2, P3 or P4'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open, Investigating or Resolved'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  handleValidationErrors,
];

const validateUpdateIncident = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('service').optional().trim().notEmpty().withMessage('Service cannot be empty'),
  body('severity').optional().isIn(SEVERITIES).withMessage('Severity must be P1, P2, P3 or P4'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open, Investigating or Resolved'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  handleValidationErrors,
];

const validateAddUpdate = [
  body('message').trim().notEmpty().withMessage('Message is required'),
  handleValidationErrors,
];

module.exports = {
  validateCreateIncident,
  validateUpdateIncident,
  validateAddUpdate,
  handleValidationErrors,
};
