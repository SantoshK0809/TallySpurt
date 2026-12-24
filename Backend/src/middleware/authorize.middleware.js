const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");

function authorize(...allowedRoles) {
    return (req, res, next) => {
        const principal = req.user || req.admin;

        if (!principal) {
            return next(
                new ApiError(
                    StatusCodes.UNAUTHORIZED,
                    "Unauthorized: User not authenticated."
                )
            );
        }

        if (!allowedRoles.includes(principal.role)) {
            return next(
                new ApiError(
                    StatusCodes.FORBIDDEN,
                    "Forbidden: You do not have permission to access this resource."
                )
            );
        }

        return next();
    };
}

module.exports = authorize;
