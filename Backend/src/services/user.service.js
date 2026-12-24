const prisma = require("../config/database");
const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");
const { hashPassword } = require("../utils/password");
const { ROLES } = require("../constants/roles");
const { ACCOUNT_TYPES } = require("../constants/auth.constants");

const SAFE_SHOP_SELECT = {
    id: true,
    name: true,
    slug: true,
    status: true,
    shopType: true,
    businessCategory: true,
    logoUrl: true,
    demoExpiresAt: true,
};

const formatSafeUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accountType: ACCOUNT_TYPES.SHOP_USER,
    shopId: user.shopId,
    isActive: user.isActive,
    shop: user.shop
        ? {
              id: user.shop.id,
              name: user.shop.name,
              slug: user.shop.slug,
              shopType: user.shop.shopType,
              status: user.shop.status,
              businessCategory: user.shop.businessCategory,
              logoUrl: user.shop.logoUrl,
              demoExpiresAt: user.shop.demoExpiresAt,
          }
        : null,
});

const formatSafeAdmin = (admin) => ({
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: ROLES.PLATFORM_ADMIN,
    accountType: ACCOUNT_TYPES.PLATFORM_ADMIN,
    shopId: null,
    isActive: admin.isActive,
    shop: null,
});

// Find shop user by email (for login)
const findUserByEmail = async (email) => {
    return prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            role: true,
            shopId: true,
            isActive: true,
            passwordChangedAt: true,
            shop: {
                select: SAFE_SHOP_SELECT,
            },
        },
    });
};

// Find shop user by ID (for session/authentication checks)
const findUserById = async (userId) => {
    return prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            shopId: true,
            isActive: true,
            passwordChangedAt: true,
            shop: {
                select: SAFE_SHOP_SELECT,
            },
        },
    });
};

// Find PlatformAdmin by email (for login)
const findAdminByEmail = async (email) => {
    return prisma.platformAdmin.findUnique({
        where: { email },
        select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            isActive: true,
            passwordChangedAt: true,
        },
    });
};

// Find PlatformAdmin by ID (for session/authentication checks)
const findAdminById = async (adminId) => {
    return prisma.platformAdmin.findUnique({
        where: { id: adminId },
        select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
            passwordChangedAt: true,
        },
    });
};

// Create employee for an existing shop
const createShopEmployee = async ({
    name,
    email,
    password,
    shopId,
}) => {
    const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        select: {
            id: true,
            status: true,
            shopType: true,
            demoExpiresAt: true,
        },
    });

    if (!shop || shop.status !== "ACTIVE") {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Shop is unavailable."
        );
    }

    if (
        shop.shopType === "DEMO" &&
        (!shop.demoExpiresAt || shop.demoExpiresAt <= new Date())
    ) {
        throw new ApiError(
            StatusCodes.FORBIDDEN,
            "Demo subscription has expired."
        );
    }

    const passwordHash = await hashPassword(password);

    try {
        return await prisma.user.create({
            data: {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                passwordHash,
                role: ROLES.SHOP_EMPLOYEE,
                shopId,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                shopId: true,
                isActive: true,
                createdAt: true,
            },
        });
    } catch (error) {
        if (error.code === "P2002") {
            throw new ApiError(
                StatusCodes.CONFLICT,
                "A user with this email already exists."
            );
        }

        throw error;
    }
};

module.exports = {
    formatSafeUser,
    formatSafeAdmin,
    findUserByEmail,
    findUserById,
    findAdminByEmail,
    findAdminById,
    createShopEmployee,
};
