# Project Instructions

## Project Overview
- Project name: Authentication
- Purpose: Full-stack SaaS starter with secure authentication (email/password, email verification, password reset, 2FA, Google/GitHub OAuth), account and session management, Stripe subscriptions, and plan-limited task management.
- Main technologies:
  - Backend: Node.js, Express 5, TypeScript (ESM, NodeNext), Better Auth, Drizzle ORM, PostgreSQL, Zod, Resend, Stripe
  - Frontend: React 19, Vite, TypeScript, TanStack Query, React Router, react-hook-form, Tailwind CSS, shadcn/ui
  - Tooling: Docker Compose, zod-to-openapi + Swagger UI

## Coding Standards
- Write clean, readable, maintainable code.
- Use meaningful variable and function names.
- Avoid unnecessary code duplication.
- Follow existing project conventions.
- Add comments where logic is complex.
- Backend imports use `.js` extensions (ESM/NodeNext), even for `.ts` files.
- Frontend imports use the `@/` alias for `src/`.

## Project Structure
- `backend/src/index.ts` - Express app; Better Auth is mounted at `/api/auth/*` before `express.json()`
- `backend/src/lib/auth/` - Better Auth config (`auth.ts`) and Stripe plans
- `backend/src/lib/email/` - Resend email templates and `send-email.ts`
- `backend/src/routes/` - Express routes, each with `registry.registerPath` OpenAPI docs; `auth*.route.ts` files only document Better Auth endpoints
- `backend/src/controllers/`, `backend/src/lib/*.service.ts` - request handling and business logic
- `backend/src/common/schema/` - Zod schemas (validation + OpenAPI)
- `backend/src/db/` - Drizzle schemas and migrations
- `frontend/src/lib/auth/` - Better Auth client and auth helpers
- `frontend/src/lib/api/`, `frontend/src/hooks/queries/` - API calls and TanStack Query hooks
- `frontend/src/components/` - UI components (`components/ui/` is generated shadcn/ui)
- `frontend/src/pages/`, `frontend/src/routes/` - pages and route guards
- `docker/` - Compose files and env examples

## Development Rules
- Read existing code before making changes.
- Do not modify unrelated files.
- Explain significant architectural changes.
- Handle errors appropriately (backend: throw `AppError` subclasses from `utils/app-error.ts`).
- Keep changes focused and minimal.
- Data fetching on the frontend goes through TanStack Query hooks; call Better Auth directly for one-off actions and use `authClient.useSession()` for the session (don't wrap it in TanStack Query).
- Modals live in `frontend/src/components/modals/<feature>/`, are registered in `modals.tsx`, and are opened with `useModal().onOpen(type, data)`; add new types to `ModalType` in `context/modal-context.tsx`. Modals refresh data by invalidating TanStack Query keys, not via callbacks.
- After changing a route or Zod schema, regenerate the API spec: `cd backend && npm run swagger`.
- After changing a Drizzle schema, generate a migration: `cd backend && npm run db:generate`.
- Keep `STRIPE_PLANS` / task limits in sync between `backend/src/lib/auth/stripe.ts` and `frontend/src/lib/auth/stripe.ts`.

## Testing
- Backend tests use Vitest + Supertest in `backend/test/` (mirrors `src/`: `routes/`, `services/`, `middleware/`, `schemas/`, `utils/`, `config/`, `lib/`).
  - Run: `cd backend && npm test` (`npm run test:coverage` for coverage, `npm run typecheck` to typecheck src and tests).
  - Route tests mount one router with `createTestApp` and mock auth with `vi.mock("../../src/middleware/auth.middleware.js", () => import("../helpers/mock-auth.js"))`; call `rejectNextRequest()` for 401 cases.
  - Service tests mock Drizzle with `helpers/mock-db.ts`: queue results with `queueResults(...)` in the order queries run, assert with `argsOf(...)` and `renderSql(...)`.
  - Test env vars are set in `backend/vitest.setup.ts`; no database or network is needed.
- Frontend tests use Vitest + React Testing Library (jsdom), colocated as `*.test.ts(x)` next to the code; helpers live in `frontend/src/test/` (`setup.ts`, `utils.tsx`, `fixtures.ts`).
  - Run: `cd frontend && npm test` (`npm run test:coverage` for coverage); also run `npm run build && npm run lint`.
  - Mock the session with `vi.mock("@/lib/auth/auth-client", () => ({ authClient: { useSession: vi.fn() } }))` plus `mockSession(...)`; mock `@/lib/api/*` modules rather than `fetch`.
  - Render hooks and components that use TanStack Query with `createQueryWrapper` / `renderWithQueryClient`.
- Add tests for new functionality.
- Do not claim tests or checks pass unless they have actually been run.

## Git
- Do not commit changes unless explicitly asked.
- Do not overwrite existing user changes (check `git status` and `git stash list` first).
- Write clear commit messages.

## Important Instructions
- Ask before introducing new dependencies.
- Follow the existing architecture.
- Prioritize security and performance.
- Never commit `.env` files or secrets; only `.env.example` files are tracked.
