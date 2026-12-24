# TallySpurt — Technical Reference & Agent Guide (`AGENT.md`)

> **Single Source of Truth for AI Coding Agents and Developers.**
>
> This document reflects the **actual verified state** of the TallySpurt codebase (initial audit: 2026-12-24; **updated 2026-12-24 after centralized authentication implementation**). Every claim, file path, symbol, enum, route, and API contract is grounded in inspected source files. **Planned architecture** is strictly separated from **current implementation**.
>
> If something could not be verified directly from repository files, it is explicitly marked: `Status: Not verified in the current codebase.`

---

## 1. Project Overview

**TallySpurt** is a multi-tenant retail management SaaS application built as a two-folder monorepo containing `Frontend/` (React + Vite SPA) and `Backend/` (Node.js + Express 5 + PostgreSQL + Prisma 7 REST API).

- **Current product focus in UI:** Clothing retail (landing copy, mock store `"Vanya Boutique"` / `"Rubab Mens Wear"`, and empty placeholder directory `Frontend/src/shop-modules/clothing/`).
- **Target product scope:** Multi-category retail management SaaS supporting 10 retail verticals plus `OTHER` (defined in Prisma enum `BusinessCategory`).
- **Onboarding model:** Controlled / invite-only onboarding (no public self-signup). Platform admins create shops and their single initial shop owner; shop owners create employee accounts for their own shop.
- **Database/runtime verification:** Whether PostgreSQL, Redis, or SMTP services are running, and whether Prisma migrations/seed have been executed against the configured database, is `Status: Not verified in the current codebase.`

---

## 2. Business Requirements

### Supported Business Categories (Verified in `Backend/prisma/schema.prisma`)
`BusinessCategory` enum values:
- `CLOTHING`
- `GROCERY`
- `AGRICULTURE`
- `FOOTWEAR`
- `ELECTRONICS`
- `FURNITURE`
- `PHARMACY`
- `HARDWARE`
- `STATIONERY`
- `GENERAL_STORE`
- `OTHER`

> Note: In `Frontend/src/features/platform-admin/pages/CreateShop.jsx`, only `clothing` is enabled in the UI selector; `grocery`, `electronics`, and `general` are present with `disabled: true`.

### Primary User Categories
1. **Platform Admin** (`PlatformAdmin` model; no `shopId`) — manages the SaaS platform, creates shops and initial owners, views/manages shop statuses and settings.
2. **Shop Owner** (`User` model, `UserRole.SHOP_OWNER`, requires `shopId`; enforced maximum of **one owner per shop** via PostgreSQL partial unique index) — manages a single shop, its employees, settings, reports, billing, inventory, and customers.
3. **Shop Employee** (`User` model, `UserRole.SHOP_EMPLOYEE`, requires `shopId`) — accesses operational features within their assigned shop (intended: dashboard, billing, inventory, customers; restricted from reports, employee management, and shop settings per `Frontend/src/navigation/navigation.config.js`).

### Shop Lifecycle & Demo Model
- **Shop types (`ShopType`):** `DEMO` (default) and `PERMANENT`.
  - `Backend/src/services/shop.service.js` sets a **30-day trial** (`demoStartedAt = now`, `demoExpiresAt = now + 30 days`) for `DEMO` shops, and `null` for `PERMANENT` shops.
- **Shop statuses (`ShopStatus`):** `ACTIVE` (default), `SUSPENDED`, `EXPIRED`, `ARCHIVED`.
- **Subscription plans/payments:** Planned business model. No subscription, plan, or payment Prisma models or routes exist yet.

### Multi-Tenant Isolation Requirement
- Strict tenant isolation: shop users (`SHOP_OWNER` and `SHOP_EMPLOYEE`) may only access resources belonging to their authenticated `shopId`.
- Backend authorization must always derive `shopId`, `role`, and `platformAdminId` from verified server-side authentication state and database records—never from request body/params alone.

---

## 3. Technology Stack

Technologies verified from `Frontend/package.json`, `Backend/package.json`, and source imports.

### Frontend (`Frontend/package.json`)
| Technology | Package & Version | Status | Notes |
| --- | --- | --- | --- |
| React | `react` `^19.2.7`, `react-dom` `^19.2.7` | **Implemented** | Mounted in `Frontend/src/main.jsx` |
| Vite | `vite` `^8.1.0`, `@vitejs/plugin-react` `^6.0.2` | **Implemented** | `Frontend/vite.config.js` (no dev proxy configured) |
| Language | JavaScript / JSX (`"type": "module"`) | **Implemented** | No TypeScript (`@types/react` & `@types/react-dom` present in `devDependencies` only) |
| Tailwind CSS | `tailwindcss` `^4.3.1`, `@tailwindcss/vite` `^4.3.1`, `tw-animate-css` `^1.4.0` | **Implemented** | Loaded via Vite plugin |
| React Router DOM | `react-router-dom` `^7.18.0` | **Partially Implemented** | `createBrowserRouter` in `Frontend/src/app/routes/Routes.jsx` (references undefined guard components) |
| TanStack Query | `@tanstack/react-query` `^5.108.8` | **Partially Implemented** | `QueryClientProvider` mounted in `main.jsx`; `queryClient` configured in `src/lib/queryClient.js`; `useLogin` & `useCurrentUser` hooks exist but are unused |
| TanStack Query Devtools | `@tanstack/react-query-devtools` `^5.108.8` | **Installed, Unused** | Not imported anywhere in `src/` |
| Axios | `axios` `^1.18.1` | **Partially Implemented** | Configured in `Frontend/src/lib/api.js` (unused); `Frontend/src/api/axiosInstance.js` (imported by `authService.js`) is **empty** |
| Context API | React `createContext` | **Partially Implemented** | Used only for mock `StoreProvider` (`src/lib/Store.jsx`); `src/context/AuthContext.jsx` and `src/context/ShopContext.jsx` are **empty** |
| Sonner | `sonner` `^2.0.7` | **Implemented** | `<Toaster position="top-right" />` mounted in `main.jsx`; used across pages |
| Lucide Icons | `lucide-react` `^1.21.0` | **Implemented** | Used throughout UI |
| Recharts | `recharts` `^3.9.0` | **Implemented** | Used in dashboard/reports charts with local mock data |
| Linter | `oxlint` `^1.69.0` | **Implemented** | `npm run lint` in `Frontend/` |

### Backend (`Backend/package.json`)
| Technology | Package & Version | Status | Notes |
| --- | --- | --- | --- |
| Node.js | CommonJS (`"type": "commonjs"`) | **Implemented** | Entry: `src/server.js` (`dev`: `nodemon src/server.js`, `start`: `node src/server.js`) |
| Express.js | `express` `^5.2.1` | **Implemented (with startup bug)** | `app.js` calls `cookieParser()` without importing it |
| PostgreSQL driver | `pg` `^8.22.0` | **Implemented** | Used via `@prisma/adapter-pg` in `src/config/database.js` |
| Prisma ORM | `@prisma/client` `^7.9.0`, `prisma` `^7.9.0`, `@prisma/adapter-pg` `^7.9.0` | **Implemented** | Prisma 7 config in `Backend/prisma.config.ts`; schema in `Backend/prisma/schema.prisma` |
| JWT | `jsonwebtoken` `^9.0.3` | **Implemented (inconsistent)** | `src/utils/jwt.js` signs with `subject: id`; `authenticate.middleware.js` reads `decoded.userId` |
| bcrypt | `bcrypt` `^6.0.0` | **Implemented** | `SALT_ROUNDS = 12` in `src/utils/password.js` and `prisma/seed.js` |
| Cookie parser | `cookie-parser` `^1.4.7` | **Installed, Not Imported** | Called in `app.js:12` without `require("cookie-parser")` |
| CORS | `cors` `^2.8.6` | **Partially Implemented** | `app.use(cors())` in `app.js:11` lacks `origin` and `credentials: true` |
| dotenv | `dotenv` `^17.4.2` | **Implemented** | Loaded in `server.js`, `config/env.js`, `config/database.js`, `prisma/seed.js`, `prisma.config.ts` |
| Zod | `zod` `^4.6.7` | **Partially Implemented** | Used only in `src/config/env.js`; `src/middleware/validate.middleware.js` is **empty** |
| http-status-codes | `http-status-codes` `^2.3.0` | **Implemented** | Used in controllers, services, and newer auth middlewares |
| Nodemailer | `nodemailer` `^11.1.0` | **Partially Implemented** | Configured in `src/config/mail.js` and `src/services/email.service.js`; not wired into active routes |
| Redis / BullMQ | `ioredis` `^6.2.0`, `bullmq` `^6.9.1` | **Partially Implemented** | `src/config/redis.js`, `src/queues/email.queue.js`, `src/workers/email.worker.js`; worker never started; queue call commented out |
| Cloudinary | *Not in `package.json`* | **Not Installed / Stub** | `src/config/cloudinary.js` imports `"cloudinary"` which is missing from `Backend/package.json` |
| Testing | *None* | **Not Implemented** | `"test"` script exits with error |
| Subscriptions / Billing | *None* | **Planned** | No backend models, routes, or packages |

