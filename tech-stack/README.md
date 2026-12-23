# SpaceOva Technology Lab

This folder is the organized home for the technologies used to learn, prototype, and extend SpaceOva. It is intentionally separate from the live website so experiments cannot accidentally break the production experience.

## Start here

| Area | Technology | Purpose | Status |
|---|---|---|---|
| Frontend | TypeScript | Safer browser-side features and gradual migration from JavaScript | Integrated: shared navigation |
| Backend | Node.js + TypeScript | Future API services and trusted server-side logic | Scaffold only |
| Data | SQL | PostgreSQL queries, schema planning, and migrations | Reference only |
| Automation / AI | Python | Scripts, data tasks, and future AI integrations | Starter |
| Web services | Ruby | Server-side web and rapid application prototypes | Starter |\n| Web backend | PHP | Server-rendered web and backend learning examples | Starter |\n| Applications | Java | Typed application and service prototypes | Starter |\n| Systems | C++ | Algorithms and performance-focused experiments | Starter |\n| Applications | C# | .NET application and service prototypes | Starter |
| Product design | UI/UX | Design principles, tokens, and interaction consistency | Foundation |

## Recommended order

1. UI/UX foundation and shared design tokens.
2. TypeScript for new frontend modules; keep existing JavaScript working during migration.
3. SQL with reviewed migrations and Supabase Row Level Security.
4. Node.js for backend services only when hosting is available.
5. Python for isolated automation and AI workloads.
6. Use Ruby, PHP, Java, C++, and C# only for clearly scoped services or learning prototypes.

## Important deployment boundary

The public website is hosted on GitHub Pages, which serves static files. It does not run a persistent Node.js, Python, Ruby, PHP, Java, C++, or C# server. The backend examples in this folder are not deployed by GitHub Pages. A future service needs a suitable server/runtime host and environment-managed secrets.

The current production app continues to use its existing HTML, CSS, JavaScript modules, and Supabase integration. The shared navigation now has a TypeScript source at `js/navigation.ts`; GitHub Actions compiles it into the production `js/navigation.js` asset before publishing. The Technology Lab is available at `technology.html`. Other language folders remain isolated starters and do not change the live database.

## Safety rules

- Never put passwords, OAuth secrets, Supabase service-role keys, or private API keys in this repository.
- Use environment variables for local/server secrets.
- Review SQL and RLS policies before applying anything to Supabase.
- Keep prototypes isolated until they have tests and a deployment plan.
- Prefer one clear technology per responsibility; do not create duplicate backends.
