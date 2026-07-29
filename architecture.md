# Architecture

This document defines the project structure, layer responsibilities,
dependency rules, and runtime conventions used by `social_app_backend`.

## 1. Goals

The architecture is designed to provide:

- clear ownership of code
- explicit boundaries between transport, application orchestration, domain
  rules, and infrastructure
- low coupling between features
- predictable data flow
- scalability without widespread rewrites
- simple local development with a real database and storage-like adapter

### Layer Consistency Rule

The layers of this architecture are mandatory because they provide consistency
across features.

Even when one layer is only a thin pass-through for a specific feature today,
it should still exist if it belongs to the reference architecture.

That consistency gives three benefits:

- it keeps the same mental model from one feature to another
- it makes it obvious which layer should call which other layer
- it leaves room for future logic to be added in the correct place without
  reshuffling the whole structure later

## 2. Responsibility Zones

### `database-migrations/`

Purpose:

- hold database assets

Typical contents:

- ordered SQL schema changes

### `scripts/`

Purpose:

- hold operations outside the app runtime

Must not contain:

- Nest controllers
- runtime feature logic
- application services

### `supabase/`

Purpose:

- hold local Supabase CLI configuration for authentication

Rule:

- this backend uses Supabase only for auth
- Supabase is not the app database, not the app storage system, and not the
  owner of app business data
- PostgreSQL migrations and app-owned persistence stay in this repository
  outside the Supabase stack

### `src/main.ts`

Purpose:

- bootstrap the Nest application
- enable graceful shutdown
- attach the configured logger
- start the HTTP server on the configured port

Rule:

- `main.ts` starts the app; it does not own business logic

### `src/app/bootstrap/`

Purpose:

- act as the composition root
- assemble global modules and providers
- register cross-cutting concerns such as config, logging, shared modules, and
  global exception filters

Current state:

- this repository keeps `app/` minimal and uses it mostly for bootstrap

Evolution rule:

- add wider `app/` orchestration only when a concern truly spans multiple
  features

### `src/core/`

Purpose:

- hold passive, feature-agnostic technical building blocks

Typical contents in this repository:

- configuration helpers and environment enums
- shared use-case contracts
- PostgreSQL module/provider/service
- storage module/provider/service

Must not contain any feature layer object.

### `src/app/presentation/filters/`

Purpose:

- own application-level HTTP exception boundaries
- compose feature-owned public error mappings into one global transport mapper

Typical contents in this repository:

- the global HTTP request exception filter
- the central error-to-exception mapper
- shared typing for feature-owned expected error mapping definitions

Rule:

- this layer belongs to `app/`, not `core/`, because it composes feature-owned
  presentation error mappings

### `src/features/*/presentation/`

Purpose:

- expose a feature to the outside world

Typical contents:

- controllers
- DTOs
- guards
- decorators
- expected error mapping tables
- response mappers

Responsibilities:

- receive request data from params, query, body, headers, or multipart input
- validate and transform transport input
- call application use cases
- shape the transport response
- expose feature-owned public error mappings for the global HTTP boundary

Must not contain:

- persistence logic
- JWT creation logic
- direct database queries
- domain orchestration

Error-handling rules:

- do not create business errors here
- let Nest validation handle request-shape issues
- let known business failures bubble to the global HTTP boundary, where they
  are mapped into HTTP responses

HTTP boundary behavior in this repository:

- feature-owned public error mappings live in
  `src/features/*/presentation/errors/*-error-mappings.ts`
- the app-level HTTP boundary is implemented by
  `src/app/presentation/filters/global-http-request-exception.filter.ts` and
  `src/app/presentation/filters/error-to-exception.mapper.ts`
- validation errors become `400`
- known business failures are mapped to stable public codes and status codes
- unexpected failures become `500` and are logged with stack traces

### `src/features/*/application/`

Purpose:

- orchestrate what the feature does in response to a command, query, or
  subscription

Typical contents:

- use cases
- ports
- pagination helpers
- feature-level result types

Responsibilities:

- coordinate domain objects and infrastructure capabilities
- expose stable business outcomes to callers
- define dependency contracts through ports

Important note:

