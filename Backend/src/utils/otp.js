const crypto = require("crypto");

/**
 * Generates a cryptographically strong numeric OTP.
 * Default length is 6 digits (range: 100000–999999).
 */
const generateOtp = (digits = 6) => {
    if (!Number.isInteger(digits) || digits < 4 || digits > 10) {
        throw new RangeError("OTP length must be an integer between 4 and 10.");
    }

    const min = 10 ** (digits - 1);
    const max = 10 ** digits;

    return String(crypto.randomInt(min, max));
};

module.exports = generateOtp;
