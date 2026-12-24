import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDashboardRoute } from "../../constants/roles";
import Loader from "../../components/common/Loader";

export default function PublicRoute() {
    const { user, isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <Loader />;
    }

    if (isAuthenticated) {
        return <Navigate to={getDashboardRoute(user)} replace />;
    }

    return <Outlet />;
}
