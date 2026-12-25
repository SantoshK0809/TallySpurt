const crypto = require("crypto");
const { StatusCodes } = require("http-status-codes");
const prisma = require("../config/database");
const ApiError = require("../utils/ApiError");
const { comparePassword, hashPassword } = require("../utils/password");
const { generateAccessToken } = require("../utils/jwt");
const { ACCOUNT_TYPES } = require("../constants/auth.constants");
const { ROLES } = require("../constants/roles");
const {
    findUserByEmail,
    findAdminByEmail,
    formatSafeUser,
    formatSafeAdmin,
} = require("./user.service");

// Lazily generated once per process to equalize bcrypt timing for nonexistent emails
let dummyHashPromise = null;
const getDummyPasswordHash = () => {
    if (!dummyHashPromise) {
        dummyHashPromise = hashPassword(crypto.randomBytes(32).toString("hex"));
    }
    return dummyHashPromise;
};

// Shop user login
const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
        await comparePassword(password, await getDummyPasswordHash());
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
        // Ensure a token minted immediately after a password change (even in the same ms)
        // is strictly newer than passwordChangedAt.
        issuedAtMs: user.passwordChangedAt
            ? Math.max(Date.now(), new Date(user.passwordChangedAt).getTime() + 1)
            : Date.now(),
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
        await comparePassword(password, await getDummyPasswordHash());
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
        issuedAtMs: admin.passwordChangedAt
            ? Math.max(Date.now(), new Date(admin.passwordChangedAt).getTime() + 1)
            : Date.now(),
    });

    return {
        token,
        user: formatSafeAdmin(admin),
    };
};

// Change authenticated shop user password
const changeUserPassword = async ({ userId, currentPassword, newPassword }) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            passwordHash: true,
            isActive: true,
        },
    });

    if (!user) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "User account not found. Please login again."
        );
    }

    if (!user.isActive) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your account has been deactivated."
        );
    }

    const isCurrentValid = await comparePassword(
        currentPassword,
        user.passwordHash
    );

    if (!isCurrentValid) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Current password is incorrect."
        );
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
        where: { id: user.id },
        data: {
            passwordHash,
            passwordChangedAt: new Date(),
        },
    });
};

// Change authenticated platform admin password
const changeAdminPassword = async ({ adminId, currentPassword, newPassword }) => {
    const admin = await prisma.platformAdmin.findUnique({
        where: { id: adminId },
        select: {
            id: true,
            passwordHash: true,
            isActive: true,
        },
    });

    if (!admin) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Admin account not found. Please login again."
        );
    }

    if (!admin.isActive) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Your account has been deactivated."
        );
    }

    const isCurrentValid = await comparePassword(
        currentPassword,
        admin.passwordHash
    );

    if (!isCurrentValid) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Current password is incorrect."
        );
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.platformAdmin.update({
        where: { id: admin.id },
        data: {
            passwordHash,
            passwordChangedAt: new Date(),
        },
    });
};

module.exports = {
    login,
    adminLogin,
    changeUserPassword,
    changeAdminPassword,
};
