const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("./asyncHandler");
const { verifyAccessToken } = require("../utils/jwt");
const { AUTH_COOKIE_NAME, ACCOUNT_TYPES } = require("../constants/auth.constants");
const { ROLES } = require("../constants/roles");
const {
    findUserById,
    findAdminById,
    formatSafeUser,
    formatSafeAdmin,
} = require("../services/user.service");

const SHOP_ROLES = [ROLES.SHOP_OWNER, ROLES.SHOP_EMPLOYEE];

const isPasswordChangedAfterToken = (passwordChangedAt, decoded) => {
    if (!passwordChangedAt) {
        return false;
    }

    const changedAtMs = new Date(passwordChangedAt).getTime();

    // Support direct numeric timestamp arg (backward-compatible) or decoded JWT object
    if (typeof decoded === "number") {
        return Math.floor(changedAtMs / 1000) > decoded;
    }

    if (
        decoded &&
        typeof decoded.issuedAtMs === "number" &&
        Number.isFinite(decoded.issuedAtMs)
    ) {
        return changedAtMs >= decoded.issuedAtMs;
    }

    if (!decoded?.iat) {
        return false;
    }

    return Math.floor(changedAtMs / 1000) > decoded.iat;
};

const extractAndVerifyToken = (req) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token || typeof token !== "string") {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Authentication required. Please login."
        );
    }

    let decoded;
    try {
        decoded = verifyAccessToken(token);
    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            throw new ApiError(
                StatusCodes.UNAUTHORIZED,
                "Invalid or expired access token. Please login again."
            );
        }

        throw error;
    }

    if (
        !decoded ||
        typeof decoded !== "object" ||
        !decoded.sub ||
        typeof decoded.sub !== "string" ||
        typeof decoded.iat !== "number"
    ) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid access token."
        );
    }

    return decoded;
};

const validateShopUserAccess = async (decoded) => {
    const user = await findUserById(decoded.sub);
    if (!user) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "User account not found. Please login again."
        );
    }

    if (!SHOP_ROLES.includes(user.role)) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid user role."
        );
    }

    // Invalidate tokens issued prior to a role change or shop reassignment
    if (decoded.role !== user.role || decoded.shopId !== user.shopId) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Your session is no longer valid. Please login again."
        );
    }

    if (isPasswordChangedAfterToken(user.passwordChangedAt, decoded)) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Password was recently changed. Please login again."
        );
    }

    if (!user.isActive) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your account has been deactivated."
        );
    }

    if (!user.shop) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your shop account is not available."
        );
    }

    if (user.shop.status !== "ACTIVE") {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your shop is currently not active."
        );
    }

    if (user.shop.shopType === "DEMO") {
        const demoExpiresAt = user.shop.demoExpiresAt;
        if (!demoExpiresAt || demoExpiresAt <= new Date()) {
            throw new ApiError(
                StatusCodes.FORBIDDEN,
                "Your demo subscription has expired."
            );
        }
    }

    return formatSafeUser(user);
};

const validateAdminAccess = async (decoded) => {
    const admin = await findAdminById(decoded.sub);
    if (!admin) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Admin account not found. Please login again."
        );
    }

    if (decoded.role !== ROLES.PLATFORM_ADMIN || decoded.shopId !== null) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Your session is no longer valid. Please login again."
        );
    }

    if (isPasswordChangedAfterToken(admin.passwordChangedAt, decoded)) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Password was recently changed. Please login again."
        );
    }

    if (!admin.isActive) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your account has been deactivated."
        );
    }

    return formatSafeAdmin(admin);
};

const authenticateSession = asyncHandler(async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const decoded = extractAndVerifyToken(req);

    if (decoded.accountType === ACCOUNT_TYPES.PLATFORM_ADMIN) {
        req.admin = await validateAdminAccess(decoded);
        return next();
    }

    if (decoded.accountType === ACCOUNT_TYPES.SHOP_USER) {
        req.user = await validateShopUserAccess(decoded);
        return next();
    }

    throw new ApiError(
        StatusCodes.UNAUTHORIZED,
        "Invalid authentication context."
    );
});

module.exports = {
    authenticateSession,
    extractAndVerifyToken,
    validateShopUserAccess,
    validateAdminAccess,
    isPasswordChangedAfterToken,
};
