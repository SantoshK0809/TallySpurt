const RESERVED_PATHS = new Set([
    "api",
    "admin",
    "auth",
    "health",
    "assets",
    "static",
    "favicon.ico",
]);

const normalizeSlug = (value) => {
    if (!value || typeof value !== "string") {
        return null;
    }

    const normalized = value.trim().toLowerCase();

    // Only allow valid shop identifiers.
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)) {
        return null;
    }

    if (RESERVED_PATHS.has(normalized)) {
        return null;
    }

    return normalized;
};

const extractSubPath = (pathname) => {
    const segments = pathname
        .split("/")
        .filter(Boolean);

    if (!segments.length) {
        return null;
    }

    return normalizeIdentifier(segments[0]);
};

const extractSubdomain = (hostname) => {
    const baseDomain = process.env.BASE_DOMAIN;

    if (!baseDomain || !hostname) {
        return null;
    }

    const host = hostname.toLowerCase().replace(/\.$/, "");
    const base = baseDomain.toLowerCase().replace(/\.$/, "");

    // Do not accept unrelated domains.
    if (host === base || !host.endsWith(`.${base}`)) {
        return null;
    }

    const subdomain = host.slice(0, -(base.length + 1));

    // Support only one-level shop subdomains.
    if (subdomain.includes(".")) {
        return null;
    }

    return normalizeIdentifier(subdomain);
};

module.exports = {
    // extractSubPath,
    // extractSubdomain,
    normalizeSlug
};