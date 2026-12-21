# DARFUR HEALTH

A community-focused health services platform for the five states of Darfur. The application is an independent React + TypeScript + Vite codebase with Arabic/English support and a mobile-first responsive interface.

## Implemented application areas

- Public directory of approved health facilities, searchable by name, region, type, and locality.
- Patient email OTP registration and sign-in.
- Provider-access applications with administrator approval.
- Facility submissions and administrator review workflow.
- Provider facility management, branches, and staff permissions.
- Community health-support requests and an administrator queue.
- Arabic/English interface with RTL/LTR layout.

## Technology

- React 18 + TypeScript
- Vite
- Supabase Auth + PostgreSQL + Row Level Security
- GitHub for source control
- Vercel for preview/hosting

## Local setup

1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (Supabase publishable key; public client key only)
5. Run `npm run dev`.

## Build and validation

- `npm run build` runs TypeScript project checks and creates the production Vite build.
- GitHub Actions runs the same build on pushes and pull requests.
- Supabase schema changes are versioned under `supabase/migrations/`.

## Deployment

A Vercel preview snapshot was built successfully from the main branch. The Vercel project currently does not have GitHub repository write access, so this preview was uploaded as a source snapshot and will not automatically redeploy on Git pushes until the repository is connected in Vercel.

## Security

- Public frontend uses only the Supabase publishable key.
- Never expose a Supabase service-role key, private API key, password, or real `.env` file in browser code or Git.
- Privileged database functions must validate the caller's authenticated identity and role/ownership.
- Review Row Level Security policies before adding new public data or user-facing features.
