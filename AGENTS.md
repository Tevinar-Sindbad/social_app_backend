<!-- BEGIN:nestjs-agent-rules -->

# This is NOT the NestJS you know

This repository may use Node.js, NestJS, and package versions that differ from your training data. Read `package.json` before writing code and follow the APIs and patterns that match the current repo dependencies. Heed deprecation notices.

This repository uses project-specific architectural rules. Before making structural, transport, application, domain, infrastructure, or cross-feature changes, read `architecture.md` and treat its rules as mandatory.

When making code changes, validate the result with `npm run format:check`, `npm run lint:check`, `npm run typecheck`, and `npm test` before finishing. Use `npm run format` or `npm run lint` only when you intentionally want to apply fixes, because those scripts mutate files. If one of these checks is not relevant or cannot run, say so explicitly.

<!-- END:nestjs-agent-rules -->
