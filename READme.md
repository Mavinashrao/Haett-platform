# Haett — Affiliate Partner Platform

A full-stack web app for Haett (meal-delivery) that lets influencers, gyms, and businesses apply as affiliate partners, get approved/rejected by admins, and receive unique discount codes to share with their audiences.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/scripts run seed` — seed the database with test data
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Test Credentials

| Role     | Email                   | Password      |
|----------|-------------------------|---------------|
| Admin    | admin@haett.com         | admin123      |
| User     | user@haett.com          | user123       |
| Approved | approved@haett.com      | approved123   |

## Testing the Six Views

1. `/partner` without logging in → View 1: Visitor Landing
2. Login as `user@haett.com` → View 2: Application Form
3. Submit an application → View 3: Pending Status
4. Login as `admin@haett.com` → View 6: Admin Panel (approve/reject apps)
5. Reject the application with a reason → user sees View 4: Rejection View
6. Reapply as user, then approve as admin → user sees View 5: Partner Dashboard
7. Login as `approved@haett.com` → View 5: Partner Dashboard (with seeded codes)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Tailwind CSS, Wouter routing, TanStack React Query, Sonner toasts
- Design: Syne (display font) + DM Sans (body), dark theme (#0A0A0F), brand orange (#FF6B35)
- API: Express 5, JWT auth (jsonwebtoken + bcrypt), SESSION_SECRET env var
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle DB schema (users, partner_applications, discount_codes)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, applications, admin, partner)
- `artifacts/api-server/src/middlewares/auth.ts` — JWT auth middleware + signToken/verifyToken
- `artifacts/haett/src/pages/partner/` — The six views (visitor, form, pending, rejected, dashboard, admin)
- `scripts/src/seed.ts` — Database seed script

## Architecture decisions

- Single `/partner` route with six client-side state-driven views — no page reloads between transitions
- JWT auth stored in localStorage; `setAuthTokenGetter` from `@workspace/api-client-react` auto-attaches Bearer token to all API requests
- SESSION_SECRET used as JWT signing key (avoids separate JWT_SECRET env var)
- Discount code format: `HAETT-{TYPE_ABBREV}-{RANDOM_6}` (e.g. `HAETT-INF-A3B7K2`), auto-generated on application approval with 20% off default
- Admin panel uses client-side filtering with server-side counts — single API call fetches all applications + codes

## Product

Affiliate Partner Platform with six distinct states: Visitor landing → Application form → Pending review → Rejection (with reapply) → Approved partner dashboard (codes + usage stats) → Admin review panel (approve/reject with inline rejection reason, discount code toggle).

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- bcrypt must be in `onlyBuiltDependencies` in `pnpm-workspace.yaml` (not `ignoredBuiltDependencies`) or its native addon won't build and password hashing will fail
- Run `pnpm --filter @workspace/db run push` after any schema changes before seeding
- Run seed script after push: `pnpm --filter @workspace/scripts run seed`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
