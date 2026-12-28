import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";

import SidebarHeader from "./SidebarHeader";
import SidebarUser from "./SidebarUser";
import { getNavigationForRole } from "./navigation.config";
import useAuth from "../hooks/useAuth";
import useShop from "../hooks/useShop";
import useLogout from "../hooks/mutations/useLogout";

export function AppSidebar() {
  const { user, role } = useAuth();
  // const { shop, shopId } = useShop();
  const logoutMutation = useLogout();

  // const navigation = getNavigationForRole(role, shopId);
  const { shop } = useShop();
  const navigation = getNavigationForRole(role, shop?.slug);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-sidebar md:flex">
      {/* Shop Information */}
      <div className="border-b border-border p-5">
        <SidebarHeader shop={shop} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                  ? "bg-surface text-brand shadow-sm"
                  : "text-muted-foreground hover:bg-surface/60 hover:text-foreground"
                }`
              }
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logged-in User & Logout */}
      <div className="border-t border-border p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <SidebarUser user={user} />
          </div>

          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-red-600 disabled:opacity-50"
            aria-label="Logout"
            title="Logout"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
