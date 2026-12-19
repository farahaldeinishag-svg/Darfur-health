# DARFUR HEALTH

A community-focused health services directory for the five states of Darfur.

## Project status

The repository is initialized. The application is being built as an independent React + TypeScript + Vite project, with Arabic and English support and a mobile-first layout.

## Planned capabilities

- Public directory of approved health facilities only.
- Search by facility name, region, facility type, and locality.
- Provider accounts and pending facility submissions.
- Admin review workflow using the Supabase `review_health_facility` RPC.
- Arabic/English interface with RTL/LTR layout.

## Setup

1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set the Supabase URL and public publishable key.
4. Run `npm run dev`.

Never commit private keys, service-role keys, passwords, or real `.env` files.
