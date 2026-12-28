import { createBrowserRouter, Navigate } from "react-router-dom";

// Route guards
import PublicRoute from "./PublicRoute.jsx";
import PlatformAdminProtectedRoute from "./PlatformAdminProtectedRoute.jsx";
import ShopProtectedRoute from "./ShopProtectedRoute.jsx";
import RoleRoute from "./RoleRoute.jsx";
import { USER_ROLES } from "../../constants/roles.js";

// Public pages
import Landing from "../../landing/pages/Landing.jsx";
import Login from "../../features/auth/pages/Login.jsx";

// Shop application
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import Dashboard from "../../features/dashboard/pages/Dashboard.jsx";
import Billing from "../../features/billing/pages/Billing.jsx";
import Reports from "../../features/reports/pages/Reports.jsx";
import Inventory from "../../features/inventory/pages/Inventory.jsx";
import Customers from "../../features/customers/pages/Customers.jsx";
import Salespersons from "../../features/employees/pages/Salespersons.jsx";
import ShopSettings from "../../features/shop-settings/pages/ShopSettings.jsx";

// Platform Admin
import AdminLayout from "../../features/platform-admin/components/AdminLayout.jsx";
import AdminLogin from "../../features/platform-admin/pages/AdminLogin.jsx";
import AdminDashboard from "../../features/platform-admin/pages/AdminDashboard.jsx";
import Shops from "../../features/platform-admin/pages/Shops.jsx";
import CreateShop from "../../features/platform-admin/pages/CreateShop.jsx";
import ShopDetails from "../../features/platform-admin/pages/ShopDetails.jsx";
import AdminSettings from "../../features/platform-admin/pages/AdminSettings.jsx";

const router = createBrowserRouter([
    // Public landing page (always accessible)
    {
        path: "/",
        element: <Landing />,
    },

    // Public auth routes (redirect away if already signed in)
    {
        element: <PublicRoute />,
        children: [
            {
                path: "/login",
                element: <Login />,
            },
            {
                path: "/admin/login",
                element: <AdminLogin />,
            },
        ],
    },

    // Platform Admin Application
    {
        path: "/admin",
        element: <PlatformAdminProtectedRoute />,
        children: [
            {
                element: <AdminLayout />,
                children: [
                    {
                        index: true,
                        element: <Navigate to="dashboard" replace />,
                    },
                    {
                        path: "dashboard",
                        element: <AdminDashboard />,
                    },
                    {
                        path: "shops",
                        element: <Shops />,
                    },
                    {
                        path: "shops/create",
                        element: <CreateShop />,
                    },
                    {
                        path: "shops/:shopId",
                        element: <ShopDetails />,
                    },
                    {
                        path: "settings",
                        element: <AdminSettings />,
                    },
                ],
            },
        ],
    },

    // Shop Application (strictly scoped to authenticated user's shop slug)
    {
        path: "/shops/:slug",
        element: <ShopProtectedRoute />,
        children: [
            {
                element: <DashboardLayout />,
                children: [
                    {
                        index: true,
                        element: <Navigate to="dashboard" replace />,
                    },
                    {
                        path: "dashboard",
                        element: <Dashboard />,
                    },
                    {
                        path: "billing",
                        element: <Billing />,
                    },
                    {
                        path: "inventory",
                        element: <Inventory />,
                    },
                    {
                        path: "customers",
                        element: <Customers />,
                    },
                    // Owner-only routes
                    {
                        element: (
                            <RoleRoute allowedRoles={[USER_ROLES.SHOP_OWNER]} />
                        ),
                        children: [
                            {
                                path: "reports",
                                element: <Reports />,
                            },
                            {
                                path: "employees",
                                element: <Salespersons />,
                            },
                            {
                                path: "settings",
                                element: <ShopSettings />,
                            },
                        ],
                    },
                ],
            },
        ],
    },

    // Catch-all fallback
    {
        path: "*",
        element: <Navigate to="/" replace />,
    },
]);

export default router;
