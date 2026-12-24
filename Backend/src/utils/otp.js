const crypto = require('crypto')

const generateOtp = crypto.randomBytes(6).toString("hex");

module.exports = generateOtp;