const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("./asyncHandler");
const { ACCOUNT_TYPES } = require("../constants/auth.constants");
const {
    extractAndVerifyToken,
    validateAdminAccess,
} = require("./authenticateSession.middleware");

const isPlatformAdminAuthenticated = asyncHandler(async (req, res, next) => {
    const decoded = extractAndVerifyToken(req);

    if (decoded.accountType !== ACCOUNT_TYPES.PLATFORM_ADMIN) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid authentication context."
        );
    }

    req.admin = await validateAdminAccess(decoded);
    return next();
});

module.exports = isPlatformAdminAuthenticated;
