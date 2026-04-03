# Finance Dashboard Backend

Backend API for a finance dashboard built with Express, TypeScript, Drizzle ORM, Zod, and PostgreSQL.

It provides authentication, user management, financial record management, dashboard analytics, structured logging, rate limiting, Swagger/OpenAPI docs, and database migrations/seeding.

## Features

- JWT-based authentication with access and refresh tokens
- Role-based access control for admin, analyst, and viewer users
- CRUD APIs for users and financial records
- Dashboard endpoints for summary, category breakdown, trends, and recent activity
- PostgreSQL access through Drizzle ORM
- Request validation with Zod
- Swagger UI documentation generated from OpenAPI definitions
- Security middleware with Helmet, CORS, cookies, and rate limiting
- Graceful shutdown and health checks
- Docker support for the application and database

## Tech Stack

- Node.js 20+
- Express 5
- TypeScript
- PostgreSQL 15
- Drizzle ORM and Drizzle Kit
- Zod v4
- JWT
- Winston and express-winston for logging
- Swagger UI and zod-to-openapi

## Project Structure

```text
src/
  app.ts                 Express app configuration
  server.ts              Server bootstrap and CLI command runner
  common/                Shared errors, middleware, guards, utils, and types
  config/                Environment, logging, rate limiting, and Swagger setup
  database/              Database client, migrations, schema, and seed data
  modules/
    auth/                Registration, login, refresh, logout, and current user
    users/               User management APIs
    records/             Financial records APIs
    dashboard/           Analytics and reporting APIs
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 15 or newer

## Environment Variables

Create a `.env` file in the project root with the following values:

```env
NODE_ENV=development
PORT=5000
API_VERSION=v1

DATABASE_URL=postgresql://postgres:postgres@localhost:5434/finance_dashboard

JWT_ACCESS_SECRET=replace-with-at-least-32-chars-access-secret
JWT_REFRESH_SECRET=replace-with-at-least-32-chars-refresh-secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

COOKIE_DOMAIN=localhost
COOKIE_SECURE=false

CORS_ORIGIN=http://localhost:3000

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

LOG_LEVEL=debug
```

### Environment Notes

- `DATABASE_URL` must be a valid PostgreSQL connection string.
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` must each be at least 32 characters long.
- `COOKIE_SECURE` should be set to `true` when running behind HTTPS.
- `CORS_ORIGIN` supports comma-separated origins.

## Installation

```bash
npm install
```

## Running Locally

### Start PostgreSQL with Docker

```bash
npm run docker:up
```

The database is exposed on port `5434` locally and mapped to container port `5432`.

### Run Migrations

```bash
npm run db:migrate
```

### Seed Demo Data

```bash
npm run db:seed
```

### Start the API in Development

```bash
npm run dev
```

The API starts on `http://localhost:5000` by default.

## Docker

The repository includes a Docker Compose setup for both the application and PostgreSQL.

### Start Everything

```bash
npm run docker:up
```

### View Logs

```bash
npm run docker:logs
```

### Stop the Stack

```bash
npm run docker:down
```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the API with Nodemon and tsx |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server from `dist/server.js` |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Run database migrations |
| `npm run db:push` | Push schema changes to the database |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Seed demo users, records, and activity logs |
| `npm run test` | Run the test suite with Vitest |
| `npm run test:ui` | Run Vitest UI |
| `npm run docker:up` | Start the Docker stack |
| `npm run docker:down` | Stop the Docker stack |
| `npm run docker:logs` | Follow Docker logs |

## API Overview

Base path: `/api/v1`

### Public Routes

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Log in and receive tokens |
| `POST` | `/auth/refresh` | Refresh the access token |
| `POST` | `/auth/logout` | Log out the current session |
| `GET` | `/` | Service welcome endpoint |
| `GET` | `/health` | Health check |
| `GET` | `/api-docs` | Swagger UI |

### Authenticated Routes

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/auth/logout-all` | Revoke all refresh tokens for the current user |
| `GET` | `/auth/me` | Get the current user |
| `GET` | `/users` | List users |
| `POST` | `/users` | Create a user as admin |
| `GET` | `/users/:id` | Get a user by ID |
| `PATCH` | `/users/:id` | Update a user |
| `PATCH` | `/users/:id/password` | Update a user password |
| `DELETE` | `/users/:id` | Delete a user as admin |
| `POST` | `/records` | Create a financial record |
| `GET` | `/records` | List records |
| `GET` | `/records/:id` | Get a record by ID |
| `PATCH` | `/records/:id` | Update a record |
| `DELETE` | `/records/:id` | Delete a record |
| `GET` | `/dashboard/summary` | Financial summary |
| `GET` | `/dashboard/category-breakdown` | Category totals |
| `GET` | `/dashboard/trends` | Trend data |
| `GET` | `/dashboard/recent-activity` | Recent activity feed |

## Authentication

Most routes require a bearer access token in the `Authorization` header:

```http
Authorization: Bearer <access-token>
```

Authentication uses JWT access tokens plus refresh tokens stored in the database. Refresh tokens can also be sent through cookies.

## Authorization Model

The application supports these roles:

- `ADMIN`
- `ANALYST`
- `VIEWER`

Role checks are enforced in the user management layer, with admin-only restrictions on user creation and deletion.

## Validation and Error Handling

- Request payloads and query parameters are validated with Zod schemas.
- Invalid requests return structured validation errors.
- A global error handler formats application errors consistently.

## Logging and Observability

- HTTP requests are logged with express-winston.
- Application logs use Winston.
- Every request gets an `X-Request-ID` header for traceability.
- The `/health` endpoint reports service status, timestamp, uptime, and environment.

## Demo Credentials

After seeding, the following users are available:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@finance.com` | `Password123!` |
| Analyst | `analyst@finance.com` | `Password123!` |
| Viewer | `viewer@finance.com` | `Password123!` |
| Inactive | `inactive@finance.com` | `Password123!` |

## Database Workflow

Typical local workflow:

1. Start PostgreSQL with Docker.
2. Configure `.env`.
3. Run migrations.
4. Seed demo data if needed.
5. Start the API.

## Swagger Documentation

Swagger UI is available at `/api-docs` when the server is running. The OpenAPI spec is generated from the Zod schemas registered in each module.

## Postman

The repository includes `Finance-Dashboard-API.postman_collection.json` for manual API testing.

## Troubleshooting

- If the server exits immediately, verify that all environment variables are present and valid.
- If database startup fails, confirm PostgreSQL is running and `DATABASE_URL` points to the correct host and port.
- If port `5000` is already in use, stop the conflicting process or change `PORT`.
- If authentication fails, confirm the access token is being sent as a bearer token and the user account is active.

## License

ISC