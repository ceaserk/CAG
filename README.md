# Candidate Assessment Group (CAG)

A modern recruitment and candidate assessment platform for the United States market.

## Product direction

- Premium navy, royal-blue, champagne-gold and white visual identity.
- Public candidate experience: discover live vacancies and apply without creating an account.
- Private recruiter workspace for vacancy management, candidate pipelines, screening and assessments.
- US-focused locations, USD compensation and US date conventions.
- Four recruiter accounts plus a Super Administrator role (provisioned securely; no credentials are stored in this repository).

## Technology

- Next.js App Router + React + TypeScript
- Supabase Postgres, Auth and Storage
- Responsive custom CSS design system

## Local setup

1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Supabase project URL and publishable key to `.env.local`.
5. Run `npm run dev` and open http://localhost:3000.

Never commit `.env.local`, service-role keys, passwords, candidate records, resumes or other personal data. Configure production secrets in the hosting provider's environment settings.

## Current implementation status

The public CAG brand homepage, jobs landing page, responsive styling and recruiter sign-in entry screen are scaffolded. Recruiter authentication, role-based access control, vacancy CRUD, candidate applications, secure file storage, assessment workflows, email delivery and reporting are the next implementation milestones. The sign-in screen is intentionally disabled until real authentication and authorization are configured; it is not a fake login.

## Data residency

The currently connected Supabase project is in the EU West (Ireland) region. Review US data-residency, contractual and privacy requirements and choose an appropriate US-hosted production project before collecting real candidate personal information.

## Domain

Planned public domain: https://candidateassessmentgroup.com
