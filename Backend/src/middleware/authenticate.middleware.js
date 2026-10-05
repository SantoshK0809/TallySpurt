const { verifyAccessToken } = require("../utils/jwt");

function isAuthenticated(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access Denied: Invalid Authorization Header",
      });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        message: "Access Denied: No Token Provided",
      });
    }

    const payload = verifyAccessToken(token);

    req.user = payload;

    next();
  } catch (error) {
    console.error(
      `Authentication failed: ${error.message}`
    );

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}

module.exports = isAuthenticated;