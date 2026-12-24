import { useQuery } from "@tanstack/react-query";
import authService from "../../services/authService";

export const AUTH_QUERY_KEY = ["auth", "me"];

const useCurrentUser = () => {
    return useQuery({
        queryKey: AUTH_QUERY_KEY,
        queryFn: authService.getCurrentUser,
        retry: false,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: true,
    });
};

export default useCurrentUser;
