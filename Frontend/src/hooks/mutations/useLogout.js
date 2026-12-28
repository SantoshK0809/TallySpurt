import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import authService from "../../services/authService";
import useAuth from "../useAuth";
import {
    AUTH_EVENT_STORAGE_KEY,
    USER_ROLES,
    getLoginRouteForRole,
} from "../../constants/roles";
import { AUTH_QUERY_KEY } from "../queries/useCurrentUser";

const useLogout = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { role } = useAuth();

    return useMutation({
        mutationFn: () => {
            if (role === USER_ROLES.PLATFORM_ADMIN) {
                return authService.adminLogout();
            }
            return authService.logout();
        },
        // onSettled: () => {
        //     const redirectRoute = getLoginRouteForRole(role);

        //     // Clear all server-state caches (auth + any tenant-scoped data)
        //     queryClient.clear();

        //     // Notify other open tabs (timestamp only; never stores tokens)
        //     try {
        //         window.localStorage.setItem(
        //             AUTH_EVENT_STORAGE_KEY,
        //             String(Date.now())
        //         );
        //     } catch {
        //         // Ignore storage errors (e.g., private browsing restrictions)
        //     }

        //     navigate(redirectRoute, { replace: true });
        // },
        onSuccess: () => {
            const redirectRoute = getLoginRouteForRole(role);
            console.log("Logout mutation successful");

            // Immediately clear authenticated user from the UI
            queryClient.setQueryData(AUTH_QUERY_KEY, null);
            console.log("Redirecting to:", redirectRoute);

            // Clear cached tenant-specific and other server data
            queryClient.clear();

            // Synchronize logout across browser tabs
            try {
                window.localStorage.setItem(
                    AUTH_EVENT_STORAGE_KEY,
                    String(Date.now())
                );
            } catch {
                // Ignore storage restrictions
                console.error("Could not notify other tabs:", error);
            }

            // Redirect to login
            navigate(redirectRoute, { replace: true });
        },
        onError: (error) => {
            console.error("Logout failed:", error);
        },
    });
};

export default useLogout;
