# SpaceOva

**Explore Beyond Limits.**

SpaceOva is a personal creator website for Aban Ahmed Mohamed, built around a cosmic-purple visual identity.

## Architecture

- Frontend: HTML, CSS, and vanilla JavaScript (ES modules)
- Hosting: GitHub Pages
- Backend: Supabase (PostgreSQL, Authentication, Storage, and APIs)
- Languages: Arabic and English
- Themes: Dark and light

## Product principles

- Public visitor experience with a private administrator account
- No public visitor registration
- Supabase Row Level Security (RLS) for data protection
- Never expose Supabase service-role or other secret keys in frontend code
- Respect reduced-motion preferences and keep the experience performant

## Development status

Repository initialized. Frontend integration, administrator authentication, and deployment configuration are tracked as upcoming implementation work.

## Security

Only publish the Supabase project URL and publishable/anon key in the public frontend. Keep privileged keys and credentials out of Git history.