### Environment Variables Referenced in Code
- **Frontend:** `VITE_API_BASE_URL` (referenced in `Frontend/src/lib/api.js`). **Note:** No `Frontend/.env` or `.env.example` exists in the repo.
- **Backend (keys present in `Backend/.env`; values intentionally omitted):**
  `NODE_ENV`, `PORT`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `COOKIE_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `DATABASE_URL`, `PLATFORM_ADMIN_NAME`, `PLATFORM_ADMIN_EMAIL`, `PLATFORM_ADMIN_PASSWORD`, `SMTP_USER`, `SMTP_PASS`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `REDIS_URL`, `REDIS_TOKEN`.
- **Backend env discrepancies:**
  - `src/services/email.service.js` reads `FRONTEND_URL` (missing from `Backend/.env` and `src/config/env.js`) and optional `SMTP_FROM` (missing from `Backend/.env`, falls back to `SMTP_USER`).
  - `src/config/env.js` validates `CLIENT_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `COOKIE_SECRET` (unused anywhere), `PORT` (default `5000`), `NODE_ENV`, and optional `CLOUDINARY_*`, but does **not** validate `DATABASE_URL`, `REDIS_URL`, or `SMTP_*`.
  - `MONGODB_URI` is a leftover from an earlier template (`env.js` still exposes `mongodbUri: data.MONGODB_URI`, which is `undefined`).

---

## 4. Overall Folder Structure

```text
TallySpurt/
├── AGENT.md                           # This file
├── Backend/
│   ├── .env                           # Local env vars (do not commit secrets)
│   ├── .gitignore
│   ├── app.js                         # Express app factory (middleware + route mounting)
│   ├── package.json
│   ├── prisma.config.ts               # Prisma 7 CLI configuration
│   ├── prisma/
│   │   ├── schema.prisma              # PlatformAdmin, Shop, User + 4 enums
│   │   ├── seed.js                    # Seeds initial PlatformAdmin from env vars
│   │   └── migrations/
│   │       ├── migration_lock.toml
│   │       ├── 20260721125609_create_platform_admin/migration.sql
│   │       └── 20261218133658_create_shop_and_user/migration.sql  # Includes partial unique index
│   └── src/
│       ├── server.js                  # HTTP server entry point
│       ├── config/                    # database.js, env.js, mail.js, redis.js, cloudinary.js
│       ├── constants/                 # auth.constants.js, index.js, roles.js
│       ├── controllers/               # auth.controllers.js
│       ├── middleware/                # asyncHandler, authenticate, authorize, error,
│       │                              # isPlatformAdminAuthenticated, isShopUserAuthenticated,
│       │                              # notFound, validate (empty)
│       ├── queues/                    # email.queue.js (BullMQ)
│       ├── routes/                    # auth.routes.js
│       ├── services/                  # authService.js, email.service.js, shop.service.js, user.service.js
│       ├── utils/                     # ApiError.js, ApiResponse.js, jwt.js, otp.js, password.js
│       └── workers/                   # email.worker.js (BullMQ worker; not wired to startup)
└── Frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .oxlintrc.json
    ├── public/                        # favicon.svg, icons.svg, TallySpurt_logo.png
    └── src/
        ├── main.jsx                   # App root (QueryClientProvider + StoreProvider + RouterProvider + Toaster)
        ├── index.css / App.css
        ├── api/                       # axiosInstance.js (EMPTY)
        ├── app/
        │   ├── App.jsx                # Unused legacy file
        │   ├── providers/             # AppProviders.jsx (EMPTY)
        │   └── routes/                # Routes.jsx, ProtectedRoute.jsx (snippet),
        │                              # RoleRoute.jsx (EMPTY), AppRoutes.jsx (EMPTY)
        ├── assets/                    # hero.png, react.svg, vite.svg, landing/TallySpurt_dashboard.png
        ├── components/
        │   ├── common/                # ConfirmDialog, EmptyState, Loader, PageHeader
        │   └── sidebar/               # AppSidebar.jsx (legacy/unused duplicate)
        ├── config/                    # constants.js (EMPTY), permissions.js (EMPTY)
        ├── constants/                 # roles.js (USER_ROLES, ROLE_DASHBOARDS)
        ├── context/                   # AuthContext.jsx (EMPTY), ShopContext.jsx (EMPTY)
        ├── data/                      # landingData.js
        ├── features/
        │   ├── auth/pages/Login.jsx
        │   ├── billing/               # pages/Billing.jsx + 11 components (Receipt.jsx EMPTY)
        │   ├── customers/pages/Customers.jsx
        │   ├── dashboard/             # pages/Dashboard.jsx, hooks/useDashboardData.js + 6 components
        │   ├── employees/             # Salespersons.jsx, CreateSalesperson.jsx (stub), components/hooks/services (4 EMPTY)
        │   ├── inventory/             # pages/Inventory.jsx + 7 components/hooks/services (4 EMPTY)
        │   ├── platform-admin/        # AdminLayout/Sidebar/Header + AdminDashboard/Login/Settings/Shops/CreateShop/ShopDetails
        │   ├── reports/               # pages/Reports.jsx + 6 components, hooks/services (2 EMPTY)
        │   └── shop-settings/         # pages/ShopSettings.jsx + 5 components, hooks/services (2 EMPTY)
        ├── hooks/
        │   ├── useAuth.js (EMPTY), useShop.js (EMPTY), usePermissions.js (EMPTY)
        │   ├── mutations/useLogin.js
        │   └── queries/useCurrentUser.js
        ├── landing/                   # Landing.jsx + 12 marketing components
        ├── layouts/                   # DashboardLayout.jsx, AuthLayout.jsx (stub), PublicLayout.jsx (stub)
        ├── lib/                       # api.js, queryClient.js, Store.jsx, storeContext.jsx,
        │                              # storeHelpers.jsx, useStore.jsx, storage.js (EMPTY)
        ├── navigation/                # navigation.config.js, Sidebar.jsx, MobileSidebar.jsx,
        │                              # SidebarHeader.jsx, SidebarUser.jsx
        ├── pages/Signup.jsx           # Entirely commented out
        ├── services/authService.js
        ├── shop-modules/clothing/     # config/clothing.config.js, productFields.js, registry.js (ALL EMPTY)
        └── utils/                     # date.js (EMPTY), invoice.js (EMPTY)
```

---

## 5. Frontend Architecture

### A. Entry Point & Providers
- **Entry point:** `Frontend/src/main.jsx` — renders:
  ```jsx
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </StoreProvider>
    </QueryClientProvider>
  </StrictMode>
  ```
- **Query client:** `Frontend/src/lib/queryClient.js` — `staleTime: 60 * 1000`, `refetchOnWindowFocus: true`, `retry: 1`.
- **Unused legacy entry:** `Frontend/src/app/App.jsx` — imports nonexistent `../pages/*` files; never mounted.
- **Empty provider wrapper:** `Frontend/src/app/providers/AppProviders.jsx` (0 bytes).

### B. Routing & Route Guards
- **Active router:** `Frontend/src/app/routes/Routes.jsx` using `createBrowserRouter`.
  - References `<PlatformAdminProtectedRoute />` (line 152) and `<ShopProtectedRoute />` (line 189) which are **not imported or defined anywhere** — runtime crash on load.
- **Empty route files:** `Frontend/src/app/routes/AppRoutes.jsx` (0 bytes), `Frontend/src/app/routes/RoleRoute.jsx` (0 bytes).
- **Incomplete route guard:** `Frontend/src/app/routes/ProtectedRoute.jsx` contains only an 8-line bare JSX snippet referencing undefined `ProtectedRoute`, `RoleRoute`, and `ShopOwnerDashboard` (not a valid module/export).

### C. Layouts & Navigation
- **Shop layout:** `Frontend/src/layouts/DashboardLayout.jsx` renders `AppSidebar` (`src/navigation/Sidebar.jsx`), `MobileSidebar` (`src/navigation/MobileSidebar.jsx`), and `<Outlet />`.
- **Platform Admin layout:** `Frontend/src/features/platform-admin/components/AdminLayout.jsx` renders `AdminSidebar`, `AdminHeader`, and `<Outlet />`.
- **Stub layouts:** `Frontend/src/layouts/AuthLayout.jsx` and `Frontend/src/layouts/PublicLayout.jsx` are placeholder `<div>` components.
- **Duplicate sidebar:** `Frontend/src/components/sidebar/AppSidebar.jsx` is an unused legacy copy (hardcoded `"Rajesh Kumar"` / `"Store Manager"` and old root routes `/`, `/billing`, etc.).
- **Shop navigation config:** `Frontend/src/navigation/navigation.config.js` defines `navigationItems` and `getNavigationForRole(role)` using **legacy camelCase role strings** (`"shopOwner"`, `"salesperson"`) and **flat non-tenant paths** (`/dashboard`, `/billing`, `/inventory`, `/customers`, `/reports`, `/employees`, `/shop-settings`) that do **not** match `/shops/:shopId/*` in `Routes.jsx`.
- **MobileSidebar mismatch:** `Frontend/src/navigation/MobileSidebar.jsx` renders all `navigationItems` directly without role filtering and hardcodes `"Rajesh Kumar"`.

