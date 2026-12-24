import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { USER_ROLES, getDashboardRoute } from "../../constants/roles";
import Loader from "../../components/common/Loader";

export default function PlatformAdminProtectedRoute() {
    const { user, role, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <Loader />;
    }

    if (!isAuthenticated) {
        return (
            <Navigate to="/admin/login" state={{ from: location }} replace />
        );
    }

    if (role !== USER_ROLES.PLATFORM_ADMIN) {
        return <Navigate to={getDashboardRoute(user)} replace />;
    }

    return <Outlet />;
}
