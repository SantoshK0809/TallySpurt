import { useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AuthContext } from "./authContextInstance";
import useCurrentUser, { AUTH_QUERY_KEY } from "../hooks/queries/useCurrentUser";
import { setUnauthorizedHandler } from "../lib/api";
import { AUTH_EVENT_STORAGE_KEY } from "../constants/roles";

export function AuthProvider({ children }) {
    const queryClient = useQueryClient();
    const {
        data: user = null,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useCurrentUser();

    // Clear auth session when any protected non-auth API call returns 401
    useEffect(() => {
        return setUnauthorizedHandler(() => {
            queryClient.setQueryData(AUTH_QUERY_KEY, null);
        });
    }, [queryClient]);

    // Synchronize explicit logout across browser tabs (no tokens stored in localStorage)
    useEffect(() => {
        const handleStorage = (event) => {
            if (event.key === AUTH_EVENT_STORAGE_KEY) {
                queryClient.clear();
                queryClient.setQueryData(AUTH_QUERY_KEY, null);
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, [queryClient]);

    const value = useMemo(
        () => ({
            user,
            role: user?.role ?? null,
            accountType: user?.accountType ?? null,
            shopId: user?.shopId ?? null,
            slug: user?.shop?.slug,
            isAuthenticated: Boolean(user),
            isLoading,
            isFetching,
            isError,
            authError: isError ? error : null,
            refetchSession: refetch,
        }),
        [user, isLoading, isFetching, isError, error, refetch]
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}