### D. HTTP Client & API Configuration
- **Configured (unused):** `Frontend/src/lib/api.js` creates an Axios instance with `baseURL: import.meta.env.VITE_API_BASE_URL`, `withCredentials: true`, and `Content-Type: application/json`. No interceptors exist.
- **Empty (imported!):** `Frontend/src/api/axiosInstance.js` is **0 bytes**, yet `Frontend/src/services/authService.js` imports it as default (`import axiosInstance from "../api/axiosInstance"`).
- **Auth service (`Frontend/src/services/authService.js`):** Defines `login` (`POST /auth/login`), `getCurrentUser` (`GET /auth/me`), and `logout` (`POST /auth/logout`). No `adminLogin` or `adminLogout` or `/admin/me` methods exist.
- **Note on baseURL prefix:** Backend mounts auth routes at `/api/v1/auth/*`, so `VITE_API_BASE_URL` will need to include `/api/v1` (or service paths will need `/v1` alignment).

### E. Auth & Shop Context / Hooks Status
| File | Status | Behavior |
| --- | --- | --- |
| `src/context/AuthContext.jsx` | **Empty (0 bytes)** | Planned |
| `src/context/ShopContext.jsx` | **Empty (0 bytes)** | Planned |
| `src/hooks/useAuth.js` | **Empty (0 bytes)** | Planned |
| `src/hooks/useShop.js` | **Empty (0 bytes)** | Planned |
| `src/hooks/usePermissions.js` | **Empty (0 bytes)** | Planned |
| `src/config/constants.js` | **Empty (0 bytes)** | Planned |
| `src/config/permissions.js` | **Empty (0 bytes)** | Planned |
| `src/hooks/mutations/useLogin.js` | **Partially Implemented (Unused)** | Calls `authService.login`, writes `["auth", "me"]` cache, reads `response.user` (mismatches backend envelope), navigates via `ROLE_DASHBOARDS[user.role]` (mismatches router paths) |
| `src/hooks/queries/useCurrentUser.js` | **Partially Implemented (Unused)** | Queries `["auth", "me"]` via `authService.getCurrentUser` with `retry: false` |
| `src/constants/roles.js` | **Partially Implemented** | Defines `USER_ROLES` (`PLATFORM_ADMIN`, `SHOP_OWNER`, `SHOP_EMPLOYEE`) and `ROLE_DASHBOARDS` (`/admin/dashboard`, `/shop-owner/dashboard`, `/shop-employee/dashboard`) |

### F. Login Pages (Current Mock Implementations)
- **Shop user login (`Frontend/src/features/auth/pages/Login.jsx`):** Uses a **local mock `login()` function** (no backend call). Any non-empty email/password returns `{ ok: true, user: { name, email, role: "shopOwner" } }`, shows a toast, and navigates to `/dashboard` (which does not exist in `Routes.jsx`). Handles switch cases `"shopOwner"`, `"salesman"`, `"salesPerson"`. Does not store user state anywhere.
- **Platform Admin login (`Frontend/src/features/platform-admin/pages/AdminLogin.jsx`):** Uses a **local mock `adminLogin()` function** (no backend call). Any non-empty email/password returns `{ ok: true, user: { name: "Platform Administrator", email, role: "siteAdmin" } }`, checks `role === "siteAdmin"`, and navigates to `/admin/dashboard`. Comment mentions `POST /api/auth/admin/login` (actual backend mount is `POST /api/v1/auth/admin/login`).
- **Logout buttons:** `AdminSidebar.jsx`'s `handleLogout` only closes the drawer and navigates to `/admin/login` with no API call or cache clearing. Shop sidebar has no logout button.

### G. Shop-Related State
- **No centralized shop context exists.** `ShopContext.jsx` and `useShop.js` are empty.
- Hardcoded mock shop object in `Frontend/src/navigation/Sidebar.jsx`: `{ id: "shop_123", name: "Rubab Mens Wear", logo: null, shopType: "clothing" }`.
- Hardcoded mock user object in `Frontend/src/navigation/Sidebar.jsx`: `{ id: "user_123", name: "Rajesh Kumar", role: "shopOwner" }`.
- Hardcoded placeholder user in `Frontend/src/features/billing/pages/Billing.jsx`: `{ name: "Admin" }`.
- `shopId` is never obtained from backend auth state or persisted for refresh; only `ShopDetails.jsx` reads `:shopId` via `useParams()` to look up `MOCK_SHOPS`.
- `StoreProvider` (`Frontend/src/lib/Store.jsx`) stores mock retail data (inventory, customers, bills) in `localStorage` under key `"vanya-boutique-state-v1"` — **not** user/auth/shop-tenant data.

---

## 6. Backend Architecture

Follows a **Route → Middleware → Controller → Service → Prisma** layered CommonJS architecture.

### A. Entry Points & Express Setup
- **`Backend/src/server.js`** (entry via `npm run dev` / `npm start`):
  - Calls `require("dotenv").config()`.
  - Imports `app` from `../app.js` and `prisma` from `./config/database`.
  - Uses `PORT = process.env.PORT || 3000` (does **not** import `src/config/env.js`, which defaults `PORT` to `5000`).
  - Logs `"Database connected successfully"` **without** actually calling `await prisma.$connect()` or executing a health query.
  - Calls `app.listen(PORT)`.
  - Does **not** start `src/workers/email.worker.js`.
- **`Backend/app.js`:**
  - Creates Express 5 app.
  - Global middlewares:
    1. `app.use(cors())` — **no `origin` or `credentials: true` options!**
    2. `app.use(cookieParser())` — **`ReferenceError`: `cookieParser` is never imported!**
    3. `app.use(express.json())`
    4. `app.use(express.urlencoded({ extended: true }))`
  - Mounts `app.use('/api/v1/auth', authRouter)`.
  - No other resource routers exist yet (no shops, inventory, billing, customers, reports, employees, or settings routes).
  - Terminates with `notFoundHandler` (`src/middleware/notFound.middleware.js`) and `errorHandler` (`src/middleware/error.middleware.js`).

### B. Configuration (`Backend/src/config/`)
| File | Purpose | Status / Notes |
| --- | --- | --- |
| `database.js` | Loads `.env`, creates `PrismaPg({ connectionString: process.env.DATABASE_URL })`, exports singleton `PrismaClient` | **Implemented** |
| `env.js` | Zod validation of env vars, exports frozen `env` object | **Partially Implemented** (unused by `server.js`, still has `mongodbUri`, missing `DATABASE_URL`/`REDIS_URL`/`SMTP_*`/`FRONTEND_URL`) |
| `mail.js` | Creates pooled Nodemailer transport; throws at import time if `SMTP_HOST/PORT/USER/PASS` missing | **Partially Implemented** |
| `redis.js` | Creates `IORedis(process.env.REDIS_URL)`; throws at import time if `REDIS_URL` missing | **Partially Implemented** |
| `cloudinary.js` | Configures Cloudinary SDK using `env.cloudinary` | **Broken / Missing Dep** (`cloudinary` package not in `package.json`) |

### C. Constants & Utilities
- `src/constants/index.js`: `ENVIRONMENTS` (`DEVELOPMENT`, `PRODUCTION`, `TEST`).
- `src/constants/roles.js`: `ROLES` (`PLATFORM_ADMIN`, `SHOP_OWNER`, `SHOP_EMPLOYEE`).
- `src/constants/auth.constants.js`: `AUTH_COOKIE_NAME = "accessToken"`, `AUTH_COOKIE_OPTIONS = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" }`.
- `src/utils/ApiError.js`: Custom `Error` subclass with `(statusCode, message = "Something went wrong", errors = [])` and `success = false`.
- `src/utils/ApiResponse.js`: Class with `constructor(statusCode, data, message = "Success")` setting `{ statusCode, success: statusCode < 400, message, data }`.
- `src/utils/jwt.js`:
  - `generateAccessToken({ id, accountType, role, shopId = null })` — signs `{ accountType, role, shopId }` with `env.jwt.secret`, `{ subject: id, expiresIn: env.jwt.expiresIn }`. **Payload uses `sub` (via `subject`), NOT `userId`.**
  - `verifyAccessToken(token)` — verifies with `env.jwt.secret`.
