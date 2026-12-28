const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");

const validateBody = (schema) => (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    console.log("Here is the parsed body" + parsed);
    if (!parsed.success) {
        const errors = parsed.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
        }));

        return next(
            new ApiError(
                StatusCodes.BAD_REQUEST,
                errors[0]?.message || "Invalid request payload.",
                errors
            )
        );
    }

    req.body = parsed.data;
    return next();
};

module.exports = { validateBody };
