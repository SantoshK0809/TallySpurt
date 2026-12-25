const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");

const env = require("./src/config/env");
const ApiError = require("./src/utils/ApiError");
const requestLogger = require("./src/middleware/requestLogger.middleware");
const { apiRateLimiter } = require("./src/middleware/rateLimit.middleware");
const notFoundHandler = require("./src/middleware/notFound.middleware");
const errorHandler = require("./src/middleware/error.middleware");
const healthRouter = require("./src/routes/health.routes");
const authRouter = require("./src/routes/auth.routes");

const app = express();

// Note: In production behind a reverse proxy (Nginx/ALB/Render/etc.),
// configure app.set("trust proxy", 1) so rate limiting uses the real client IP.

// Security headers
app.use(helmet());

// Correlation ID + safe HTTP access logging (never logs bodies, cookies, or auth headers)
app.use(requestLogger);

// Strict origin allowlist with credentials for HTTP-only cookie authentication
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, "Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// Health & readiness probes (unthrottled)
app.use("/api/v1", healthRouter);

// General API rate limiting
app.use("/api/v1", apiRateLimiter);

// API routes
app.use("/api/v1/auth", authRouter);

// Must remain after all routes
app.use(notFoundHandler);

// Global error handler must be last
app.use(errorHandler);

module.exports = app;
