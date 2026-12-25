const env = require("../config/env");
const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    logger.error("Unhandled server error", {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      error: err,
    });
  }

  const response = {
    statusCode,
    success: false,
    message: statusCode === 500 ? "Internal server error" : err.message,
    errors: err.errors || [],
  };

  if (!env.isProduction) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
