const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("./asyncHandler");
const { ACCOUNT_TYPES } = require("../constants/auth.constants");
const {
    extractAndVerifyToken,
    validateShopUserAccess,
} = require("./authenticateSession.middleware");

const isShopUserAuthenticated = asyncHandler(async (req, res, next) => {
    const decoded = extractAndVerifyToken(req);

    if (decoded.accountType !== ACCOUNT_TYPES.SHOP_USER) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid authentication context."
        );
    }

    req.user = await validateShopUserAccess(decoded);
    return next();
});

module.exports = isShopUserAuthenticated;
