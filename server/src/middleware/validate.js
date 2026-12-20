const { body, param, query, validationResult } = require('express-validator');
const { STATUSES } = require('../models/Application');

// Checks the validation rules and sends a 400 with the problems if any failed.
function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  next();
}

// Rules shared by create and update. "required" decides if company/role must be present.
const fieldRules = (required) => {
  const text = (field) => {
    const rule = body(field);
    return required ? rule.exists({ values: 'falsy' }).withMessage(`${field} is required`) : rule.optional();
  };
  return [
    text('company')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('company is required')
      .isLength({ max: 100 })
      .withMessage('company must be 100 characters or fewer'),
    text('role')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('role is required')
      .isLength({ max: 100 })
      .withMessage('role must be 100 characters or fewer'),
    body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
    body('dateApplied').optional().isISO8601().withMessage('dateApplied must be a valid date'),
    body('jobLink')
      .optional({ values: 'falsy' })
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage('jobLink must be a valid URL starting with http:// or https://')
      .isLength({ max: 2048 })
      .withMessage('jobLink must be 2048 characters or fewer'),
    body('notes')
      .optional()
      .isString()
      .withMessage('notes must be text')
      .isLength({ max: 1000 })
      .withMessage('notes must be 1000 characters or fewer'),
  ];
};

const validateId = [param('id').isMongoId().withMessage('Invalid id')];

exports.validateList = [
  query('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  handleValidation,
];
exports.validateId = [...validateId, handleValidation];
exports.validateCreate = [...fieldRules(true), handleValidation];
exports.validateUpdate = [...validateId, ...fieldRules(false), handleValidation];
