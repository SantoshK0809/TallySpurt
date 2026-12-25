const jwt = require("jsonwebtoken");
const env = require("../config/env");

const generateAccessToken = ({
    id,
    accountType,
    role,
    shopId = null,
    issuedAtMs = Date.now(),
}) => {
    return jwt.sign(
        {
            accountType,
            role,
            shopId,
            issuedAtMs,
        },
        env.jwt.secret,
        {
            algorithm: env.jwt.algorithm,
            subject: id,
            issuer: env.jwt.issuer,
            audience: env.jwt.audience,
            expiresIn: env.jwt.expiresIn,
        }
    );
};

const verifyAccessToken = (token) => {
    return jwt.verify(token, env.jwt.secret, {
        algorithms: [env.jwt.algorithm],
        issuer: env.jwt.issuer,
        audience: env.jwt.audience,
    });
};

module.exports = {
    generateAccessToken,
    verifyAccessToken,
};
