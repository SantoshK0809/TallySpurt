export const USER_ROLES = Object.freeze({
    PLATFORM_ADMIN: "PLATFORM_ADMIN",
    SHOP_OWNER: "SHOP_OWNER",
    SHOP_EMPLOYEE: "SHOP_EMPLOYEE",
});

export const ACCOUNT_TYPES = Object.freeze({
    PLATFORM_ADMIN: "PLATFORM_ADMIN",
    SHOP_USER: "SHOP_USER",
});

export const ROLE_LABELS = Object.freeze({
    [USER_ROLES.PLATFORM_ADMIN]: "Platform Admin",
    [USER_ROLES.SHOP_OWNER]: "Shop Owner",
    [USER_ROLES.SHOP_EMPLOYEE]: "Salesperson",
});

export const AUTH_EVENT_STORAGE_KEY = "tallyspurt:auth-event";

export function getLoginRouteForRole(role) {
    if (role === USER_ROLES.PLATFORM_ADMIN) {
        return "/admin/login";
    }

    return "/login";
}

export function getDashboardRoute(user) {
    if (!user) {
        return "/login";
    }

    if (user.role === USER_ROLES.PLATFORM_ADMIN) {
        return "/admin/dashboard";
    }

    // if (
    //     (user.role === USER_ROLES.SHOP_OWNER ||
    //         user.role === USER_ROLES.SHOP_EMPLOYEE) &&
    //     user.shopId
    // ) {
    //     return `/shops/${user.shop.slug}/dashboard`;
    // }
    if (
        [USER_ROLES.SHOP_OWNER, USER_ROLES.SHOP_EMPLOYEE].includes(user.role) &&
        user.shopId &&
        user.shop?.slug
    ) {
        return `/shops/${user.shop.slug}/dashboard`;
    }

    return "/login";
}

const OWNER_ONLY_SHOP_SEGMENTS = ["/reports", "/employees", "/settings"];

export function isSafeRedirectPath(path, user) {
    if (!path || typeof path !== "string" || !user) {
        return false;
    }

    // Must be a single-leading-slash internal relative path (prevent open redirects)
    if (!path.startsWith("/") || path.startsWith("//")) {
        return false;
    }

    if (user.role === USER_ROLES.PLATFORM_ADMIN) {
        return path.startsWith("/admin") && !path.startsWith("/admin/login");
    }

    if (!user.shopId) {
        return false;
    }

    const shopPrefix = `/shops/${user.shop.slug}`;
    if (!path.startsWith(shopPrefix)) {
        return false;
    }

    if (user.role === USER_ROLES.SHOP_EMPLOYEE) {
        const subPath = path.slice(shopPrefix.length);
        const hitsOwnerOnly = OWNER_ONLY_SHOP_SEGMENTS.some(
            (segment) => subPath === segment || subPath.startsWith(`${segment}/`)
        );
        if (hitsOwnerOnly) {
            return false;
        }
    }

    return true;
}
