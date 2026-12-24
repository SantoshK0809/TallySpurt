const { StatusCodes } = require("http-status-codes");
const prisma = require("../config/database");
const ApiError = require("../utils/ApiError");
const { comparePassword } = require("../utils/password");
const { generateAccessToken } = require("../utils/jwt");
const { ACCOUNT_TYPES } = require("../constants/auth.constants");
const { ROLES } = require("../constants/roles");
const {
    findUserByEmail,
    findAdminByEmail,
    formatSafeUser,
    formatSafeAdmin,
} = require("./user.service");

// Shop user login
const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid email or password."
        );
    }

    const isPasswordValid = await comparePassword(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid email or password."
        );
    }

    if (!user.isActive) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your account has been deactivated."
        );
    }

    if (!user.shop || user.shop.status !== "ACTIVE") {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your shop is currently not active."
        );
    }

    if (
        user.shop.shopType === "DEMO" &&
        (!user.shop.demoExpiresAt || user.shop.demoExpiresAt <= new Date())
    ) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your demo subscription has expired."
        );
    }

    await prisma.user.update({
        where: { id: user.id },
        data: {
            lastLoginAt: new Date(),
        },
    });

    const token = generateAccessToken({
        id: user.id,
        accountType: ACCOUNT_TYPES.SHOP_USER,
        role: user.role,
        shopId: user.shopId,
    });

    return {
        token,
        user: formatSafeUser(user),
    };
};

// Platform admin login
const adminLogin = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const admin = await findAdminByEmail(normalizedEmail);

    if (!admin) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid email or password."
        );
    }

    const isPasswordValid = await comparePassword(
        password,
        admin.passwordHash
    );

    if (!isPasswordValid) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid email or password."
        );
    }

    if (!admin.isActive) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your account has been deactivated."
        );
    }

    await prisma.platformAdmin.update({
        where: { id: admin.id },
        data: {
            lastLoginAt: new Date(),
        },
    });

    const token = generateAccessToken({
        id: admin.id,
        accountType: ACCOUNT_TYPES.PLATFORM_ADMIN,
        role: ROLES.PLATFORM_ADMIN,
        shopId: null,
    });

    return {
        token,
        user: formatSafeAdmin(admin),
    };
};

module.exports = {
    login,
    adminLogin,
};
