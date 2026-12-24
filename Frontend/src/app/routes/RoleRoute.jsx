import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDashboardRoute } from "../../constants/roles";
import Loader from "../../components/common/Loader";

export default function RoleRoute({ allowedRoles = [] }) {
    const { user, role, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <Loader />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!allowedRoles.includes(role)) {
        return <Navigate to={getDashboardRoute(user)} replace />;
    }

    return <Outlet />;
}
