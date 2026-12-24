import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";

import authService from "../../services/authService";
import { getDashboardRoute, isSafeRedirectPath } from "../../constants/roles";
import { AUTH_QUERY_KEY } from "../queries/useCurrentUser";

const useAdminLogin = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const location = useLocation();

    return useMutation({
        mutationFn: authService.adminLogin,
        onSuccess: (user) => {
            if (!user) {
                return;
            }

            queryClient.setQueryData(AUTH_QUERY_KEY, user);

            const fromPath = location.state?.from?.pathname;
            const target = isSafeRedirectPath(fromPath, user)
                ? fromPath
                : getDashboardRoute(user);

            navigate(target, { replace: true });
        },
    });
};

export default useAdminLogin;
