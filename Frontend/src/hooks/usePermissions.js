import { useMemo } from "react";
import useAuth from "./useAuth";
import { ROLE_PERMISSIONS } from "../config/permissions";
import { USER_ROLES } from "../constants/roles";

const usePermissions = () => {
    const { role } = useAuth();

    return useMemo(() => {
        const permissions = role ? ROLE_PERMISSIONS[role] ?? [] : [];

        return {
            permissions,
            can: (permission) => permissions.includes(permission),
            isPlatformAdmin: role === USER_ROLES.PLATFORM_ADMIN,
            isShopOwner: role === USER_ROLES.SHOP_OWNER,
            isShopEmployee: role === USER_ROLES.SHOP_EMPLOYEE,
        };
    }, [role]);
};

export default usePermissions;
