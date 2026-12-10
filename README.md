# Authentication

## About the Project

Authentication is a modern full-stack web application that provides secure user authentication, account management, and task management functionality. 
It features a fast and responsive React frontend, a Node.js/Express API, and a PostgreSQL database for reliable and scalable data storage.

The application is designed with security, performance, and developer experience in mind, offering a clean architecture and a streamlined development workflow.

## Features

- Secure user registration and login.
- Email verification and password reset functionality.
- Two-factor authentication (2FA) for enhanced account security.
- User account management and profile settings.
- Create, update, and delete tasks.
- Protected routes and role-based access control.
- Admin dashboard for user management: create, edit, ban/unban, impersonate and delete users, set passwords, and revoke sessions.
- Responsive user interface built with React, Tailwind CSS, and shadcn/ui.
- RESTful API powered by Node.js and Express.

## Getting Started

### Prerequisites

Before getting started, ensure you have the following installed:

- [Node.js (>=18)](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/)
- [Stripe CLI](https://docs.stripe.com/stripe-cli)

### Option 1 — Run with Docker (Recommended)

This runs PostgreSQL, Backend, Frontend, and PGAdmin in containers:

1. **Clone the repository:**

```bash
git clone https://github.com/imseanconroy/authentication.git
cd cookbook
```

2. **Start the development environment:**

```bash
docker compose -p authentication --env-file docker/env/.env.dev -f docker/compose/docker-compose.dev.yaml up --build -d
```

3. **Run database migrations:**

```bash
docker compose -p authentication --env-file docker/env/.env.dev -f docker/compose/docker-compose.dev.yaml exec backend npm run db:push
```

4. **Verify the application is running:**

```bash
# Check all containers are running
docker compose -p authentication --env-file docker/env/.env.dev -f docker/compose/docker-compose.dev.yaml ps

# Tail logs
docker compose -p authentication --env-file docker/env/.env.dev -f docker/compose/docker-compose.dev.yaml logs -f
```

5. **Access the application:**
 
- Frontend (React App) - http://localhost:5173
- Backend API - http://localhost:3000
- PGAdmin (Database GUI) - http://localhost:5051

6. **To stop the application:**

```bash
docker compose -p authentication --env-file docker/env/.env.dev -f docker/compose/docker-compose.dev.yaml down
```

10. **Start the Stripe CLI**: Forwards webhooks to your local environment:
```bash
stripe listen --forward-to localhost:3000/api/auth/stripe/webhook
```

### Building Docker Images for Production

#### Build Both Backend and Frontend Images

```bash
# Build backend image (runtime config comes from environment variables)
docker build --target production -t authentication-backend:latest backend

# Build frontend image (Vite inlines these at build time)
docker build --target production -t authentication-frontend:latest \
  --build-arg VITE_FRONTEND_URL=https://app.example.com \
  --build-arg VITE_BACKEND_URL=https://api.example.com \
  --build-arg VITE_ENABLE_GOOGLE_AUTH=false \
  --build-arg VITE_ENABLE_GITHUB_AUTH=false \
  frontend
```

#### Push to Docker Registry

```bash
# Tag images for your registry
docker tag authentication-backend:latest your-registry/authentication-backend:latest
docker tag authentication-frontend:latest your-registry/authentication-frontend:latest

# Push images
docker push your-registry/authentication-backend:latest
docker push your-registry/authentication-frontend:latest
```

### Option 1 — Run Manually (Without Docker)

This runs PostgreSQL, backend, and frontend directly on your machine (without Docker):

1. **Clone the repository:**

```bash
git clone https://github.com/imseanconroy/authentication.git
cd authentication
```

2. **Install backend dependencies**:

```bash
cd backend
npm install
```

3. **Configure backend environment variables**: Copy the example env file and fill in your values:

```bash
cp .env.example .env
nano .env
```

4. **Create the database tables**:

```bash
npm run db:push
```

5. **Start backend express server**:

```bash
npm run dev
```

6. **Install frontend dependencies:**

```bash
cd frontend
npm install
```

7. **Configure frontend environment variables**: Copy the example env file and fill in your values:

```bash
cp .env.example .env
nano .env
```
8. **Start the frontend react application:**

```bash
npm run dev
```

9. **Start the Stripe CLI**: Forwards webhooks to your local environment:
```bash
stripe listen --forward-to localhost:3000/api/auth/stripe/webhook
```

## API Documentation

Swagger UI is served at `http://localhost:3000/api/docs` (and the raw spec at `/api/docs.json`) outside production.

The spec is generated from the Zod schemas in `backend/src/common/schema` and the `registry.registerPath` calls next to each route. Better Auth endpoints are documented in `backend/src/routes/auth.route.ts`. After changing a route or schema, regenerate `backend/openapi.json`:

```bash
cd backend
npm run swagger
```

## Testing

Both apps use [Vitest](https://vitest.dev/). Backend tests use [Supertest](https://github.com/ladjs/supertest) and frontend tests use [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/); neither needs a database or running server.

```bash
cd backend
npm test               # run once
npm run test:watch     # re-run on change
npm run test:coverage  # with coverage report (backend/coverage)

cd ../frontend
npm test               # same scripts as the backend
```

## Continuous Integration

GitHub Actions workflows live in `.github/workflows`:

- **CI - Lint and Test** (`test.yaml`) runs on pushes and pull requests to `main`: frontend lint, tests and build; backend type-check, tests and build; and a check that `backend/openapi.json` is up to date.
- **Release - Build and Publish** (`build.yml`) runs when a `v*` tag is pushed (e.g. `git tag v1.0.0 && git push origin v1.0.0`). It reruns the CI checks, pushes multi-arch backend and frontend images to Docker Hub tagged `latest` and the version, then creates a GitHub release using that version's section of `CHANGELOG.md` if there is one, or generated notes otherwise.

The release workflow needs these repository settings (**Settings → Secrets and variables → Actions**):

| Name | Type | Description |
| --- | --- | --- |
| `DOCKERHUB_TOKEN` | Secret | Docker Hub access token |
| `DOCKERHUB_USERNAME` | Variable | Docker Hub username; images are pushed as `<username>/authentication-backend` and `<username>/authentication-frontend` |
| `VITE_FRONTEND_URL` | Variable | Public frontend URL, baked into the frontend image |
| `VITE_BACKEND_URL` | Variable | Public backend URL, baked into the frontend image |
| `VITE_ENABLE_GOOGLE_AUTH` | Variable | `true` to show Google sign-in (default `false`) |
| `VITE_ENABLE_GITHUB_AUTH` | Variable | `true` to show GitHub sign-in (default `false`) |
## Admin & User Management

Admin features use the Better Auth [admin plugin](https://www.better-auth.com/docs/plugins/admin). After running migrations (`npm run db:migrate`), make an existing user an admin in one of two ways:

- **By email** (from `backend/`): `npm run admin:promote -- you@example.com`
- **By user ID**: add it to `ADMIN_USER_IDS` (comma-separated) in your backend env. These users are always admins, whatever their role.

Admins see a **Users** item under **Admin** in the sidebar (`/admin/users`). From there they can search and page through users and create, edit, ban/unban, impersonate or delete them. They can also set a user's password or revoke their sessions. While impersonating, a banner at the top of the app lets the admin return to their own account. Impersonation sessions expire after 1 hour.

The backend admin endpoints live under `/api/auth/admin/*` and check permissions themselves. Custom Express routes can use the `requireAdmin` middleware from `src/middleware/auth.middleware.ts`.

## Contributing

Contributions are welcome. Please open an issue or fork the repository, create a new branch (`feature/your-feature-name`) and submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for information.

## Support

If you are having problems, please let me know by [raising a new issue](https://github.com/ImSeanConroy/authentication/issues/new/choose).