- `src/utils/password.js`: `hashPassword(plainPassword)` and `comparePassword(plainPassword, hashedPassword)` using `bcrypt` with `SALT_ROUNDS = 12`.
- `src/utils/otp.js`: **BUG** — exports `const generateOtp = crypto.randomBytes(6).toString("hex");` (a static hex string evaluated once at module load, NOT a function).

### D. Routes (`Backend/src/routes/auth.routes.js`, mounted at `/api/v1/auth`)
| Method & Full Path | Middleware Chain | Controller Handler | Notes / Issues |
| --- | --- | --- | --- |
| `POST /api/v1/auth/login` | None | `handleUserLogin` | Sets `accessToken` cookie; buggy `ApiResponse` args |
| `POST /api/v1/auth/logout` | `isAuthenticated`, `authorize("SHOP_OWNER", "SHOP_EMPLOYEE")` | `handleUserLogout` | **Broken**: `isAuthenticated` reads `decoded.userId` instead of `decoded.sub` |
| `POST /api/v1/auth/admin/login` | None | `handleAdminLogin` | **Broken/Insecure**: does not set cookie; leaks JWT `token` in response JSON; buggy `ApiResponse` args |
| `POST /api/v1/auth/admin/shop-register` | `isPlatformAdminAuthenticated`, `authorize("PLATFORM_ADMIN")` | `handleShopAndOwnerRegister` | **Broken**: `isPlatformAdminAuthenticated` sets `req.admin`, not `req.user`; `authorize` fails with 401; wrong args to `createShopWithOwner`; schema lacks `otp`/`verificationToken` |
| `POST /api/v1/auth/admin/logout` | `isAuthenticated`, `authorize("PLATFORM_ADMIN")` | `handleUserLogout` | **Broken**: uses shop-user `isAuthenticated` instead of `isPlatformAdminAuthenticated`; `PlatformAdmin` has no `role` field |
| `GET /api/v1/auth/me` | `isAuthenticated`, `authorize("SHOP_OWNER", "SHOP_EMPLOYEE")` | `handleGetCurrentUser` | **Broken**: `isAuthenticated` reads `decoded.userId` instead of `decoded.sub`; buggy `ApiResponse` args |
| `POST /api/v1/auth/:shopId/register` | `isShopUserAuthenticated`, `authorize("SHOP_OWNER")` | `handleEmployeeRegister` | **Broken & IDOR**: `isShopUserAuthenticated` checks `accountType !== "SHOP_EMPLOYEE"` (rejects `"SHOP_USER"`); never verifies `req.user.shopId === req.params.shopId`; schema lacks `otp`/`verificationToken`; `generateOtp()` throws |
| *Missing:* `GET /api/v1/auth/admin/me` | — | — | Not implemented |

> Note: `auth.routes.js:9` imports `handleUserRegister`, which is not exported by `auth.controllers.js`.

### E. Controllers (`Backend/src/controllers/auth.controllers.js`)
- Wraps handlers with `asyncHandler`.
- **Critical `ApiResponse` bug across ALL 6 handlers:** calls `new ApiResponse("message string", { data })` instead of `new ApiResponse(statusCode, data, message)`.
  - Actual JSON emitted by `handleUserLogin` right now:
    ```json
    {
      "statusCode": "User logged in successfully",
      "success": false,
      "message": "Success",
      "data": {
        "user": {
          "id": "...",
          "name": "...",
          "email": "...",
          "role": "SHOP_OWNER | SHOP_EMPLOYEE",
          "shopId": "...",
          "shop": {
            "id": "...",
            "name": "...",
            "slug": "...",
            "status": "ACTIVE",
            "shopType": "DEMO | PERMANENT",
            "demoExpiresAt": "... | null"
          }
        }
      }
    }
    ```
  - Actual JSON emitted by `handleAdminLogin` right now (because `authService.adminLogin` returns `{ token, admin: safeAdmin }` and controller does NOT destructure it):
    ```json
    {
      "statusCode": "Admin Log In successfully.",
      "success": false,
      "message": "Success",
      "data": {
        "admin": {
          "token": "<RAW_JWT_EXPOSED>",
          "admin": {
            "id": "...",
            "name": "...",
            "email": "..."
          }
        }
      }
    }
    ```
  - Actual JSON emitted by `handleGetCurrentUser` right now:
    ```json
    {
      "statusCode": "User fetched successfully",
      "success": false,
      "message": "Success",
      "data": {
        "user": {
          "id": "...",
          "name": "...",
          "email": "...",
          "role": "SHOP_OWNER | SHOP_EMPLOYEE",
          "shopId": "...",
          "isActive": true,
          "shop": { "id": "...", "name": "...", "slug": "...", "status": "...", "shopType": "...", "demoExpiresAt": "..." }
        }
      }
    }
    ```
    *(Note: when using `isShopUserAuthenticated` instead of `isAuthenticated`, `req.user` includes `shop`. With current `isAuthenticated`, it also calls `findUserById`, which includes `shop`, provided `decoded.userId` existed.)*
- `handleShopAndOwnerRegister` calls `createShopWithOwner(body.shop, body.user, body.admin)` (3 positional args + trusts client `body.admin`), whereas `shop.service.js` expects `{ shopData, ownerData, platformAdminId }`.
- Imports `{ emailQueue } = require('../queues/email.queue.js')` — `email.queue.js` uses default export (`module.exports = emailQueue`), so `emailQueue` is `undefined`, AND importing it triggers `src/config/redis.js` on startup.
- Imports unused/nonexistent `findAdminByMail` (service exports `findAdminByEmail`).

### F. Services (`Backend/src/services/`)
- **`authService.js`:**
  - `login({ email, password })`: normalizes email, finds user + shop via `findUserByEmail`, verifies bcrypt hash, checks `user.isActive`, checks `user.shop && user.shop.status === "ACTIVE"`, checks `DEMO` shop expiry (`!demoExpiresAt || demoExpiresAt <= new Date()`), updates `lastLoginAt`, generates JWT with `{ id: user.id, accountType: "SHOP_USER", role: user.role, shopId: user.shopId }`, returns `{ token, user: safeUser }`.
  - `adminLogin({ email, password })`: normalizes email, finds admin via `findAdminByEmail`, verifies bcrypt hash, checks `admin.isActive`, updates `lastLoginAt`, generates JWT with `{ id: admin.id, accountType: "PLATFORM_ADMIN", role: "PLATFORM_ADMIN" }`, returns `{ token, admin: safeAdmin }`. **Note:** `safeAdmin` omits `role` and `accountType`.
- **`user.service.js`:** `findUserByEmail`, `findUserById` (both include `shop` select: `id, name, slug, status, shopType, demoExpiresAt` — note `businessCategory` and `logoUrl` are NOT selected), `findAdminByEmail`, `findAdminById` (selects `id, name, email, isActive` — no `role`), `createShopEmployee` (validates shop active & demo expiry; **broken**: calls `generateOtp()`, writes & selects nonexistent `otp`/`verificationToken` Prisma fields).
- **`shop.service.js`:** `createShopWithOwner({ shopData, ownerData, platformAdminId })` — creates shop + nested `SHOP_OWNER` user transactionally via Prisma nested write; sets 30-day demo expiry for `DEMO`; **broken**: calls `generateOtp()`, writes & selects nonexistent `otp`/`verificationToken` Prisma fields; catch block assumes every `P2002` error is duplicate email (could be `slug` collision).
- **`email.service.js`:** `sendVerificationMail({ email, verificationToken, otp })` — builds `/verify-mail?token=...` link using `process.env.FRONTEND_URL` and escapes OTP/URL in HTML.

### G. Middlewares (`Backend/src/middleware/`)
- `asyncHandler.js`: standard promise-rejection forwarder.
- `authenticate.middleware.js` (**legacy/mismatched**): reads `req.cookies[AUTH_COOKIE_NAME]`, verifies with `process.env.JWT_SECRET` directly, queries `findUserById(decoded.userId)` (mismatch: JWT has `decoded.sub`), checks `isActive`, does **not** check `accountType`, shop existence/status, or demo expiry.
- `isShopUserAuthenticated.js` (**newer, 1 bug**): uses `verifyAccessToken`, checks `decoded.accountType !== "SHOP_EMPLOYEE"` (**BUG: `authService.login` signs `"SHOP_USER"`**), validates `decoded.sub`, fetches fresh user + shop, checks `user.isActive`, `user.shop`, `user.shop.status === "ACTIVE"`, and `DEMO` expiry, attaches `req.user`.
- `isPlatformAdminAuthenticated.js` (**newer, contract mismatch with `authorize`**): uses `verifyAccessToken`, checks `decoded.accountType === "PLATFORM_ADMIN"`, validates `decoded.sub`, fetches fresh admin via `findAdminById`, checks `admin.isActive`, attaches `req.admin` (NOT `req.user`, and `admin` has no `role` property).
- `authorize.middleware.js`: checks `req.user` and `allowedRoles.includes(req.user.role)`. Returns raw `{ message }` JSON (inconsistent with `ApiError` / global error handler).
- `error.middleware.js`: global error handler returning `{ statusCode, success: false, message, errors, stack? }`.
- `notFound.middleware.js`: forwards 404 `ApiError`.
- `validate.middleware.js`: **empty (0 bytes)**.