- this layer should stay transport-agnostic
- Nest DI decorators may appear as wiring metadata

Why `ports/` and not only `repositories/`:

- not every dependency is persistence
- a port may represent a repository, access-token verifier, event bus, storage
  adapter, URL signer, or other capability the application needs

Port organization rule:

- prefer one capability per file
- keep the symbol, interface, and closely related types together

Error-handling rules:

- create application-layer errors only when a use case must expose a stable
  business outcome to its caller
- catch lower-level failures only when converting them into business meaning or
  when hiding sensitive implementation details
- expected business or security outcomes may be logged as warnings when that is
  operationally useful, but they do not need stack traces

### `src/features/*/domain/`

Purpose:

- hold the core business concepts and invariants of the feature

Typical contents:

- entities
- value objects
- domain events
- pure domain services when needed
- invariant-driven domain errors

Entities:

- represent business concepts with identity
- own lifecycle and identity-related rules

Value objects:

- represent business concepts defined by value rather than identity
- encapsulate validation and small invariants

Examples from this repository:

- `Email`
- `Name`
- `PostTitle`
- `ChatMembers`
- `ChatMessageContent`

Rule:

- invalid business values should be rejected as early as possible inside the
  domain
- domain errors should be created where invariants are broken, not reworded or
  caught again inside the domain
- the domain must not log

### `src/features/*/infrastructure/`

Purpose:

- implement the concrete technical capabilities required by the feature

Typical contents in this repository:

- PostgreSQL readers and writers
- Supabase access-token verifiers
- GCS-backed storage adapters
- Pub/Sub-backed realtime adapters

Responsibilities:

- implement `application/ports/`
- translate external systems into application/domain-friendly data
- keep third-party and transport details out of higher layers

Error-handling rules:

- follow the application-port contract for expected scenarios
- wrap technical failures only when extra safe context is genuinely helpful
- never leak secrets through error messages or logs
- log only handled technical situations that the global exception filter would
  not explain well enough on its own

## 3. Dependency Rules

The default business-flow direction is:

```text
Presentation
↓
Application
↓
Domain
```

Infrastructure is a technical implementation detail that depends on
application contracts and, when necessary, on domain types for mapping and
reconstitution.

Practical dependency rules:

- `core/` must not depend on `app/` or `features/`
- `app/bootstrap` may depend on `core/` and feature modules
- `presentation/` should normally call its own feature application layer
- `application/` may depend on its own feature domain layer
- `application/` may depend on other features through application-level exports
  when cross-feature coordination is needed
- `domain/` must not depend on `presentation/`, `application/`,
  `infrastructure/`, `core/`, or other feature internals
- `infrastructure/` implements application ports and may use its own domain
  types
- feature presentation should not depend on another feature's presentation
  layer, except for clearly owned shared transport helpers
- repositories and adapters must never be called directly from controllers

## 4. Cross-Feature Boundaries

Default rule:

- do not let one feature call another feature directly; when a concern spans
  multiple features, orchestrate it from `app/`, which is the global
  orchestration layer, instead of depending on another feature's private
  internals

Why:

- it keeps orchestration decisions inside the owning feature
- it avoids leaking private persistence details
- it prevents other features from reaching directly into controllers or
  infrastructure adapters

You can share:

- application layer
- domain layer

Do not share:

- presentation layer
- infrastructure layer

## 5. Runtime and Data Flow

### HTTP Command Flow

1. a request enters a controller in `presentation/`
2. Nest validation and DTO mapping normalize the transport input
3. guards and decorators resolve authenticated context when needed
4. a use case in `application/` orchestrates the operation
5. domain objects validate invariants
6. infrastructure adapters fulfill ports for persistence, security, storage, or
   realtime broadcasting
7. the controller maps the result to response DTOs
8. thrown errors reach the global HTTP boundary when they are not handled

### Auth Flow

The authentication feature follows these principles:

- clients authenticate outside this backend through Supabase Auth
- protected routes receive `Authorization: Bearer <access-token>`
- the access-token guard resolves that bearer token into one authenticated
  internal app user id
