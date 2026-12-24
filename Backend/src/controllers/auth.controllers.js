const asyncHandler = require("../middleware/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/authService");
const { StatusCodes } = require("http-status-codes");
const {
    AUTH_COOKIE_NAME,
    AUTH_COOKIE_MAX_AGE_MS,
    AUTH_COOKIE_OPTIONS,
} = require("../constants/auth.constants");
const { createShopEmployee } = require("../services/user.service");
const { createShopWithOwner } = require("../services/shop.service");

const setAuthCookie = (res, token) => {
    res.cookie(AUTH_COOKIE_NAME, token, {
        ...AUTH_COOKIE_OPTIONS,
        maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });
};

const clearAuthCookie = (res) => {
    res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_OPTIONS);
};

// @desc    Register a new shop employee for the authenticated owner's shop
// @route   POST /api/v1/auth/:shopId/register
// @access  Private (SHOP_OWNER, same shop only)
const handleEmployeeRegister = asyncHandler(async (req, res) => {
    const employee = await createShopEmployee({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        shopId: req.user.shopId,
    });

    res.status(StatusCodes.CREATED).json(
        new ApiResponse(
            StatusCodes.CREATED,
            { employee },
            "Employee registered successfully"
        )
    );
});

// @desc    Register a new shop and its owner
// @route   POST /api/v1/auth/admin/shop-register
// @access  Private (PLATFORM_ADMIN)
const handleShopAndOwnerRegister = asyncHandler(async (req, res) => {
    const shop = await createShopWithOwner({
        shopData: req.body.shop,
        ownerData: req.body.owner,
        platformAdminId: req.admin.id,
    });

    res.status(StatusCodes.CREATED).json(
        new ApiResponse(
            StatusCodes.CREATED,
            { shop },
            "Shop and owner registered successfully"
        )
    );
});

// @desc    Login shop user (owner or employee)
// @route   POST /api/v1/auth/login
// @access  Public
const handleUserLogin = asyncHandler(async (req, res) => {
    const { token, user } = await authService.login(req.body);

    setAuthCookie(res, token);
    res.set("Cache-Control", "no-store");

    res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            { user },
            "User logged in successfully"
        )
    );
});

// @desc    Login platform admin
// @route   POST /api/v1/auth/admin/login
// @access  Public
const handleAdminLogin = asyncHandler(async (req, res) => {
    const { token, user } = await authService.adminLogin(req.body);

    setAuthCookie(res, token);
    res.set("Cache-Control", "no-store");

    res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            { user },
            "Admin logged in successfully"
        )
    );
});

// @desc    Logout current session (shop user or platform admin)
// @route   POST /api/v1/auth/logout | POST /api/v1/auth/admin/logout
// @access  Public (safely clears cookie even if JWT expired)
const handleUserLogout = asyncHandler(async (req, res) => {
    clearAuthCookie(res);
    res.set("Cache-Control", "no-store");

    res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK, null, "Logged out successfully")
    );
});

// @desc    Get currently authenticated session user (shop user or platform admin)
// @route   GET /api/v1/auth/me
// @access  Private (authenticated session)
const handleGetCurrentUser = asyncHandler(async (req, res) => {
    const user = req.user || req.admin;

    res.set("Cache-Control", "no-store");

    res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            { user },
            "User fetched successfully"
        )
    );
});

module.exports = {
    handleEmployeeRegister,
    handleShopAndOwnerRegister,
    handleUserLogin,
    handleAdminLogin,
    handleUserLogout,
    handleGetCurrentUser,
};