### H. Queues & Workers
- `src/queues/email.queue.js`: BullMQ queue `"email-queue"` using `src/config/redis.js`. Exports queue directly (default export).
- `src/workers/email.worker.js`: BullMQ worker consuming `"email-queue"` and calling `sendVerificationMail`. **Not started anywhere** in `server.js` or `package.json`.

---

## 7. Database Architecture

Configured via Prisma 7 (`Backend/prisma.config.ts`, `Backend/prisma/schema.prisma`, `@prisma/adapter-pg` in `Backend/src/config/database.js`).

### Models
#### `PlatformAdmin`
- `id`: `String @id @default(uuid())`
- `name`: `String`
- `email`: `String @unique`
- `passwordHash`: `String`
- `isActive`: `Boolean @default(true)`
- `lastLoginAt`: `DateTime?`
- `passwordChangedAt`: `DateTime?`
- `shops`: `Shop[]` (relation)
- `createdAt`, `updatedAt`: `DateTime`

#### `Shop`
- `id`: `String @id @default(uuid())`
- `name`: `String`
- `slug`: `String @unique`
- `shopType`: `ShopType @default(DEMO)`
- `status`: `ShopStatus @default(ACTIVE)`
- `businessCategory`: `BusinessCategory`
- `logoUrl`, `email`, `phone`, `gstin`: `String?`
- `addressLine1`, `addressLine2`, `city`, `state`, `postalCode`: `String?`
- `country`: `String? @default("India")`
- `demoStartedAt`, `demoExpiresAt`: `DateTime?`
- `createdByPlatformAdminId`: `String` (FK → `PlatformAdmin.id`, `onDelete: Restrict`)
- `users`: `User[]` (relation)
- `createdAt`, `updatedAt`: `DateTime`
- Indexes: `@@index([status])`, `@@index([shopType])`, `@@index([createdByPlatformAdminId])`

#### `User`
- `id`: `String @id @default(uuid())`
- `shopId`: `String` (FK → `Shop.id`, `onDelete: Restrict`)
- `name`: `String`
- `email`: `String @unique`
- `passwordHash`: `String`
- `role`: `UserRole @default(SHOP_EMPLOYEE)`
- `isActive`: `Boolean @default(true)`
- `lastLoginAt`, `passwordChangedAt`: `DateTime?`
- `createdAt`, `updatedAt`: `DateTime`
- Indexes: `@@index([shopId])`, `@@index([shopId, role])`, `@@index([isActive])`
- **Custom SQL partial unique index** (in `prisma/migrations/20261218133658_create_shop_and_user/migration.sql:88-90`):
  ```sql
  CREATE UNIQUE INDEX "User_one_owner_per_shop_key"
  ON "User" ("shopId")
  WHERE "role" = 'SHOP_OWNER';
  ```
  Guarantees at the database level that each `Shop` can have **at most one `SHOP_OWNER`**.

### Enums
- `ShopType`: `DEMO`, `PERMANENT`
- `ShopStatus`: `ACTIVE`, `SUSPENDED`, `EXPIRED`, `ARCHIVED`
- `UserRole`: `SHOP_OWNER`, `SHOP_EMPLOYEE` *(note: `PLATFORM_ADMIN` is NOT in `UserRole`; platform admins live in a separate `PlatformAdmin` table)*
- `BusinessCategory`: `CLOTHING`, `GROCERY`, `AGRICULTURE`, `FOOTWEAR`, `ELECTRONICS`, `FURNITURE`, `PHARMACY`, `HARDWARE`, `STATIONERY`, `GENERAL_STORE`, `OTHER`

### Migrations & Seed
- `20260721125609_create_platform_admin/migration.sql`: Creates `PlatformAdmin`.
- `20261218133658_create_shop_and_user/migration.sql`: Creates enums, `Shop`, `User`, FKs (`ON DELETE RESTRICT`), indexes, and `User_one_owner_per_shop_key`.
- `Backend/prisma/seed.js`: Seeds a single `PlatformAdmin` using `PLATFORM_ADMIN_NAME`, `PLATFORM_ADMIN_EMAIL`, `PLATFORM_ADMIN_PASSWORD` (bcrypt cost 12) if `platformAdmin.count() === 0`. Does not seed demo shops or users.

### Schema ↔ Backend Code Mismatches
1. `shop.service.js` and `user.service.js` write and select `otp` and `verificationToken` on `prisma.user`, but neither field exists in `schema.prisma` (only a TODO comment `// Add hashed OTP and hashed verification Token`).
2. `schema.prisma` ends with a comment `// Email-outbook tabel` (no outbox model exists).
3. `User.email` is globally unique across all tenants (so the same email cannot belong to two shops).
4. `passwordChangedAt` exists on both `PlatformAdmin` and `User` but is never checked against JWT `iat` during verification.

---

## 8. Authentication Architecture (IMPLEMENTED — 2026-12-24)

> **Status: Implemented and verified via backend HTTP/unit smoke tests, `prisma validate`, `oxlint`, and `vite build`.** Full end-to-end DB login testing requires a running PostgreSQL instance with migrated/seeded accounts (`Status: Not verified in the current codebase.`).

