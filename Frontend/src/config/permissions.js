import { USER_ROLES } from "../constants/roles";

export const PERMISSIONS = Object.freeze({
    ADMIN_ACCESS: "admin:access",
    ADMIN_MANAGE_SHOPS: "admin:manage_shops",
    SHOP_VIEW_DASHBOARD: "shop:view_dashboard",
    SHOP_BILLING: "shop:billing",
    SHOP_INVENTORY: "shop:inventory",
    SHOP_CUSTOMERS: "shop:customers",
    SHOP_REPORTS: "shop:reports",
    SHOP_MANAGE_EMPLOYEES: "shop:manage_employees",
    SHOP_MANAGE_SETTINGS: "shop:manage_settings",
});

export const ROLE_PERMISSIONS = Object.freeze({
    [USER_ROLES.PLATFORM_ADMIN]: [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.ADMIN_MANAGE_SHOPS,
    ],
    [USER_ROLES.SHOP_OWNER]: [
        PERMISSIONS.SHOP_VIEW_DASHBOARD,
        PERMISSIONS.SHOP_BILLING,
        PERMISSIONS.SHOP_INVENTORY,
        PERMISSIONS.SHOP_CUSTOMERS,
        PERMISSIONS.SHOP_REPORTS,
        PERMISSIONS.SHOP_MANAGE_EMPLOYEES,
        PERMISSIONS.SHOP_MANAGE_SETTINGS,
    ],
    [USER_ROLES.SHOP_EMPLOYEE]: [
        PERMISSIONS.SHOP_VIEW_DASHBOARD,
        PERMISSIONS.SHOP_BILLING,
        PERMISSIONS.SHOP_INVENTORY,
        PERMISSIONS.SHOP_CUSTOMERS,
    ],
});
