const express = require("express");
const router = express.Router();

const { ROLES } = require("../constants/roles");
const authorize = require("../middleware/authorize.middleware");
const requireSameShop = require("../middleware/requireSameShop.middleware");
const { validateBody } = require("../middleware/validate.middleware");
const { authenticateSession } = require("../middleware/authenticateSession.middleware");
const isShopUserAuthenticated = require("../middleware/isShopUserAuthenticated");
const isPlatformAdminAuthenticated = require("../middleware/isPlatformAdminAuthenticated");
const {
    loginSchema,
    adminLoginSchema,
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
} = require("../controllers/auth.controllers");

// Shop user auth
router.post("/login", validateBody(loginSchema), handleUserLogin);
router.post("/logout", handleUserLogout);

// Platform admin auth
router.post("/admin/login", validateBody(adminLoginSchema), handleAdminLogin);
router.post("/admin/logout", handleUserLogout);
router.post(
    "/admin/shop-register",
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
    isShopUserAuthenticated,
    requireSameShop,
    authorize(ROLES.SHOP_OWNER),
    validateBody(registerEmployeeSchema),
    handleEmployeeRegister
);

module.exports = router;
