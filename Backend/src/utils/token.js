const crypto = require("crypto");

/**
 * Generates a high-entropy URL-safe random token (hex encoded).
 * Default 32 bytes = 256 bits of entropy (64 hex characters).
 */
const generateSecureToken = (bytes = 32) => {
    if (!Number.isInteger(bytes) || bytes < 16) {
        throw new RangeError("Token entropy must be at least 16 bytes.");
    }

    return crypto.randomBytes(bytes).toString("hex");
};

/**
 * Computes a deterministic SHA-256 hex digest for storing tokens/OTPs safely in DB.
 */
const hashToken = (rawValue) => {
    if (typeof rawValue !== "string" || rawValue.length === 0) {
        throw new TypeError("Value to hash must be a non-empty string.");
    }

    return crypto.createHash("sha256").update(rawValue, "utf8").digest("hex");
};

/**
 * Timing-safe string comparison for digests/tokens.
 */
const constantTimeEquals = (left, right) => {
    if (typeof left !== "string" || typeof right !== "string") {
        return false;
    }

    const leftBuf = Buffer.from(left, "utf8");
    const rightBuf = Buffer.from(right, "utf8");

    if (leftBuf.length !== rightBuf.length) {
        return false;
    }

    return crypto.timingSafeEqual(leftBuf, rightBuf);
};

module.exports = {
    generateSecureToken,
    hashToken,
    constantTimeEquals,
};
