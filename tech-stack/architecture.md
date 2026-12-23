# SpaceOva — technology map

## Current production path

Browser (HTML / CSS / JavaScript ES modules)
    -> Supabase Auth (Google and email)
    -> Supabase Data API / PostgreSQL (protected by RLS)
    -> Supabase Storage (member media)

GitHub Pages hosts the static frontend. The current site remains the source of truth while new code is introduced gradually.

## Planned evolution

- TypeScript: new frontend modules first, then migrate existing modules in small tested groups.
- Node.js: optional trusted API/service layer for operations that should not run in a public browser.
- SQL: reviewed database changes, indexes, constraints, and Row Level Security policies.
- Python: separate automation, data processing, and future AI tasks.
- Ruby / PHP / Java / C++ / C#: independent experiments or specialized services only when justified.
- UI/UX: consistent design tokens, accessible components, responsive layouts, and interaction patterns.

## Boundaries

Do not connect prototype services to production credentials by default. Do not apply sample SQL automatically. Every production database change requires review, a backup/rollback plan, and a test of the relevant RLS policies.
