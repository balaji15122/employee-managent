import { body, param, validationResult } from 'express-validator';

const isNotFutureDate = (value) => {
  const inputDate = new Date(value);
  if (Number.isNaN(inputDate.getTime())) {
    throw new Error('Joining date must be a valid date');
  }

  const now = new Date();
  const endOfTodayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999)
  );

  if (inputDate > endOfTodayUTC) {
    throw new Error('Joining date cannot be in the future');
  }
  return true;
};

export const employeeValidationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .toLowerCase(),

  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be a valid 10-digit number'),

  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required'),

  body('designation')
    .trim()
    .notEmpty()
    .withMessage('Designation is required'),

  body('joiningDate')
    .notEmpty()
    .withMessage('Joining date is required')
    .isISO8601()
    .withMessage('Joining date must be a valid date')
    .custom(isNotFutureDate),

  body('status')
    .optional()
    .isIn(['Active', 'Inactive'])
    .withMessage('Status must be either Active or Inactive'),
];

export const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid employee ID format'),
];

export const handleValidationErrors = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0]?.message || 'Validation failed',
      data: { errors },
    });
  }

  next();
};
