const jwt = require("jsonwebtoken");
const env = require("../config/env");

const generateAccessToken = ({
    id,
    accountType,
    role,
    shopId = null,
}) => {
    return jwt.sign(
        {
            accountType,
            role,
            shopId,
        },
        env.jwt.secret,
        {
            subject: id,
            expiresIn: env.jwt.expiresIn,
        }
    );
};

const verifyAccessToken = (token) => {
    return jwt.verify(token, env.jwt.secret);
};

module.exports = {
    generateAccessToken,
    verifyAccessToken,
};