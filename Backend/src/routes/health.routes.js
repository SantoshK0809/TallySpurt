const express = require("express");
const { StatusCodes } = require("http-status-codes");
const prisma = require("../config/database");
const logger = require("../utils/logger");

const router = express.Router();

// Liveness probe — confirms the Node/Express process is responsive
router.get("/health", (req, res) => {
    res.set("Cache-Control", "no-store");
    res.status(StatusCodes.OK).json({
        statusCode: StatusCodes.OK,
        success: true,
        message: "Service is healthy",
        data: {
            status: "ok",
            uptimeSeconds: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
        },
    });
});

const READINESS_TIMEOUT_MS = 3000;

const pingDatabase = async () => {
    let timeoutId;
    try {
        await Promise.race([
            prisma.$queryRaw`SELECT 1`,
            new Promise((_, reject) => {
                timeoutId = setTimeout(() => {
                    const err = new Error("Database readiness probe timed out");
                    err.code = "DB_READINESS_TIMEOUT";
                    reject(err);
                }, READINESS_TIMEOUT_MS);
            }),
        ]);
    } finally {
        clearTimeout(timeoutId);
    }
};

// Readiness probe — verifies database connectivity without leaking internals
router.get("/ready", async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        await pingDatabase();
        return res.status(StatusCodes.OK).json({
            statusCode: StatusCodes.OK,
            success: true,
            message: "Service is ready",
            data: {
                status: "ready",
                database: "connected",
                timestamp: new Date().toISOString(),
            },
        });
    } catch (error) {
        logger.error("Readiness check failed: database unreachable", {
            requestId: req.requestId,
            error,
        });

        return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
            statusCode: StatusCodes.SERVICE_UNAVAILABLE,
            success: false,
            message: "Service is not ready",
            data: {
                status: "not_ready",
                database: "disconnected",
                timestamp: new Date().toISOString(),
            },
        });
    }
});

module.exports = router;
