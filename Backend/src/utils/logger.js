const env = require("../config/env");

const LOG_LEVELS = Object.freeze({
    debug: 10,
    info: 20,
    warn: 30,
    error: 40,
});

const REDACTED_VALUE = "[REDACTED]";

const SENSITIVE_KEY_PATTERN =
    /pass(word)?|hash|token|otp|secret|authorization|cookie|set-cookie|apikey|api_key|encryptionkey|encryption_key|smtp_pass|private_key/i;

const activeLevel = env.isProduction
    ? LOG_LEVELS.info
    : env.isTest
      ? LOG_LEVELS.warn
      : LOG_LEVELS.debug;

const sanitizeValue = (value, seen = new WeakSet(), depth = 0) => {
    if (value === null || value === undefined) {
        return value;
    }

    if (depth > 6) {
        return "[TRUNCATED]";
    }

    if (value instanceof Error) {
        return {
            name: value.name,
            message: value.message,
            code: value.code,
            statusCode: value.statusCode,
            ...(env.isProduction ? {} : { stack: value.stack }),
        };
    }

    if (typeof value !== "object") {
        return value;
    }

    if (seen.has(value)) {
        return "[CIRCULAR]";
    }
    seen.add(value);

    if (Array.isArray(value)) {
        return value.map((item) => sanitizeValue(item, seen, depth + 1));
    }

    const sanitized = {};
    for (const [key, entry] of Object.entries(value)) {
        if (SENSITIVE_KEY_PATTERN.test(key)) {
            sanitized[key] = REDACTED_VALUE;
        } else {
            sanitized[key] = sanitizeValue(entry, seen, depth + 1);
        }
    }

    return sanitized;
};

const emit = (level, message, meta) => {
    if (LOG_LEVELS[level] < activeLevel) {
        return;
    }

    const safeMeta = meta !== undefined ? sanitizeValue(meta) : undefined;
    const timestamp = new Date().toISOString();

    const writer =
        level === "error"
            ? console.error
            : level === "warn"
              ? console.warn
              : console.log;

    if (env.isProduction) {
        const entry = {
            timestamp,
            level,
            message,
            ...(safeMeta !== undefined ? { meta: safeMeta } : {}),
        };
        writer(JSON.stringify(entry));
        return;
    }

    const prefix = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    if (safeMeta !== undefined) {
        writer(prefix, safeMeta);
    } else {
        writer(prefix);
    }
};

const logger = Object.freeze({
    debug: (message, meta) => emit("debug", message, meta),
    info: (message, meta) => emit("info", message, meta),
    warn: (message, meta) => emit("warn", message, meta),
    error: (message, meta) => emit("error", message, meta),
});

module.exports = logger;
