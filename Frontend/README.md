# TallySpurt Frontend

The `Frontend` folder contains the browser application for TallySpurt: its public marketing site, shop console, and platform-admin screens. It is a React single-page application built with Vite.

> **Current implementation status:** The shop console is primarily a front-end prototype. Inventory, bills, and customers are managed in browser `localStorage`; they are not currently synchronized with the backend. The login screens use temporary client-side responses, and the route tree does not yet enforce authentication or roles. See [Current integration gaps](#current-integration-gaps) before treating this as production-ready.

## Technology

- React 19 and React DOM
- Vite 8 for the development server and production bundling
- React Router 7 for browser-side routing
- Tailwind CSS 4, with the Vite plugin and `tw-animate-css`
- Axios, configured as a shared API client
- Recharts for dashboard and report charts
- Lucide React for icons
- Sonner for toast notifications

## Run it locally

Run these commands from this `Frontend` directory:

```bash
npm install
npm run dev
```

Vite prints the local URL when the development server starts. Other available scripts:

```bash
npm run build    # Create the production bundle in dist/
npm run preview  # Serve the production bundle locally
npm run lint     # Run Oxlint
```

The Axios client reads `VITE_API_BASE_URL` as its base URL and sends credentials (`withCredentials: true`). Set that variable in a local Vite environment file if/when API-backed features are connected. Vite exposes `VITE_` variables to browser code, so do not put secrets in them.

## How the application is wired

### Startup

1. `index.html` provides the `#root` mount point and loads `src/main.jsx`.
2. `src/main.jsx` mounts the React tree under `StrictMode`.
3. `StoreProvider` wraps the router, making the client-side shop store available to pages.
4. `RouterProvider` renders the router exported from `src/app/routes/Routes.jsx`.
5. Sonner's `Toaster` is mounted next to the router for app-wide toast messages.
6. `src/index.css` loads Tailwind and defines the app's color tokens, typography, and shared card utility.

In short:

```text
index.html
  └── src/main.jsx
        ├── StoreProvider
        │     └── RouterProvider (src/app/routes/Routes.jsx)
        └── Toaster
```

### Routes and layouts

The active route configuration is `src/app/routes/Routes.jsx`. It defines three areas:

| URL | Screen | Layout |
| --- | --- | --- |
| `/` | Public landing page | Standalone |
| `/login` | Shop sign-in | Standalone |
| `/admin/login` | Platform-admin sign-in | Standalone |
| `/admin` | Redirects to `/admin/dashboard` | `AdminLayout` |
| `/admin/dashboard` | Platform-admin dashboard | `AdminLayout` |
| `/admin/shops` | Shop listing | `AdminLayout` |
| `/admin/shops/create` | Create shop | `AdminLayout` |
| `/admin/shops/:shopId` | Shop details | `AdminLayout` |
| `/admin/settings` | Platform-admin settings | `AdminLayout` |
| `/dashboard` | Shop dashboard | `DashboardLayout` |
| `/billing` | Create a bill / checkout | `DashboardLayout` |
| `/inventory` | Inventory list and editing | `DashboardLayout` |
| `/reports` | Sales reports and CSV export | `DashboardLayout` |
| `/customers` | Customer list and adding customers | `DashboardLayout` |
| `/employees` | Salesperson list | `DashboardLayout` |
| `/shop-settings` | Shop settings | `DashboardLayout` |

`DashboardLayout` supplies the shop's desktop and mobile navigation around the nested page outlet. `AdminLayout` provides a separate platform-admin sidebar/header and its own outlet. The landing page composes its marketing sections directly rather than using either console layout.

The route tree currently has no catch-all/404 route. `Signup.jsx` exists but is not routed. `ProtectedRoute.jsx` and `RoleRoute.jsx` are empty files, and no active route uses them.

### Shop data and persistence

The current working store is in `src/lib/`:

- `Store.jsx` implements `StoreProvider` and holds `inventory`, `customers`, and `bills` in React state.
- `storeContext.jsx` creates the React context; `useStore.jsx` exposes it to pages and throws if used outside the provider.
- `storeHelpers.jsx` defines sample inventory/customers, generates sample bills, loads/saves state, and formats Indian rupee amounts.
- Store state is persisted in browser `localStorage` under the key `vanya-boutique-state-v1`. On startup, the provider loads saved state; otherwise it initializes sample data. Changes are written back to local storage.
- The store exposes actions for adding bills, updating/removing inventory, adding customers, and looking up inventory by SKU. Adding a bill also decreases the stored stock quantities.

The data path for the shop console is therefore:

```text
Page → useStore() → StoreProvider state → localStorage
```

The dashboard and reports derive their totals/charts from this same state. Billing creates a bill in the store, updates stock, and displays a printable receipt. Inventory and customer pages also read/write the store directly. This data is local to the current browser and is not shared with another device or account.

### Feature areas

- **Public landing site (`src/landing/`)**: marketing page composed of navigation, hero, feature, workflow, module, FAQ, call-to-action, and footer sections. `src/data/landingData.js` holds landing-page content.
- **Authentication (`src/features/auth/`)**: shop login screen. Its current login behavior is a temporary client-side implementation, not a backend session.
- **Shop dashboard (`src/features/dashboard/`)**: KPIs, 14-day revenue chart, low-stock alerts, and recent bills. `useDashboardData.js` calculates values from the local store.
- **Billing (`src/features/billing/`)**: SKU-based item entry, cart quantity controls, customer/salesperson details, discounts, payment selection, bill completion, and receipt printing.
- **Inventory (`src/features/inventory/`)**: search/category filtering, add/edit/delete UI, and stock-status indicators. The page currently saves changes to the local store.
- **Customers (`src/features/customers/`)**: searchable customer cards, add-customer UI, and spend totals calculated from local bills.
- **Reports (`src/features/reports/`)**: daily/monthly revenue and bill summaries, top-selling items, period breakdown, and CSV export using local bills.
- **Employees (`src/features/employees/`)**: salesperson screens and UI components. The associated hook and API service files are currently empty.
- **Shop settings (`src/features/shop-settings/`)**: profile, contact, billing, invoice, and logo settings UI. Its hook and API service files are currently empty.
- **Platform admin (`src/features/platform-admin/`)**: admin dashboard, shop management screens, and settings. The admin login currently returns a temporary successful response in the browser.
- **Clothing module (`src/shop-modules/clothing/`)**: clothing-specific module registry and configuration, including product fields.

### Shared code and styling

- `src/components/common/` contains reusable UI such as page headers, loaders, empty states, and confirmation dialogs.
- `src/navigation/` contains shop sidebar pieces and navigation configuration.
- `src/hooks/` is intended for shared auth, shop, and permission hooks; these files are currently empty.
- `src/config/` is intended for app constants and permissions; these files are currently empty.
- `src/context/` contains placeholder auth and shop contexts; both files are currently empty.
- `src/utils/` contains date and invoice utility file placeholders; both are currently empty.
- `src/assets/` contains images and the original React/Vite starter assets.
- `public/` contains the logo, favicon, and icon asset served as-is.
- `src/App.css`, `src/app/App.jsx`, `src/app/providers/AppProviders.jsx`, `src/app/routes/AppRoutes.jsx`, and `src/components/sidebar/AppSidebar.jsx` are not part of the active startup path. Some are legacy or empty scaffolding; the router actually used by `main.jsx` is `src/app/routes/Routes.jsx`.

## Current integration gaps

These are observations about the checked-in frontend, not assumptions about future plans:

1. **Authentication is not connected to the backend.** The shop and platform-admin login screens currently use temporary local responses. The admin screen's comments describe a future API endpoint, but it does not call it.
2. **Routes are not protected.** Shop and admin pages can be visited directly by URL; there are no active authentication or role guards. A role check in a UI is not a substitute for backend authorization.
3. **Business data is browser-local.** Inventory, bills, and customers use `localStorage`, not backend endpoints. Clearing browser storage removes this local data. The store key and sample records still use the name `vanya-boutique`.
4. **API integration is not yet in use by these features.** `src/lib/api.js` creates an Axios instance from `VITE_API_BASE_URL`, but the feature API/service files inspected are empty and the active shop pages use `useStore`.
5. **Several structures are placeholders.** Auth/shop contexts, shared auth/shop/permission hooks, route guard files, feature hooks/services for employees, inventory, reports, and shop settings, and some utility/config files are empty.
6. **Some screens are not linked by the active routes.** For example, `Signup.jsx` is not mounted. There is also no current catch-all route for unknown URLs.

Before using this as a multi-user production application, connect login and feature operations to the backend, implement session handling and protected routes, and enforce permissions on the server.

## Complete frontend folder structure

The tree below includes project-owned files and folders, including empty placeholders. It intentionally excludes generated dependencies (`node_modules/`), build output (`dist/`), and Git metadata.

```text
Frontend/
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
├── public/
│   ├── TallySpurt_logo.png
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── App.css
    ├── index.css
    ├── main.jsx
    ├── app/
    │   ├── App.jsx
    │   ├── providers/
    │   │   └── AppProviders.jsx
    │   └── routes/
    │       ├── AppRoutes.jsx
    │       ├── ProtectedRoute.jsx
    │       ├── RoleRoute.jsx
    │       └── Routes.jsx
    ├── assets/
    │   ├── hero.png
    │   ├── react.svg
    │   ├── vite.svg
    │   └── landing/
    │       └── TallySpurt_dashboard.png
    ├── components/
    │   ├── common/
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── Loader.jsx
    │   │   └── PageHeader.jsx
    │   └── sidebar/
    │       └── AppSidebar.jsx
    ├── config/
    │   ├── constants.js
    │   └── permissions.js
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ShopContext.jsx
    ├── data/
    │   └── landingData.js
    ├── features/
    │   ├── auth/
    │   │   └── pages/
    │   │       └── Login.jsx
    │   ├── billing/
    │   │   ├── components/
    │   │   │   ├── BillingEmptyState.jsx
    │   │   │   ├── BillingField.jsx
    │   │   │   ├── BillingHeader.jsx
    │   │   │   ├── BillingItemRow.jsx
    │   │   │   ├── BillingItemsTable.jsx
    │   │   │   ├── CustomerSalesDetails.jsx
    │   │   │   ├── DiscountSelector.jsx
    │   │   │   ├── OrderSummary.jsx
    │   │   │   ├── PaymentMethodSelector.jsx
    │   │   │   ├── Receipt.jsx
    │   │   │   └── SKUScanner.jsx
    │   │   └── pages/
    │   │       └── Billing.jsx
    │   ├── customers/
    │   │   └── pages/
    │   │       └── Customers.jsx
    │   ├── dashboard/
    │   │   ├── components/
    │   │   │   ├── DashboardHeader.jsx
    │   │   │   ├── DashboardStats.jsx
    │   │   │   ├── LowStockAlerts.jsx
    │   │   │   ├── RecentBills.jsx
    │   │   │   ├── SalesChart.jsx
    │   │   │   └── StatCard.jsx
    │   │   ├── hooks/
    │   │   │   └── useDashboardData.js
    │   │   └── pages/
    │   │       └── Dashboard.jsx
    │   ├── employees/
    │   │   ├── components/
    │   │   │   ├── CreateSalespersonModal.jsx
    │   │   │   ├── SalespersonCard.jsx
    │   │   │   ├── SalespersonForm.jsx
    │   │   │   ├── SalespersonHeader.jsx
    │   │   │   ├── SalespersonList.jsx
    │   │   │   └── SalespersonStats.jsx
    │   │   ├── hooks/
    │   │   │   └── useEmployees.js
    │   │   ├── pages/
    │   │   │   ├── CreateSalesperson.jsx
    │   │   │   └── Salespersons.jsx
    │   │   └── services/
    │   │       └── employeeApi.js
    │   ├── inventory/
    │   │   ├── components/
    │   │   │   ├── InventoryField.jsx
    │   │   │   ├── InventoryHeader.jsx
    │   │   │   ├── InventoryStatusBadge.jsx
    │   │   │   ├── InventoryTable.jsx
    │   │   │   ├── InventoryTableRow.jsx
    │   │   │   ├── InventoryToolbar.jsx
    │   │   │   └── ItemDialog.jsx
    │   │   ├── hooks/
    │   │   │   └── useInventory.js
    │   │   ├── pages/
    │   │   │   └── Inventory.jsx
    │   │   └── services/
    │   │       └── inventoryService.js
    │   ├── platform-admin/
    │   │   ├── components/
    │   │   │   ├── AdminHeader.jsx
    │   │   │   ├── AdminLayout.jsx
    │   │   │   └── AdminSidebar.jsx
    │   │   └── pages/
    │   │       ├── AdminDashboard.jsx
    │   │       ├── AdminLogin.jsx
    │   │       ├── AdminSettings.jsx
    │   │       ├── CreateShop.jsx
    │   │       ├── ShopDetails.jsx
    │   │       └── Shops.jsx
    │   ├── reports/
    │   │   ├── components/
    │   │   │   ├── PeriodBreakdown.jsx
    │   │   │   ├── ReportKPI.jsx
    │   │   │   ├── ReportKPIGrid.jsx
    │   │   │   ├── ReportsHeader.jsx
    │   │   │   ├── RevenueChart.jsx
    │   │   │   └── TopSellingItems.jsx
    │   │   ├── hooks/
    │   │   │   └── useReports.js
    │   │   ├── pages/
    │   │   │   └── Reports.jsx
    │   │   └── services/
    │   │       └── reportsService.js
    │   └── shop-settings/
    │       ├── components/
    │       │   ├── BillingSettings.jsx
    │       │   ├── ContactSettings.jsx
    │       │   ├── InvoiceSettings.jsx
    │       │   ├── ShopLogoUpload.jsx
    │       │   └── ShopProfileSettings.jsx
    │       ├── hooks/
    │       │   └── useShopSettings.js
    │       ├── pages/
    │       │   └── ShopSettings.jsx
    │       └── services/
    │           └── shopSettingsApi.js
    ├── hooks/
    │   ├── useAuth.js
    │   ├── usePermissions.js
    │   └── useShop.js
    ├── landing/
    │   ├── components/
    │   │   ├── CTA.jsx
    │   │   ├── DashboardPreview.jsx
    │   │   ├── FAQ.jsx
    │   │   ├── Features.jsx
    │   │   ├── Footer.jsx
    │   │   ├── Hero.jsx
    │   │   ├── Modules.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── Testimonials.jsx
    │   │   ├── TrustedStores.jsx
    │   │   ├── WhyChooseUs.jsx
    │   │   └── Workflow.jsx
    │   └── pages/
    │       └── Landing.jsx
    ├── layouts/
    │   ├── AuthLayout.jsx
    │   ├── DashboardLayout.jsx
    │   └── PublicLayout.jsx
    ├── lib/
    │   ├── api.js
    │   ├── storage.js
    │   ├── Store.jsx
    │   ├── storeContext.jsx
    │   ├── storeHelpers.jsx
    │   └── useStore.jsx
    ├── navigation/
    │   ├── MobileSidebar.jsx
    │   ├── navigation.config.js
    │   ├── Sidebar.jsx
    │   ├── SidebarHeader.jsx
    │   └── SidebarUser.jsx
    ├── pages/
    │   └── Signup.jsx
    ├── shop-modules/
    │   └── clothing/
    │       ├── registry.js
    │       └── config/
    │           ├── clothing.config.js
    │           └── productFields.js
    └── utils/
        ├── date.js
        └── invoice.js
```
