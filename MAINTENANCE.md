# Samadhan360 Maintenance & Operations Guide

## Overview
Samadhan360 is a student prototype for centralized institution complaint monitoring. It uses Next.js 15 (App Router) and localStorage for demonstration persistence.

## Development & Setup
- **Dependencies**: Managed by `package.json`. Run `npm install` for dependencies.
- **Run Locally**: `npm run dev` (starts on port 3000).
- **Build**: `npm run build` (requires proper environment configuration).

## Engineering Safeguards
- **Error Boundaries**: `/app/error.tsx`, `/app/global-error.tsx`, and `/app/not-found.tsx` handle rendering failures.
- **Diagnostics**: Use `lib/logger.ts` for structured logging. Avoid `console.log` for production diagnostic paths.
- **Testing**: Run unit tests with `npx tsx --test lib/compliance.test.ts`.

## Deployment & Rollback
1. **CI/CD**: Ensure the deployment pipeline runs `lint`, `type-check` (via `tsc`), and `test` before allowing `npm run build`.
2. **Rollback**: If a deployment fails, revert to the last stable Git tag/commit and re-deploy.
3. **Database/State**: Since state is currently managed in `localStorage` for the prototype, database migrations are not applicable. If SQL (PostgreSQL/Supabase) is integrated in the future, follow standard Drizzle/SQL migration practices.

## Reporting Issues
To investigate a new error:
1. Reproduce in `dev` mode.
2. Check `logger` outputs in the browser console.
3. Add a regression test to `lib/compliance.test.ts`.
4. Fix and verify.
