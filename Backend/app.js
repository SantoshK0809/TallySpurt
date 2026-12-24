const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const env = require("./src/config/env");
const ApiError = require("./src/utils/ApiError");
const notFoundHandler = require("./src/middleware/notFound.middleware");
const errorHandler = require("./src/middleware/error.middleware");
const authRouter = require("./src/routes/auth.routes");

const app = express();

const allowedOrigins = env.clientUrl
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Global middleware
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (curl/Postman/server-to-server) with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, "Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use("/api/v1/auth", authRouter);

// Must remain after all routes
app.use(notFoundHandler);

// Global error handler must be last
app.use(errorHandler);

module.exports = app;