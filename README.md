# Social App Backend

[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=Tevinar-Sindbad_social_app_backend&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Tevinar-Sindbad_social_app_backend)

A NestJS backend demo for the clients `social_app` and `social_app_web` repositories.

## 1. Overview

social_app_backend currently covers four main capabilities:

- bearer-token authentication via Supabase Auth, mapped to internal user IDs
- profile onboarding with app-managed profile names
- post publishing with image uploads to GCS-compatible storage and cursor-paginated feeds
- chats with cursor-paginated history and SSE updates

The repository is intended as a technical codebase organized around explicit
architectural boundaries.

Learn more about architecture in [architecture.md](./architecture.md).

## 2. Tech Stack

- TypeScript / Node.js / NestJS
- PostgreSQL with SQL migrations
- GCS-compatible object storage for post images
- Supabase Auth for authentication and Pub/Sub-backed SSE fan-out for realtime
- Sentry for monitoring

## 3. CI

`.github/workflows/quality-checks.yml` runs on pull requests and pushes to
`main`. It verifies formatting, static analysis, type checks, tests with
coverage, SonarQube analysis, and a production build.

## 4. CD

This repository includes two manual GitHub Actions deployment workflows:

- `.github/workflows/deploy-gke.yml` deploys to the `staging` and
  `production` environments. Both of these environments run on GKE.
- `.github/workflows/deploy-dev.yml` deploys to the `development`
  environment. This environment runs on a VPS (a Google Compute Engine VM)
  and is started with Docker Compose instead of Kubernetes.

## 5. Testing

The repository currently includes a small set of representative tests as the
initial testing reference for this architecture.

Current examples exist in:

- `src/features/auth/**`
- `src/features/profile/**`

These committed tests are currently unit tests only.

See [architecture.md](./architecture.md) for the full testing strategy.

## 6. Getting Started

### Prerequisites

You need:

- Node.js
- npm
- Docker Desktop
- Supabase CLI for the local Auth stack
- Google Cloud CLI to run the local Pub/Sub emulator

The repository defines the expected Node and npm versions in
[`package.json`](./package.json). npm enforces these through
[`engine-strict=true` in `.npmrc`](./.npmrc), CI reads the Node version from
`package.json`, and [`nvm use`](./.nvmrc) can switch your local shell to the
tracked Node version. Use the same Node and npm versions locally to avoid
CI/local mismatches in dependency resolution, linting, tests, and builds.

### Repository installation

```bash
git clone https://github.com/Tevinar-Sindbad/social_app_backend.git
cd social_app_backend
nvm use
npm install
```

### Create local configuration one time

The backend reads runtime configuration from `.env` and secret files from
`.secrets/`.

Create your local environment file from the tracked template:

```bash
cp .env.example .env
```

The checked-in local template intentionally leaves `SENTRY_DSN` empty, so the
public default setup does not report to Sentry. You can still opt in locally
by setting `SENTRY_DSN` in your own `.env`.

Generate the required secret file:

```bash
mkdir -p .secrets && openssl rand -base64 32 | tr -d '\n' > .secrets/postgres_password.txt
```

Start Docker Desktop.

Start the tracked local Supabase Auth stack in a separate terminal:

```bash
supabase start
```

Then copy the local publishable key reported by the CLI into
`LOCAL_SUPABASE_PUBLISHABLE_KEY` in your `.env`.

Start the fake GCS server:

```bash
docker compose --env-file .env up -d fake-gcs
```

Create the fake storage bucket once:

```bash
curl -X POST \
  "http://127.0.0.1:4443/storage/v1/b?project=local-dev" \
  -H "Content-Type: application/json" \
  -d '{"name":"social-app-dev"}'
```

### Start the backend (VS Code version)

Prerequisite: Docker Desktop must be installed and running.

Launch the `Backend: Nest debug` configuration from VS Code. Its
pre-launch tasks start Docker dependencies, the local Supabase Auth stack, the
Pub/Sub emulator, the local chat topics, the `database: migrate` task, and the
auth logs before starting Nest in debug mode.

### Start the backend (manually)

Prerequisite: Docker Desktop must be installed and running.

Start PostgreSQL 16 and the fake GCS server:

```bash
docker compose --env-file .env up -d
```

Start the tracked local Supabase Auth stack in a separate terminal:

```bash
supabase start
```

Start the Pub/Sub emulator in another terminal:

```bash
gcloud beta emulators pubsub start \
  --host-port=127.0.0.1:8085
```

Create the local chat topics after the emulator is running:

```bash
npm run pubsub:init-topics
```

Apply migrations:

```bash
npm run database:migrate
```

Run the Nest server in watch mode:

```bash
npm run start:debug
```

### Swagger Documentation

In non-production environments, the API is also available through Swagger UI at:

- `http://localhost:3000/docs`

The raw OpenAPI specification is exposed at:

- `http://localhost:3000/docs-json`
- `http://localhost:3000/docs-yaml`
