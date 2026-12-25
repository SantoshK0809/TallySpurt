const express = require("express");
const router = express.Router();

const { ROLES } = require("../constants/roles");
const authorize = require("../middleware/authorize.middleware");
const requireSameShop = require("../middleware/requireSameShop.middleware");
const { validateBody } = require("../middleware/validate.middleware");
const {
    loginRateLimiter,
    adminLoginRateLimiter,
    registrationRateLimiter,
    passwordChangeRateLimiter,
} = require("../middleware/rateLimit.middleware");
const { authenticateSession } = require("../middleware/authenticateSession.middleware");
const isShopUserAuthenticated = require("../middleware/isShopUserAuthenticated");
const isPlatformAdminAuthenticated = require("../middleware/isPlatformAdminAuthenticated");
const {
    loginSchema,
    adminLoginSchema,
    changePasswordSchema,
    registerEmployeeSchema,
    registerShopAndOwnerSchema,
} = require("../validators/auth.validators");
const {
    handleUserLogin,
    handleUserLogout,
    handleGetCurrentUser,
    handleAdminLogin,
    handleEmployeeRegister,
    handleShopAndOwnerRegister,
    handleUserChangePassword,
    handleAdminChangePassword,
} = require("../controllers/auth.controllers");

// Shop user auth
router.post("/login", loginRateLimiter, validateBody(loginSchema), handleUserLogin);
router.post("/logout", handleUserLogout);
router.patch(
    "/change-password",
    passwordChangeRateLimiter,
    isShopUserAuthenticated,
    validateBody(changePasswordSchema),
    handleUserChangePassword
);

// Platform admin auth
router.post(
    "/admin/login",
    adminLoginRateLimiter,
    validateBody(adminLoginSchema),
    handleAdminLogin
);
router.post("/admin/logout", handleUserLogout);
router.patch(
    "/admin/change-password",
    passwordChangeRateLimiter,
    isPlatformAdminAuthenticated,
    authorize(ROLES.PLATFORM_ADMIN),
    validateBody(changePasswordSchema),
    handleAdminChangePassword
);
router.post(
    "/admin/shop-register",
    registrationRateLimiter,
    isPlatformAdminAuthenticated,
    authorize(ROLES.PLATFORM_ADMIN),
    validateBody(registerShopAndOwnerSchema),
    handleShopAndOwnerRegister
);

// Unified current authenticated session
router.get("/me", authenticateSession, handleGetCurrentUser);

// Shop-scoped employee registration (owner of the same shop only)
router.post(
    "/:shopId/register",
    registrationRateLimiter,
    isShopUserAuthenticated,
    requireSameShop,
    authorize(ROLES.SHOP_OWNER),
    validateBody(registerEmployeeSchema),
    handleEmployeeRegister
);

module.exports = router;
