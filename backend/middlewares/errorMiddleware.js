//backend/middlewares/errorMiddleware.js
const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);
  
  // Default error message and status code
  let message = 'Something went wrong';
  let statusCode = 500;
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
  }
  
  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorMiddleware;