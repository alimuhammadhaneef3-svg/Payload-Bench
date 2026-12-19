# Payload Bench

Design API scenarios. Generate tests. Catch frontend failures.

## Features
- Supabase Auth (Login, Signup, Forgot/Reset Password)
- OpenAPI 3.x JSON/YAML import & endpoint explorer
- Live API browser console (with CORS/error handling)
- Deterministic scenario engine (9 resilience categories)
- Scenario Editor & Coverage Matrix
- MSW, Vitest, and Playwright test generation + ZIP export
- Usage & Limits dashboard
- Row Level Security (RLS) on every table

## Local Development
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
3. `npm run dev`

## Tests
`npm test` — runs Vitest unit tests for the scenario engine.

## Build
`npm run build` — outputs production files to `dist/`.

## Deployment (Cloudflare Pages)
- Connect this repo to Cloudflare Pages
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`