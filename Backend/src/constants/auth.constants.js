const env = require("../config/env");

const AUTH_COOKIE_NAME = "accessToken";

const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const ACCOUNT_TYPES = Object.freeze({
    PLATFORM_ADMIN: "PLATFORM_ADMIN",
    SHOP_USER: "SHOP_USER",
});

const AUTH_COOKIE_OPTIONS = Object.freeze({
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
});

module.exports = {
    AUTH_COOKIE_NAME,
    AUTH_COOKIE_MAX_AGE_MS,
    AUTH_COOKIE_OPTIONS,
    ACCOUNT_TYPES,
};