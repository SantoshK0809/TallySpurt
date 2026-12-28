import { Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { USER_ROLES, getDashboardRoute } from "../../constants/roles";
import Loader from "../../components/common/Loader";

export default function ShopProtectedRoute() {
    const { user, role, shopId, isAuthenticated, isLoading } = useAuth();
    // const { shopId: routeShopId } = useParams();
    const { slug: routeSlug } = useParams();
    const location = useLocation();

    if (isLoading) {
        return <Loader />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (role === USER_ROLES.PLATFORM_ADMIN) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    // if (!shopId) {
    //     return <Navigate to="/login" replace />;
    // }

    // if (routeShopId !== shopId) {
    //     return <Navigate to={getDashboardRoute(user)} replace />;
    // }

    const userShopSlug = user?.shop?.slug;

    if (!user?.shopId || !userShopSlug) {
        return <Navigate to="/login" replace />;
    }

    if (routeSlug !== userShopSlug) {
        return <Navigate to={getDashboardRoute(user)} replace />;
    }

    return <Outlet />;
}
