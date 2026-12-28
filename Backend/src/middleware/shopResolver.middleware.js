const {
    findShopBySlug,
    findShopById,
} = require("../services/shop.service");

const {
    normalizeSlug,
} = require("../utils/shopResolver.util");

const {
    ACCOUNT_TYPES,
} = require("../constants/auth.constants");

const {
    SHOP_STATUS,
    SHOP_TYPE,
} = require("../constants/shop.constants");


const shopResolver = async (req, res, next) => {
    try {
        // 1. Identify authenticated user
        const user = req.user;
        if (
            user &&
            user.accountType !== ACCOUNT_TYPES.SHOP_USER
        ) {
            return res.status(403).json({
                success: false,
                message: "Shop access is not allowed for this account.",
            });
        }

        // 2. Extract shop slug from URL
        const rawSlug = req.params.shopSlug;
        const slug = rawSlug
            ? normalizeSlug(rawSlug)
            : null;

        if (rawSlug && !slug) {
            return res.status(400).json({
                success: false,
                message: "Invalid shop slug.",
            });
        }

        // 3. Extract shopId from verified JWT
        const authenticatedShopId = user?.shopId || null;
        if (user && !authenticatedShopId) {
            return res.status(401).json({
                success: false,
                message: "Invalid shop authentication context.",
            });
        }

        // 4. Ensure at least one identifier exists
        if (!slug && !authenticatedShopId) {
            return res.status(400).json({
                success: false,
                message: "Shop identifier is required.",
            });
        }

        // 5. Resolve shop
        const shop = slug
            ? await findShopBySlug(slug)
            : await findShopById(authenticatedShopId);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: "Shop not found.",
            });
        }

        // 6. Cross-validate URL slug and authenticated user
        if (
            authenticatedShopId &&
            authenticatedShopId !== shop.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this shop.",
            });
        }

        // 7. Validate shop status
        if (shop.status !== SHOP_STATUS.ACTIVE) {
            return res.status(403).json({
                success: false,
                message: "Shop is not currently active.",
                code: "SHOP_INACTIVE",
            });
        }

        // 8. Validate shop type
        if (shop.shopType === SHOP_TYPE.DEMO) {
            if (!shop.demoExpiresAt) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid demo configuration.",
                    code: "DEMO_CONFIGURATION_INVALID",
                });
            }

            const expiryTime = new Date(
                shop.demoExpiresAt
            ).getTime();

            if (
                !Number.isFinite(expiryTime) ||
                Date.now() >= expiryTime
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Your demo period has expired.",
                    code: "DEMO_EXPIRED",
                });
            }
        } else if (shop.shopType !== SHOP_TYPE.PERMANENT) {
            return res.status(403).json({
                success: false,
                message: "Invalid shop type.",
                code: "INVALID_SHOP_TYPE",
            });
        }

        // 9. Attach resolved shop context
        req.shop = {
            id: shop.id,
            name: shop.name,
            slug: shop.slug,
            status: shop.status,
            shopType: shop.shopType,
            demoExpiresAt: shop.demoExpiresAt,
        };

        return next();

    } catch (error) {
        return next(error);
    }
};

module.exports = shopResolver;