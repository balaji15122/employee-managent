const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let data = null;

  // Handle MongoDB duplicate key error (e.g., duplicate email)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'email';
    message =
      duplicateField === 'email'
        ? 'An employee with this email already exists'
        : `Duplicate value for ${duplicateField}`;
    data = {
      errors: [{ field: duplicateField, message }],
    };
  }

  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = errors[0]?.message || 'Validation failed';
    data = { errors };
  }

  // Handle invalid ObjectId cast error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid employee ID format';
  }

  res.status(statusCode).json({
    success: false,
    message,
    data,
  });
};

export default errorHandler;
