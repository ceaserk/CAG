# Candidate Assessment Group (CAG)

A modern, US-focused recruitment and candidate assessment platform.

## What is in the first build

- Premium responsive CAG public homepage and career opportunities page.
- Supabase-backed live vacancy listing (only published roles appear publicly).
- Private recruiter sign-in using Supabase Auth.
- Protected recruiter overview and vacancy management workspace.
- Create vacancy workflow with US locations, USD salary, employment/workplace type, deadline, description, responsibilities and qualifications.
- Draft vs. published job status; draft jobs remain private through row-level security.
- Database foundation for organizations, recruiters, jobs, screening questions, applications, application stage history, assessments, assessment questions and assessment attempts.
- Recruiter assessment builder for MCQ, written, aptitude and mixed formats, including question options, objective answer keys, points, time limits and auto-submit settings.
- Token-based candidate assessment invitations without candidate accounts, timed assessment pages, objective auto-scoring, written-response submission and recruiter grading.
- Row-level security enabled on all application tables.
- Profile administration uses trusted Supabase app_metadata for the Super Administrator role, never user-editable user_metadata.

## Stack

Next.js 15, React 19, TypeScript, Supabase Postgres/Auth/Storage, and a custom responsive CSS design system.

## Local setup

1. Use Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
5. Run `npm run dev` and open http://localhost:3000.

Never commit `.env.local`, service-role keys, passwords, candidate records, resumes or other personal information. Production secrets belong in the hosting provider's encrypted environment settings.

## Supabase setup status

The connected project has the core schema and security migrations applied. Anonymous database privileges are limited to published job and organization reads, published screening-question reads, and application submission. Candidate resumes are stored in a private bucket with row-level storage policies. The Supabase advisor flags the two intentionally public assessment RPCs because they use `SECURITY DEFINER` and are callable by anonymous candidates. They are token-gated with SHA-256 hashes of random 256-bit invitation tokens, return only candidate-safe question content, and never return answer keys. Review these controls and the advisor findings before production.

The Super Administrator can invite recruiter accounts from the team workspace after `SUPABASE_SERVICE_ROLE_KEY` is configured as a server-only hosting secret. Invitations are sent through Supabase Auth; the platform assigns the trusted `app_metadata.role` and matching `public.profiles` row. The initial Super Administrator account must be provisioned through a trusted Supabase admin process. Never set authorization roles in user-editable metadata.

## Production readiness

The connected Supabase project remains in EU West (Ireland), as selected by the project owner. This does not change the platform's US recruitment focus or functionality. Before accepting real candidate personal information, confirm applicable US privacy, contractual and cross-border data-transfer requirements with the organization's advisers.

Candidate self-service accounts are intentionally not part of the product: candidates should apply directly to a published vacancy without registering.

## Domain

Planned public domain: https://candidateassessmentgroup.com

## Candidate application flow

Candidates can open a published vacancy, review its full description and submit an application without creating an account. The application form accepts PDF/DOC/DOCX resumes up to 5 MB, optional cover letters, US contact/location details and job-specific screening questions. Resume files are stored in a private `candidate-resumes` bucket. Anonymous users can upload but cannot read candidate files or application records; active recruiters can read private resumes. Public application inserts are restricted by RLS to live, in-deadline vacancies.

Application submissions now run through a server action, which validates the live vacancy and screening answers, uploads the resume to private storage, and stores the application. Optional transactional email is wired through Resend: set `RESEND_API_KEY`, `CAG_FROM_EMAIL`, `CAG_SITE_URL`, and optionally `CAG_RECRUITER_NOTIFICATION_EMAIL` in the hosting environment. Verify the sender domain with Resend before enabling delivery. Without those environment variables, candidates still see an on-screen confirmation and recruiters can copy assessment links manually. Assessment authoring, secure invitation-link generation, candidate assessment delivery, timed attempts, objective scoring and recruiter manual grading are implemented. Add CAPTCHA/rate limiting and malware scanning for uploaded resumes before opening the form to high-volume traffic.
