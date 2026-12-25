const { rateLimit } = require("express-rate-limit");
const { StatusCodes } = require("http-status-codes");
const env = require("../config/env");

const createRateLimiter = ({ windowMs, max, message, skip }) =>
    rateLimit({
        windowMs,
        limit: max,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        skip: skip || (() => env.isTest),
        handler: (req, res) => {
            res.status(StatusCodes.TOO_MANY_REQUESTS).json({
                statusCode: StatusCodes.TOO_MANY_REQUESTS,
                success: false,
                message,
                errors: [],
            });
        },
    });

// General API protection (skips health/readiness probes)
const apiRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 120,
    message: "Too many requests. Please slow down and try again shortly.",
    skip: (req) =>
        env.isTest ||
        req.path === "/health" ||
        req.path === "/ready",
});

// Shop user login protection
const loginRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many login attempts. Please try again in 15 minutes.",
});

// Stricter protection for Platform Admin login
const adminLoginRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: "Too many admin login attempts. Please try again in 15 minutes.",
});

// Registration endpoints
const registrationRateLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: "Too many registration requests. Please try again later.",
});

// Password change endpoints
const passwordChangeRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many password change attempts. Please try again in 15 minutes.",
});

module.exports = {
    createRateLimiter,
    apiRateLimiter,
    loginRateLimiter,
    adminLoginRateLimiter,
    registrationRateLimiter,
    passwordChangeRateLimiter,
};
