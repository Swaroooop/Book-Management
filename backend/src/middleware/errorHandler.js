// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    message: err.message || 'Internal Server Error',
    status: err.status || 500
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    error.message = 'Validation Error';
    error.status = 400;
  }

  if (err.code === '23505') { // Unique constraint violation
    error.message = 'Duplicate entry. This resource already exists.';
    error.status = 409;
  }

  if (err.code === '23503') { // Foreign key constraint violation
    error.message = 'Cannot delete this resource as it is referenced by other records.';
    error.status = 409;
  }

  if (err.code === '23502') { // Not null constraint violation
    error.message = 'Required fields are missing.';
    error.status = 400;
  }

  // Handle database connection errors
  if (err.code === 'ECONNREFUSED') {
    error.message = 'Database connection failed. Please check if the database is running.';
    error.status = 503;
  }

  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production' && error.status === 500) {
    error.message = 'Something went wrong!';
  }

  res.status(error.status).json({
    success: false,
    error: {
      message: error.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

// 404 handler for undefined routes
const notFound = (req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.status = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFound
};
