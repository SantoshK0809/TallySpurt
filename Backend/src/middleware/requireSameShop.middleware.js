const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");

const requireSameShop = (req, res, next) => {
    const requestedShopId = req.params?.shopId;
    const authenticatedShopId = req.user?.shopId;

    if (!authenticatedShopId || !requestedShopId || authenticatedShopId !== requestedShopId) {
        return next(
            new ApiError(
                StatusCodes.FORBIDDEN,
                "Forbidden: You cannot access resources belonging to another shop."
            )
        );
    }

    return next();
};

module.exports = requireSameShop;