### Backend Strategy (`Backend/`)
- **Startup & CORS:** `Backend/app.js` imports `cookie-parser` and enforces `cors({ origin: allowedOrigins, credentials: true })` (returning `403 ApiError` on disallowed origins). `Backend/src/server.js` loads `src/config/env.js`, calls `await prisma.$connect()`, and listens on `env.port`.
- **Dual-table auth, single HTTP-only cookie (`accessToken`):** `AUTH_COOKIE_OPTIONS` (`httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `secure: env.isProduction`, 7-day `maxAge`) set on **both** shop-user and platform-admin login and cleared with matching options on logout.
- **Endpoints (`/api/v1/auth`):**
  - `POST /api/v1/auth/login` — Zod validated (`loginSchema`), checks `isActive`, `shop.status === "ACTIVE"`, and 30-day `DEMO` expiry, sets cookie, returns canonical `ApiResponse(200, { user }, "User logged in successfully")`.
  - `POST /api/v1/auth/admin/login` — Zod validated (`adminLoginSchema`), checks `isActive`, sets cookie (**no raw JWT in JSON**), returns canonical `ApiResponse(200, { user }, "Admin logged in successfully")`.
  - `GET /api/v1/auth/me` — protected by unified `authenticateSession` middleware (`Cache-Control: no-store`), verifies JWT `sub` + `accountType` + `passwordChangedAt`, fetches fresh DB record (`PlatformAdmin` or `User` with safe `shop` summary including `businessCategory` and `logoUrl`), returns canonical `data.user`.
  - `POST /api/v1/auth/logout` and `POST /api/v1/auth/admin/logout` — clear cookie unconditionally even if JWT has already expired, returning `ApiResponse(200, null, "Logged out successfully")`.
  - `POST /api/v1/auth/admin/shop-register` — `isPlatformAdminAuthenticated` → `authorize("PLATFORM_ADMIN")` → `validateBody(registerShopAndOwnerSchema)`; derives `platformAdminId` from `req.admin.id` (never trusts client `body.admin`).
  - `POST /api/v1/auth/:shopId/register` — `isShopUserAuthenticated` → `requireSameShop` → `authorize("SHOP_OWNER")` → `validateBody(registerEmployeeSchema)`; derives `shopId` from `req.user.shopId` (blocks cross-tenant IDOR).
- **OTP / email verification fields:** Temporarily stripped from `shop.service.js` and `user.service.js` writes/selects so registration aligns with the current `prisma/schema.prisma` (Option A). Re-add via a Prisma migration when email verification is implemented.
- **Legacy deprecated file:** `Backend/src/middleware/authenticate.middleware.js` is no longer wired into any route.

### Frontend Strategy (`Frontend/`)
- **Single Axios client:** `Frontend/src/lib/api.js` (`baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1"`, `withCredentials: true`, normalized error shape, `setUnauthorizedHandler` for non-auth `401` responses). Vite dev proxy configured in `Frontend/vite.config.js` (`/api` → `http://localhost:5000`).
- **TanStack Query single source of truth:** `useCurrentUser` (`AUTH_QUERY_KEY = ["auth", "me"]`, `retry: false`, `staleTime: 5 min`, `gcTime: 10 min`, `refetchOnWindowFocus: true`). `authService.getCurrentUser()` returns `null` on `401` and propagates `403`/network/5xx errors as `authError`.
- **Thin derived context & hooks:**
  - `src/context/authContextInstance.js` + `src/context/AuthContext.jsx` (`AuthProvider`) — wraps `useCurrentUser()`, registers global `401` handler and cross-tab logout listener (`localStorage` timestamp key `"tallyspurt:auth-event"`, never stores tokens).
  - `src/hooks/useAuth.js`, `src/hooks/useShop.js` (derived from `useAuth()` — no separate `ShopProvider`), `src/hooks/usePermissions.js` (uses `src/config/permissions.js`).
  - Mutations: `useLogin.js`, `useAdminLogin.js`, `useLogout.js` (`queryClient.clear()`, `replace: true` redirect).
- **Provider hierarchy (`src/app/providers/AppProviders.jsx` mounted in `src/main.jsx`):** `QueryClientProvider` → `AuthProvider` → `StoreProvider` (+ `Toaster`, dev-only `ReactQueryDevtools`). `RouterProvider` renders inside `AppProviders` so guards and mutations have router context.
- **Route guards (`src/app/routes/`):** `PublicRoute`, `ProtectedRoute`, `PlatformAdminProtectedRoute`, `ShopProtectedRoute` (enforces `params.shopId === user.shopId`), `RoleRoute` (protects `reports`, `employees`, `settings` for `SHOP_OWNER` only). Catch-all `*` redirects to `/`.
- **Canonical role naming & navigation:** All active auth/navigation code uses `USER_ROLES` (`PLATFORM_ADMIN`, `SHOP_OWNER`, `SHOP_EMPLOYEE`) and `getNavigationForRole(role, shopId)` generating `/shops/:shopId/*` paths. `Login.jsx`, `AdminLogin.jsx`, `Sidebar.jsx`, `MobileSidebar.jsx`, `SidebarHeader.jsx`, `SidebarUser.jsx`, `AdminSidebar.jsx`, `AdminHeader.jsx`, `Billing.jsx`, `DashboardHeader.jsx`, `LowStockAlerts.jsx`, `RecentBills.jsx`, and `SalesChart.jsx` are wired to real auth/shop hooks.
- **Token storage:** Zero JWT tokens are stored in `localStorage` or `sessionStorage`. (`localStorage` still holds mock retail data in `Store.jsx` under `"vanya-boutique-state-v1"` until backend CRUD APIs exist.)

---

## 9. User Roles and Permissions

### Role Identifier Mismatches Across Codebase
| Concept | Backend Prisma / `roles.js` | Backend JWT `accountType` | Frontend `constants/roles.js` | Frontend UI (`Login.jsx`, `AdminLogin.jsx`, `navigation.config.js`, `SidebarUser.jsx`, `AdminHeader.jsx`) |
| --- | --- | --- | --- | --- |
| Platform Admin | Separate `PlatformAdmin` model; `ROLES.PLATFORM_ADMIN` (`"PLATFORM_ADMIN"`) | `"PLATFORM_ADMIN"` | `"PLATFORM_ADMIN"` | `"siteAdmin"` (`AdminLogin.jsx`), `"platformAdmin"` (`AdminHeader.jsx`, `AdminSettings.jsx`) |
| Shop Owner | `UserRole.SHOP_OWNER` (`"SHOP_OWNER"`) | `"SHOP_USER"` (`authService.js`) | `"SHOP_OWNER"` | `"shopOwner"` |
| Shop Employee | `UserRole.SHOP_EMPLOYEE` (`"SHOP_EMPLOYEE"`) | `"SHOP_USER"` (`authService.js`) vs `"SHOP_EMPLOYEE"` expected (`isShopUserAuthenticated.js`) | `"SHOP_EMPLOYEE"` | `"salesperson"`, `"salesPerson"`, `"salesman"` |

### Intended Feature Access Matrix (from `Frontend/src/navigation/navigation.config.js` & `Backend/src/routes/auth.routes.js`)
| Area / Action | `PLATFORM_ADMIN` | `SHOP_OWNER` | `SHOP_EMPLOYEE` |
| --- | :---: | :---: | :---: |
| Admin Dashboard, Shops CRUD, Admin Settings | Yes | No | No |
| Register Shop + Owner (`POST /api/v1/auth/admin/shop-register`) | Yes *(currently broken)* | No | No |
| Shop Dashboard, Billing, Inventory, Customers | No | Yes | Yes |
| Reports, Shop Settings | No | Yes | No |
| Salespersons / Employee Registration (`POST /api/v1/auth/:shopId/register`) | No | Yes (own shop only — *check currently missing*) | No |

---

## 10. Multi-Tenant Architecture

- **Database isolation model:** Shared PostgreSQL database, shared schema, discriminator column `User.shopId` referencing `Shop.id` (`ON DELETE RESTRICT`).
- **One owner per shop:** Enforced at DB level by partial unique index `User_one_owner_per_shop_key`.
- **Shop lifecycle validation:** Checked in `authService.login`, `user.service.createShopEmployee`, and `isShopUserAuthenticated` (`status === "ACTIVE"` and `DEMO` expiry check).
- **Critical tenant-isolation gap:** `POST /api/v1/auth/:shopId/register` accepts `:shopId` from `req.params` and passes it straight to `createShopEmployee` without verifying `req.user.shopId === req.params.shopId`.
- **Frontend tenant routing:** `Routes.jsx` defines `/shops/:shopId/*`, but no shop state provider or route-param validation exists yet. All shop feature pages currently read from a single global `localStorage` mock store (`"vanya-boutique-state-v1"`).

---

## 11. API Communication Flow

- **Implemented Backend Mount:** `/api/v1/auth` only (see Section 6D for full route table).
- **Missing Backend APIs referenced in frontend comments/UI:**
  - `GET /api/v1/auth/admin/me` (not implemented)
  - `GET/POST /api/admin/shops`, `PATCH /api/admin/shops/:shopId/status` (mock comments only)
  - `PATCH /api/admin/profile`, `PATCH /api/admin/change-password` (mock comments only)
  - Inventory, billing, customers, reports, employees list/manage, shop settings endpoints (none exist)
- **Frontend Axios state:**
  - `Frontend/src/lib/api.js` is configured (`baseURL: import.meta.env.VITE_API_BASE_URL`, `withCredentials: true`) but **unused**.
  - `Frontend/src/api/axiosInstance.js` is **empty** but imported by `Frontend/src/services/authService.js`.
  - No request/response interceptors exist (e.g., global 401 handling or error normalization).
  - Backend CORS (`app.use(cors())`) does not allow credentials or restrict origin, so browser cookies would not be sent cross-origin even after frontend wiring.

---

## 12. Current State Management

| State Domain | Mechanism | File(s) | Status |
| --- | --- | --- | --- |
| Auth / current user | None active (empty `AuthContext.jsx`, unused `useCurrentUser.js`/`useLogin.js`) | `src/context/AuthContext.jsx`, `src/hooks/queries/useCurrentUser.js`, `src/hooks/mutations/useLogin.js` | **Pending / Disconnected** |
| Current shop / tenant | None active (empty `ShopContext.jsx`; hardcoded mock in `Sidebar.jsx`) | `src/context/ShopContext.jsx`, `src/navigation/Sidebar.jsx` | **Pending / Mocked** |
| Server state (TanStack Query) | `QueryClientProvider` mounted; zero active queries/mutations rendered | `src/lib/queryClient.js`, `src/main.jsx` | **Partially Configured** |
| Retail demo data (inventory, customers, bills) | React Context (`StoreProvider`) persisted to `localStorage["vanya-boutique-state-v1"]` | `src/lib/Store.jsx`, `src/lib/storeContext.jsx`, `src/lib/storeHelpers.jsx`, `src/lib/useStore.jsx` | **Mock Only (Client-Side)** |
| Form / UI state | Component-local `useState` | Feature pages & modals | **Implemented** |

---

## 13. Existing Routes and Navigation

### Active `Frontend/src/app/routes/Routes.jsx`
| Path | Guard | Layout | Component | Status |
| --- | --- | --- | --- | --- |
| `/` | Public | None | `Landing` | Active |
| `/login` | Public | None | `Login` | Active (mock login) |
| `/admin/login` | Public | None | `AdminLogin` | Active (mock login) |
| `/admin` → `dashboard` | `PlatformAdminProtectedRoute` *(undefined!)* | `AdminLayout` | `AdminDashboard` | Crashes (missing guard) |
| `/admin/shops` | `PlatformAdminProtectedRoute` *(undefined!)* | `AdminLayout` | `Shops` | Crashes (missing guard) |
| `/admin/shops/create` | `PlatformAdminProtectedRoute` *(undefined!)* | `AdminLayout` | `CreateShop` | Crashes (missing guard) |
| `/admin/shops/:shopId` | `PlatformAdminProtectedRoute` *(undefined!)* | `AdminLayout` | `ShopDetails` | Crashes (missing guard) |
| `/admin/settings` | `PlatformAdminProtectedRoute` *(undefined!)* | `AdminLayout` | `AdminSettings` | Crashes (missing guard) |
| `/shops/:shopId` → `dashboard` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `Dashboard` | Crashes (missing guard) |
| `/shops/:shopId/billing` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `Billing` | Crashes (missing guard) |
| `/shops/:shopId/inventory` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `Inventory` | Crashes (missing guard) |
| `/shops/:shopId/reports` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `Reports` | Crashes (missing guard) |
| `/shops/:shopId/customers` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `Customers` | Crashes (missing guard) |
| `/shops/:shopId/employees` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `Salespersons` | Crashes (missing guard) |
| `/shops/:shopId/settings` | `ShopProtectedRoute` *(undefined!)* | `DashboardLayout` | `ShopSettings` | Crashes (missing guard) |

### Broken / Unmatched Navigation Links
- `Login.jsx` navigates to `/dashboard` or `/billing` (missing from `Routes.jsx`), and links to `/forgot-password` (missing from `Routes.jsx`).
- `Frontend/src/constants/roles.js` maps `SHOP_OWNER` → `/shop-owner/dashboard` and `SHOP_EMPLOYEE` → `/shop-employee/dashboard` (neither exists in `Routes.jsx`).
- `Frontend/src/navigation/navigation.config.js` links to `/dashboard`, `/billing`, `/inventory`, `/customers`, `/reports`, `/employees`, `/shop-settings` (all missing `/shops/:shopId` prefix; also `/shop-settings` vs `settings`).
- `Frontend/src/components/common/*` (`ConfirmDialog`, `EmptyState`, `Loader`, `PageHeader`) exist; `Loader.jsx` is available for future auth hydration states.

---

## 14. Implemented Features

- PostgreSQL + Prisma 7 schema (`PlatformAdmin`, `Shop`, `User`, 4 enums, indexes, `ON DELETE RESTRICT`, partial unique index for one `SHOP_OWNER` per shop) and 2 SQL migrations.
- `Backend/prisma/seed.js` for initial `PlatformAdmin` seeding from environment variables.
- Backend password hashing/comparison (`bcrypt`, cost 12) in `src/utils/password.js`.
- Backend JWT signing/verification helper (`src/utils/jwt.js`) using `env.jwt.secret` and `sub` claim.
- Backend auth cookie constants (`AUTH_COOKIE_NAME = "accessToken"`, `httpOnly`, `sameSite: "lax"`, `secure` in prod).
- Backend shop-user credential validation, `isActive`, `shop.status === "ACTIVE"`, and 30-day `DEMO` expiry checks in `authService.login`.
- Backend admin credential validation and `isActive` check in `authService.adminLogin`.
- Backend global 404 (`notFound.middleware.js`) and error handling (`error.middleware.js`).
- Complete marketing landing page (`Frontend/src/landing/*`).
- Full UI shells for Platform Admin console and Shop console (Dashboard, Billing, Inventory, Customers, Reports, Salespersons, Shop Settings) backed by mock/localStorage data.
- `QueryClientProvider` + `Toaster` mounted in `Frontend/src/main.jsx`.

---

## 15. Partially Implemented Features

- **Backend Express bootstrap (`app.js`, `server.js`):** Missing `cookie-parser` import, permissive `cors()` without `credentials`, `server.js` ignores `env.js` and skips DB connectivity check.
- **Backend Auth routes/controllers/middlewares:** All `/api/v1/auth/*` routes exist but suffer from `ApiResponse` argument order bug, `decoded.userId` vs `decoded.sub`, `accountType` `"SHOP_USER"` vs `"SHOP_EMPLOYEE"`, `req.admin` vs `req.user`, admin login missing cookie & leaking token, and `createShopWithOwner` signature mismatch.
- **Backend Email / OTP / Verification flow:** `mail.js`, `redis.js`, `email.service.js`, `email.queue.js`, `email.worker.js`, `otp.js` exist, but `otp.js` exports a static string, Prisma schema lacks `otp`/`verificationToken`, worker isn't run, `emailQueue` is destructured wrongly, and `FRONTEND_URL` is missing.
- **Backend Environment validation (`src/config/env.js`):** Exists with Zod v4, not imported by `server.js`, incomplete variable list, dead `MONGODB_URI`.
- **Frontend Auth layer:** `useLogin.js`, `useCurrentUser.js`, `authService.js`, `lib/api.js`, `constants/roles.js` exist partially, disconnected from UI, incompatible paths/response shapes/role names, and `api/axiosInstance.js` is empty.
- **Frontend Routing (`Routes.jsx`):** Defines `/admin/*` and `/shops/:shopId/*` layout trees, but guard components are undefined and navigation links lack `/shops/:shopId`.
- **Frontend `StoreProvider` (`src/lib/Store.jsx`):** Functional client-side demo store with `localStorage`, not multi-tenant and not API-backed.

---

## 16. Pending Features

- Centralized frontend `AuthContext` / `AuthProvider` and `useAuth` hook.
- Centralized frontend `ShopContext` / `ShopProvider` and `useShop` hook.
- `usePermissions` hook and `src/config/permissions.js` + `src/config/constants.js`.
- Working `ProtectedRoute`, `PlatformAdminProtectedRoute`, `ShopProtectedRoute`, and `RoleRoute` components (plus `AppProviders.jsx` if adopted).
- Real login/logout integration for both Shop users and Platform Admin, with cache cleanup on logout.
- Backend `GET /api/v1/auth/admin/me` (or unified session endpoint).
- Backend request validation schemas using Zod (`src/middleware/validate.middleware.js`).
- Email verification endpoint, password reset / forgot password flow, email outbox table, OTP/token Prisma fields and migration.
- Token revocation / `passwordChangedAt` check / refresh token strategy (if adopted).
- All backend SaaS resource APIs: Admin shop management (list/details/status/settings), Shop profile & settings, Employee management (list/update/deactivate), Inventory, Billing/Invoices, Customers, Reports.
- Vertical-specific shop modules (`src/shop-modules/clothing/*` are empty; other 9 categories not created).
- Subscription / billing / plan management (demo-to-permanent conversion, renewals).
- Cloudinary upload integration (install dependency or remove unused config).
- Automated tests (backend & frontend).
- Vite dev proxy and `Frontend/.env.example` / `Backend/.env.example`.

---

## 17. Known Issues and Technical Debt

### Critical (Runtime Crashes / Broken Flows)
1. **`Backend/app.js:12`** — `app.use(cookieParser())` throws `ReferenceError: cookieParser is not defined` (missing `require("cookie-parser")`).
2. **`Backend/app.js:11`** — `app.use(cors())` omits `origin` allowlist and `credentials: true` (breaks cookie auth cross-origin).
3. **`Backend/src/controllers/auth.controllers.js`** — Every handler calls `new ApiResponse("message", data)` instead of `new ApiResponse(statusCode, data, message)`, setting `statusCode` to a string and `success` to `false`.
4. **`Backend/src/controllers/auth.controllers.js:14`** — Destructures `{ emailQueue }` from a default-exported module (`undefined`) and eagerly initializes `redis.js` (throws if `REDIS_URL` unset).
5. **`Backend/src/controllers/auth.controllers.js:52`** — Calls `createShopWithOwner(body.shop, body.user, body.admin)` instead of `{ shopData, ownerData, platformAdminId }`.
6. **`Backend/src/controllers/auth.controllers.js:113-119`** — `handleAdminLogin` never sets `accessToken` cookie and returns `{ admin: { token, admin: safeAdmin } }`.
7. **`Backend/src/middleware/isShopUserAuthenticated.js:40`** — Rejects tokens unless `decoded.accountType === "SHOP_EMPLOYEE"`, but `authService.login` signs `accountType: "SHOP_USER"`.
8. **`Backend/src/routes/auth.routes.js:27,40,46`** — Uses legacy `authenticate.middleware.js` (`decoded.userId`) instead of `decoded.sub`; `/admin/logout` queries `User` table instead of `PlatformAdmin`.
9. **`Backend/src/routes/auth.routes.js:34-35`** — `isPlatformAdminAuthenticated` attaches `req.admin` (with no `role`), then `authorize("PLATFORM_ADMIN")` checks `req.user.role` → always 401.
10. **`Backend/src/routes/auth.routes.js:9`** — Imports nonexistent `handleUserRegister`.
11. **`Backend/src/utils/otp.js:3`** — Exports a static hex string instead of a generator function; `shop.service.js` and `user.service.js` call `generateOtp()` → `TypeError`.
12. **`Backend/src/services/shop.service.js:82-83,105-106` & `user.service.js:160-161,171-172`** — Write/select nonexistent `otp` and `verificationToken` fields on `prisma.user` → Prisma runtime error.
13. **`Frontend/src/app/routes/Routes.jsx:152,189`** — Uses undefined `PlatformAdminProtectedRoute` and `ShopProtectedRoute` → crash on load.
14. **`Frontend/src/app/routes/ProtectedRoute.jsx`** — Bare JSX snippet, not a valid module.
15. **`Frontend/src/services/authService.js:1`** — Imports empty `Frontend/src/api/axiosInstance.js` instead of `Frontend/src/lib/api.js`.

### Moderate (Architectural Inconsistencies / Tech Debt)
16. **Two Axios client locations:** `src/lib/api.js` (implemented, unused) vs `src/api/axiosInstance.js` (empty, imported).
17. **Role naming drift:** `"PLATFORM_ADMIN" / "SHOP_OWNER" / "SHOP_EMPLOYEE"` vs `"siteAdmin" / "platformAdmin" / "shopOwner" / "salesperson" / "salesPerson" / "salesman"`.
18. **Route path drift:** `/shops/:shopId/*` in `Routes.jsx` vs `/dashboard` in `Login.jsx`, `/shop-owner/dashboard` & `/shop-employee/dashboard` in `constants/roles.js`, and flat paths in `navigation.config.js`.
19. **Duplicate sidebars:** `src/navigation/Sidebar.jsx` (used) vs `src/components/sidebar/AppSidebar.jsx` (unused).
20. **Unused dead files:** `src/app/App.jsx`, `src/pages/Signup.jsx` (commented out), 30 empty placeholder files in `Frontend/src/` and 1 in `Backend/src/`.
21. **No `Frontend/.env` or `vite.config.js` proxy:** `VITE_API_BASE_URL` is undefined.
22. **Backend `server.js` ignores `env.js` and skips `prisma.$connect()`**; port mismatch (`3000` vs `5000`); `FRONTEND_URL` vs `CLIENT_URL` mismatch; dead `MONGODB_URI` in `env.js`.
23. **`authorize.middleware.js`** returns `{ message }` instead of standard `ApiError`/`ApiResponse` shape.
24. **`user.service.js` `findUserByEmail`/`findUserById`** omit `businessCategory` and `logoUrl` from the selected `shop` object.
25. **`shop.service.js` catch block** maps all `P2002` unique violations (including `slug`) to `"A user with this email already exists."`.
26. **`Backend/src/config/cloudinary.js`** imports uninstalled `cloudinary` package.
27. **`Backend/src/controllers/auth.controllers.js`** has copy-pasted inaccurate JSDoc comments (`POST /api/v1/auth/signup`, `@access Public`), unused imports, and typo `findAdminByMail`.
28. **Large blocks of commented-out legacy code** in `Routes.jsx`, `main.jsx`, `Sidebar.jsx`, `AdminSidebar.jsx`, `Dashboard.jsx`, `Inventory.jsx`, `ShopProfileSettings.jsx`, `authenticate.middleware.js`, `authService.js`, `redis.js`, `email.queue.js`.
29. **No request validation middleware** (`validate.middleware.js` is empty; login/register controllers do not validate `req.body` with Zod, so missing `email` throws `TypeError` on `email.trim()`).
30. **`MobileSidebar.jsx`** skips role filtering and hardcodes `"Rajesh Kumar"`.

---

## 18. Security Considerations

1. **JWT exposed in JSON response (`handleAdminLogin`):** Returning the raw JWT inside the HTTP response body violates the HTTP-only cookie strategy and exposes the token to XSS/logging.
2. **Cross-tenant IDOR (`POST /api/v1/auth/:shopId/register`):** Route accepts `:shopId` from URL params and never verifies `req.user.shopId === req.params.shopId`. Once the middleware bug is fixed, a `SHOP_OWNER` of Shop A could create employees inside Shop B.
3. **Client-supplied admin ID (`handleShopAndOwnerRegister`):** Passes `body.admin` from the client request to `createShopWithOwner` instead of using verified `req.admin.id` from authentication middleware.
4. **Returning hashed secrets (`otp`, `verificationToken`):** `shop.service.js` and `user.service.js` include `otp` and `verificationToken` in Prisma `select` clauses (and controllers echo them directly in HTTP responses). Even hashed, they should never leave the backend.
5. **Overly permissive CORS (`app.use(cors())`):** Allows any origin. Must be locked to explicit allowlisted origin(s) (`env.clientUrl`) with `credentials: true` for cookie auth.
6. **Legacy `authenticate.middleware.js` skips tenant/demo checks:** Does not verify `accountType`, `user.shop` existence, `shop.status === "ACTIVE"`, or `DEMO` expiry—allowing suspended/expired demo users to call protected endpoints if used.
7. **JWT revocation / `passwordChangedAt` unused:** Changing a password does not invalidate previously issued 7-day JWTs.
8. **Missing input validation:** No Zod validation on login/register payloads; no rate limiting (`express-rate-limit` not installed) on login endpoints; no security headers (`helmet` not installed).
9. **Cookie attributes:** `secure: process.env.NODE_ENV === "production"` is good for HTTPS prod; `sameSite: "lax"` requires careful alignment between frontend/backend domains/origins (cross-site deployments would need `sameSite: "none"` + HTTPS + CSRF consideration).
10. **Admin logout / session check mismatch:** `/admin/logout` uses shop-user middleware, meaning an admin cookie won't be validated against `PlatformAdmin`.
11. **Mock frontend auth accepts any credentials:** Current `Login.jsx` and `AdminLogin.jsx` bypass authentication entirely (safe only as local UI mocks; must be replaced before any deployment).

---

## 19. Planned Authentication Architecture & Future Hardening

> **Status: Core architecture IMPLEMENTED on 2026-12-24 (see Section 8).** Remaining planned enhancements:

1. Email verification flow (add hashed OTP/verification token columns + expiry via Prisma migration, fix `src/utils/otp.js`, wire BullMQ `email.worker.js` and `FRONTEND_URL`).
2. Forgot-password / reset-password flow (for `/forgot-password` link in `Login.jsx`).
3. Login rate limiting (`express-rate-limit`) and security headers (`helmet`).
4. Replace client-side mock `StoreProvider` (`localStorage["vanya-boutique-state-v1"]`) with tenant-scoped backend APIs (Inventory, Billing, Customers, Reports, Employees, Shop Settings, Admin Shops CRUD).
5. Introduce a dedicated `ShopProvider` only if multi-shop switching or a dedicated `GET /api/v1/shops/current` settings payload is added.
6. Remove deprecated legacy files (`Backend/src/middleware/authenticate.middleware.js`, `Frontend/src/api/axiosInstance.js`, `Frontend/src/components/sidebar/AppSidebar.jsx`, `Frontend/src/app/App.jsx`, `Frontend/src/app/routes/AppRoutes.jsx`) when approved.

---

## 20. Development Guidelines for Future AI Agents

### Mandatory Rules
- **Always read `AGENT.md` before making changes.**
- **Inspect the relevant source files before modifying them.**
- **Understand existing implementation before proposing a replacement.**
- **Never assume that a feature is unimplemented just because its implementation is not immediately visible.**
- **Do not unnecessarily rewrite existing architecture.**
- **Follow existing naming conventions and folder structure.**
- **Respect the existing JavaScript/JSX codebase. Do not introduce TypeScript without explicit approval.**
- **Follow the existing backend controller-service-middleware architecture.**
- **Maintain strict multi-tenant data isolation.**
- **Never trust frontend-provided `role` or `shopId` for backend authorization.**
- **Never expose JWT tokens to frontend JavaScript when HTTP-only cookie authentication is used.**
- **Avoid unnecessary dependencies.**
- **Do not introduce duplicate providers, contexts, API clients, or authentication logic.**
- **Preserve existing working functionality.**
- **Make changes incrementally.**
- **Explain the reasoning behind architectural changes.**
- **Update `AGENT.md` whenever a significant architectural decision or implementation changes.**

### Repository-Specific Verification Checklist (Before Declaring Work Done)
- **Backend:** Verify `cookie-parser` and CORS config, `ApiResponse(statusCode, data, message)` parameter order, `decoded.sub` vs `decoded.userId`, `accountType` consistency, `req.user` vs `req.admin`, tenant ownership (`req.user.shopId === req.params.shopId`), and Prisma schema alignment (`npx prisma validate` / never write fields absent from `schema.prisma`).
- **Frontend:** Run `npm run lint` and `npm run build` inside `Frontend/`. Confirm only one Axios client is used, role strings match backend enums, and navigation paths match `Routes.jsx` (including `/shops/:shopId/*`).
- **Secrets:** Never copy, log, or commit values from `Backend/.env`.
