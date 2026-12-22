# SpaceOva

**Explore Beyond Limits.**

SpaceOva is an All-in-One Platform that combines a public creator portfolio, private personal workspace, and a community for members.

## Architecture

- Frontend: HTML, CSS, and vanilla JavaScript (ES modules)
- Hosting: GitHub Pages
- Backend: Supabase (PostgreSQL, Authentication, Storage, and Data API)
- Authentication: Email/password and Google OAuth through Supabase Auth
- Languages: English default, Arabic secondary
- Themes: Light and dark, shared preference manager
- Responsive design: Desktop, tablet, and mobile

## Platform areas

- **Public Space:** creator profile, published projects, journal, skills, and contact.
- **Personal Space:** account profile, private projects, tasks, notes, dashboard, and preferences.
- **Community Space:** public member profiles and community updates.

## Data model

Existing public content tables remain in place:
- `projects`, `posts`, and `contact_messages`

New member workspace tables:
- `member_profiles` — public identity settings and member directory.
- `workspace_projects` — member-owned projects, with optional public visibility.
- `workspace_tasks` — private, account-synced tasks.
- `workspace_notes` — private, account-synced notes.
- `community_posts` — member-owned public updates.

All new public-schema tables have Row Level Security enabled. Ownership policies use `auth.uid()`; public reads are limited to public profiles, public projects, and community posts. Private notes and tasks are only readable by their owner.

## UI/UX Lab\n\nThe interactive component playground lives in [`uiux-lab.html`](./uiux-lab.html), with reusable design patterns, form controls, feedback states, responsive behavior, and accessibility examples.\n\n## Technology lab

The organized starter files for the requested technology stack live in [`tech-stack/`](./tech-stack/README.md). Each language has a clearly separated purpose and starter example. These are isolated learning/prototype files; they do not replace or alter the current production frontend or Supabase database.

## Development status

The All-in-One foundation is being implemented incrementally. The workspace and community interfaces are connected to Supabase. Remaining work includes deeper browser/device testing, auth edge-case testing, content moderation and anti-spam controls, and production readiness checks.

## Security principles

- Never expose Supabase service-role or secret keys in public frontend code.
- Use only the Supabase publishable key in the browser.
- Keep authorization decisions in RLS policies and trusted app metadata, not user-editable profile metadata.
- Keep private member data private by default; public member profiles require an explicit opt-in.
- Respect reduced-motion preferences and keep the experience performant.
