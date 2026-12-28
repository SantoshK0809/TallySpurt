const crypto = require("crypto");
const { StatusCodes } = require("http-status-codes");

const prisma = require("../config/database");
const ApiError = require("../utils/ApiError");
const { hashPassword } = require("../utils/password");
const { ROLES } = require("../constants/roles");

const createSlug = (shopName) => {
    const baseSlug = shopName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const suffix = crypto.randomBytes(3).toString("hex");

    return `${baseSlug}-${suffix}`;
};

const SHOP_SELECT = {
    id: true,
    name: true,
    // subPath: true,
    slug: true,
    status: true,
    shopType: true,
    demoStartedAt: true,
    demoExpiresAt: true,
};

const createShopWithOwner = async ({
    shopData,
    ownerData,
    platformAdminId,
}) => {
    const passwordHash = await hashPassword(ownerData.password);

    const shopType = shopData.shopType || "DEMO";
    const now = new Date();

    // Demo shops get a 30-day trial.
    const demoStartedAt = shopType === "DEMO" ? now : null;
    const demoExpiresAt =
        shopType === "DEMO"
            ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
            : null;

    try {
        const shop = await prisma.shop.create({
            data: {
                name: shopData.name.trim(),
                slug: createSlug(shopData.name),

                shopType,
                status: "ACTIVE",

                businessCategory: shopData.businessCategory,

                logoUrl: shopData.logoUrl || null,

                email: shopData.email?.trim().toLowerCase() || null,
                phone: shopData.phone?.trim() || null,
                gstin: shopData.gstin?.trim().toUpperCase() || null,

                addressLine1: shopData.addressLine1 || null,
                addressLine2: shopData.addressLine2 || null,
                city: shopData.city || null,
                state: shopData.state || null,
                postalCode: shopData.postalCode || null,
                country: shopData.country || "India",

                demoStartedAt,
                demoExpiresAt,

                createdByPlatformAdminId: platformAdminId,

                users: {
                    create: {
                        name: ownerData.name.trim(),
                        email: ownerData.email.trim().toLowerCase(),
                        passwordHash,
                        role: ROLES.SHOP_OWNER,
                    },
                },
            },

            select: {
                id: true,
                name: true,
                slug: true,
                shopType: true,
                status: true,
                businessCategory: true,
                logoUrl: true,
                demoStartedAt: true,
                demoExpiresAt: true,
                createdAt: true,

                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        isActive: true,
                    },
                },
            },
        });

        return shop;
    } catch (error) {
        if (error.code === "P2002") {
            const target = Array.isArray(error.meta?.target)
                ? error.meta.target.join(",")
                : String(error.meta?.target || "");

            if (target.includes("slug")) {
                throw new ApiError(
                    StatusCodes.CONFLICT,
                    "A shop with this slug already exists. Please retry."
                );
            }

            throw new ApiError(
                StatusCodes.CONFLICT,
                "A user with this email already exists."
            );
        }

        throw error;
    }
};

const findShopBySubPath = async (subPath) => {
    return prisma.shop.findUnique({
        where: {
            subPath,
        },
        select: SHOP_SELECT,
    });
};

const findShopById = async (shopId) => {
    return prisma.shop.findUnique({
        where: {
            id: shopId,
        },
        select: SHOP_SELECT,
    });
};

const findShopBySlug = async (slug) => {
    return prisma.shop.findUnique({
        where: {
            slug,
        },
        select: SHOP_SELECT,
    });
};

module.exports = {
    createShopWithOwner,
    findShopBySubPath,
    findShopById,
    findShopBySlug
};