- the external provider subject is not used directly as the app user id
- local development verifies tokens through the local Supabase Auth server
- non-local environments verify JWTs against the Supabase JWKS endpoint
- the verified external identity is synchronized into the app-owned user model

Result:

- the backend keeps stable internal user ids instead of leaking provider ids
- one app user can later link multiple external identities such as
  email/password, Google, or Apple without changing the app-owned user id
- profile data remains app-owned even though authentication is delegated

### Realtime Pattern

When a feature needs durable server-pushed updates, this backend uses a
transactional outbox plus Pub/Sub plus SSE pattern:

- writes persist business data and durable outbox rows in the same PostgreSQL
  transaction
- the background outbox publisher forwards those events to shared Pub/Sub
  topics
- each app instance consumes those topics through its own subscriptions
- matching events are forwarded to local SSE subscribers as
  `text/event-stream`

This keeps realtime delivery aligned with durable writes without coupling HTTP
request handling to in-process event fan-out.

### Media Storage Pattern

When a feature owns uploaded files or images, this backend applies two
important patterns:

- if persistence fails after upload, the use case performs best-effort cleanup
- file reads return a redirect or signed URL instead of proxying file bytes
  through the backend when that is sufficient

## 6. Error Handling and Logging

### Global Rules

- if an error cannot be corrected automatically, rethrow it
- preserving the original stack trace is more valuable than swallowing the
  failure too early

### Logging rules

- startup failures are caught in `src/main.ts`, logged, and sent to Sentry
- unexpected HTTP request failures are logged and sent to Sentry by
  `src/app/presentation/filters/global-http-request-exception.filter.ts`
- background workers must own their failure boundary, log unexpected runtime
  errors, and send them to Sentry
  - current examples: Pub/Sub runtime failures in
    `src/core/pubsub/pubsub-runtime.service.ts` and outbox loop failures in
    `src/core/outbox/outbox-publisher.service.ts`
- any new background runtime (cron, queue, external listener, etc.) must add a
  dedicated boundary like Pub/Sub and outbox
- all remaining unhandled process-level failures fall back to
  `registerFatalProcessHandlers()` in `src/main.ts`, which logs to stderr,
  reports to Sentry, and terminates the process

## 7. Naming Conventions

Use-case naming:

- `Create...UseCase` for writes
- `Get...UseCase` for one-shot reads
- `SubscribeTo...UseCase` for streams and SSE

Adapter naming:

- `Postgres...` for PostgreSQL adapters
- `Supabase...` for Supabase-auth adapters
- `Gcs...` for cloud storage adapters
- `PubSub...` for Pub/Sub-backed realtime adapters

Other conventions:

- keep migrations ordered with numeric prefixes such as `001_...sql`

## 8. Testing Strategy

Use Jest as the main TypeScript testing stack for assertions, mocks, and test
execution.

Prefer three test types:

- unit tests for small isolated logic, especially domain and application code
- integration tests for real wiring and real infrastructure behavior
- end-to-end tests for full HTTP flows through the booted Nest app

Testing priorities:

- test domain value objects, entities, and invariants the most, because they
  hold the core business rules and are cheap to verify in isolation
- test application use cases heavily by mocking ports, because they own
  orchestration decisions and should be checked without real infrastructure
- prefer integration tests over unit tests for PostgreSQL adapters and other
  infrastructure whose value depends on real SQL, transactions, wiring, or
  external-system behavior, because mocked unit tests give weak confidence.
  A mocked unit test can still pass while all of those are broken in reality.
  So it proves that your code and your fake dependency agree, not that
  PostgreSQL, Pub/Sub, or another real dependency will behave correctly.
- use e2e tests sparingly for high-confidence critical flows such as auth,
  route protection, and end-to-end request/response behavior, because they are
  the slowest and most expensive tests to maintain

## 9. Adding or Evolving a Feature

Recommended sequence:

1. create the feature module and its four internal layers
2. define the use cases and the ports the feature needs
3. create entities and value objects for the business invariants
4. implement infrastructure adapters behind the ports
5. add SQL migrations for persistence changes
6. expose the feature through controllers, DTOs, guards, and response mappers
7. wire the module into `app/bootstrap/app.module.ts`
8. update the error mapper if new public business errors must surface ove
