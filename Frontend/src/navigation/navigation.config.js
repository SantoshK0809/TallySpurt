import {
  LayoutDashboard,
  ScanLine,
  Package,
  BarChart3,
  Users,
  UserRoundPlus,
  Settings,
} from "lucide-react";

import { USER_ROLES } from "../constants/roles";

export const navigationItems = [
  {
    segment: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: [USER_ROLES.SHOP_OWNER, USER_ROLES.SHOP_EMPLOYEE],
  },
  {
    segment: "billing",
    label: "New Bill",
    icon: ScanLine,
    roles: [USER_ROLES.SHOP_OWNER, USER_ROLES.SHOP_EMPLOYEE],
  },
  {
    segment: "inventory",
    label: "Inventory",
    icon: Package,
    roles: [USER_ROLES.SHOP_OWNER, USER_ROLES.SHOP_EMPLOYEE],
  },
  {
    segment: "customers",
    label: "Customers",
    icon: Users,
    roles: [USER_ROLES.SHOP_OWNER, USER_ROLES.SHOP_EMPLOYEE],
  },
  {
    segment: "reports",
    label: "Reports",
    icon: BarChart3,
    roles: [USER_ROLES.SHOP_OWNER],
  },
  {
    segment: "employees",
    label: "Salespersons",
    icon: UserRoundPlus,
    roles: [USER_ROLES.SHOP_OWNER],
  },
  {
    segment: "settings",
    label: "Shop Settings",
    icon: Settings,
    roles: [USER_ROLES.SHOP_OWNER],
  },
];

export function getNavigationForRole(role, slug) {
  if (!role || !slug) {
    return [];
  }

  return navigationItems
    .filter((item) => item.roles.includes(role))
    .map((item) => ({
      ...item,
      // to: `/shops/${shopId}/${item.segment}`,
      to: `/shops/${slug}/${item.segment}`,
    }));
}
