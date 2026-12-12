import { env } from '../config/env.js';

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Every error leaves the API in the same shape: { success:false, message, details? }
export const errorHandler = (err, req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  if (err.name === 'ValidationError') status = 400;              // Mongoose validation
  if (err.name === 'CastError') { status = 400; message = 'Invalid ID format'; }
  if (err.code === 11000) { status = 409; message = 'A record with that value already exists'; }

  if (status === 500 && env.nodeEnv === 'production') message = 'Internal server error';
  if (status === 500) console.error(err);

  res.status(status).json({
    success: false,
    message,
    ...(err.details && { details: err.details }),
  });
};
