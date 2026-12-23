# Backend — Node.js + TypeScript

This is a separate API starter, not part of the GitHub Pages frontend. GitHub Pages cannot run this server. Deploy it only to a server-capable host after adding authentication, rate limits, logging, and environment-managed secrets.

## Local setup

```sh
npm install
npm run dev
```

Health check: `GET /health`.

Do not add Supabase service-role keys to frontend code. If this service later needs privileged access, keep credentials in the host's secret manager and validate every user request.
