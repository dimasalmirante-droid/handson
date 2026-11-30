# Handson

Student-first early-career talent platform for Mozambique. This repository contains the student and administrator web application served at **app.handson.cloud**. The public marketing site (landing page, About, Contact, Privacy Policy, Terms) runs on WordPress at **handson.cloud**.

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation and design system | Done |
| 2 | Authentication (Google, email/password) | Done |
| 3 | Database, Row Level Security | Done |
| 4 | Six-step student onboarding, with an optional CV start (`/onboarding/cv`) that reads PDF/DOCX CVs on the server and suggests name, phone, LinkedIn, institution and skills for the student to confirm | Done |
| 5 | Student dashboard | Done |
| 6 | Document management | Done |
| 7 | Admin portal | Done |
| 8 | Testing and deployment readiness | Done — see [docs/go-live.md](docs/go-live.md) |


## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript
- Tailwind CSS 4, design tokens in `src/app/globals.css`
- Self-hosted fonts: Bricolage Grotesque (headings), Inter (text)
- Supabase (Postgres, Auth; Storage from Phase 6) via `@supabase/ssr`, Google OAuth, Zod
- Hosted on Vercel

## Getting started

Requirements: Node.js 20.9 or later, npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Lint |
| `npm test` | All tests (Vitest) |
| `npm run test:db` | Database tests: migrations, RLS, consent, completion, admin, storage, employer foundation, legal acceptance, backward compatibility (in-memory Postgres) |
| `npm run test:e2e` | End-to-end tests (Playwright). See Testing below |

## Project structure

```
src/
  app/
    (auth)/login, (auth)/register   Sign-in and sign-up (UI only in Phase 1)
    design-system/                   Internal component reference
    globals.css                      Design tokens
  components/
    ui/                              Button, Field, Input, Select, Checkbox, Card, Badge, Progress, Alert, Stepper, EmptyState
    brand/                           Wordmark
    layout/                          App header and footer
    auth/                            Google sign-in button
  i18n/                              Locale config and message catalogues (en; pt prepared)
  lib/                               Site constants (Mozambique market defaults), utilities
```

## Design system

Tokens and guidance live in the **Handson** design system (Claude artifact) and are mirrored in `src/app/globals.css`. The WordPress site uses the same values. Visit `/design-system` locally to see every component.

## Localisation

Portuguese is the default; English is available from the PT · EN switcher and the student's settings. The choice is kept in the `handson_locale` cookie and, for students, in `profiles.preferred_locale`.

Texts are written in English in the code and translated through `src/i18n/messages/pt.json`, keyed by the English text:

- Server components: `const t = await getT()` (`@/i18n/server`), then `t("Save changes")`.
- Client components: `const t = useT()` (`@/i18n/client`).
- Texts that arrive as data (validation and server messages, labels from lists) are translated where they are shown: `Field`, `Alert`, `Badge`, `PageHeader` and `Panel` translate string labels, hints and messages, and `<T>` wraps any other text.
- Placeholders: `t("Step {step} of 6", { step })`. A catalogue key with placeholders also translates messages that were filled in before translation (for example server messages).

`src/i18n/__tests__/catalogue.test.ts` fails when a student-facing text has no Portuguese translation. The administrator and employer areas are English for now.

Market defaults (Mozambique, +258, MZN, Africa/Maputo) are in `src/lib/site.ts`.

## Environment variables

See `.env.example`. The Supabase service-role key and `RESEND_API_KEY` are server-only and must never be exposed to the browser. Set `RESEND_API_KEY` in Vercel Preview and Production to enable employer invitation emails.

## Authentication

Supabase Auth with two methods: **Continue with Google** and **email/password with mandatory email verification**.

| Route | Purpose |
|---|---|
| `/register`, `/login` | Sign-up and sign-in (Server Actions, Zod validation) |
| `/check-email` | Shown after email sign-up |
| `/auth/confirm` | Verification and password-reset email links (`token_hash`, works across devices) |
| `/auth/callback` | Google OAuth return |
| `/forgot-password`, `/reset-password` | Password reset |
| `/onboarding`, `/dashboard` | Protected. First-time users go to onboarding, returning users to the dashboard |

Security notes:
- `src/proxy.ts` refreshes the session and redirects signed-out users; every protected page also calls `requireUser()` on the server, and the database enforces Row Level Security.
- An unverified email is never treated as signed in (`getCurrentUser()` checks `email_confirmed_at`).
- Sign-up and password-reset responses are identical whether or not an account exists.
- `next` redirect parameters are restricted to same-site paths (`safeNextPath`).

### Database migrations

SQL migrations live in `supabase/migrations/`. They are applied to staging and production only through the **Database migrations** GitHub Actions workflow, which verifies each database before changing it. See [docs/database-migrations.md](docs/database-migrations.md).

| Migration | Contents |
|---|---|
| `20261109000100_profiles.sql` | `profiles` table, auto-creation on sign-up, own-row RLS |
| `20261109000200_core_schema.sql` | Student records, catalogues, consent, admin roles, audit log, RLS, completion function |
| `20261109000300_reference_data.sql` | Mozambique reference data (EN + PT) |
| `20261109000400_storage.sql` | Private `documents` and `avatars` buckets with own-folder access policies |
| `20261109000500_admin.sql` | Admin search, statistics, verification, account and role functions; suspended accounts cannot write |
| `20261109000600_maintenance.sql` | Orphaned-file listing and safe removal for super admins |
| `20261110000100_consent_user_id.sql` | Module 2 · Consent records keyed on the account (`user_id`); `profile_id` kept for compatibility; deleting a profile keeps consent history |
| `20261110000200_legal_documents.sql` | Module 2 · Versioned Terms and Privacy Notice; per-document acceptance of the exact current version |
| `20261110000300_accounts.sql` | Module 2 · One record per account; account-level suspension across all workspaces (mirrored to `profiles.account_status`) |
| `20261110000400_employer_foundation.sql` | Module 2 · Companies, members, roles, invitations (hashed tokens), workspaces, tenant isolation |
| `20261115000100_company_admin_invitation_lifecycle.sql` | Module 2 · First Company Admin invitation, secure token rotation, delivery tracking and revocation |

## Database schema

| Group | Tables |
|---|---|
| Student | `profiles`, `education_records`, `student_skills`, `professional_interests` (+ `interest_industries`, `interest_job_functions`, `interest_locations`), `experiences`, `documents`, `notifications`, `consent_records` |
| Reference | `provinces`, `institutions`, `qualification_types`, `fields_of_study`, `skill_categories`, `skill_catalogue`, `industries`, `job_functions` |
| Administration | `administrator_roles`, `audit_logs` |

Every table has Row Level Security:
- Students read and write only rows where `profile_id = auth.uid()`; anonymous visitors have no access.
- Verification, account status and employer visibility cannot be written by students (column-level grants). Visibility changes only through `set_employer_visibility()`, which appends to `consent_records`.
- Administrators (`reviewer` < `admin` < `super_admin`) are identified from `administrator_roles` by `has_admin_role()` / `is_admin()`. Admins can read student data; only super admins can read `audit_logs`. Role changes are audited automatically; other actions via `log_admin_action()`.
- Consent records and audit logs are append-only.
- Editing a verified education record or document resets it to `unverified`.
- Row limits per student guard against abuse (10 education, 50 skills, 30 experiences, 30 documents).
- Document `storage_path` must start with the owner's user ID (`<uid>/…`), matching the private storage layout in Phase 6.

### File storage

- Buckets `documents` (PDF, Word, JPG, PNG; 10 MB) and `avatars` (JPG, PNG, WebP; 2 MB) are private.
- Paths: `<user_id>/<document_type>/<uuid>.<ext>` and `<user_id>/avatar/<uuid>.<ext>`. Storage policies allow students only their own folder; administrators can read.
- Upload flow (`src/app/(app)/files/actions.ts`): the server validates name, type and size and issues a one-time signed upload URL; the browser uploads directly to Storage (avoiding Vercel's ~4.5 MB request limit); the server then checks the stored size, type and the file's first bytes (magic numbers) and records it, deleting anything that fails.
- CV, transcript and cover letter are single files (a new upload replaces the old one); certificates and other documents can be multiple.
- Downloads go through `/files/<id>`, which checks access via RLS and redirects to a signed URL valid for 60 seconds. No permanent public URLs exist.

### Profile completion

`profile_completion(profile_id)` returns the total and a per-section breakdown with missing items. It runs with the caller's permissions, so students see only their own score.

| Section | Weight | Rule |
|---|---|---|
| Personal information | 15% | Proportional: first name, surname, date of birth, nationality, province (Mozambique), city, phone |
| Academic background | 20% | At least one education record |
| Skills | 15% | Proportional up to 3 skills |
| Professional interests | 15% | Proportional: industries, job functions, work arrangements, availability, preferred locations |
| Experience | 15% | At least one record (internship, volunteering, project, activity, job) |
| Documents and portfolio | 20% | CV 10%, academic transcript 10% |

## Admin portal

`/admin` (non-administrators receive a 404). Every role check happens on the server and again inside the database function; sensitive actions are written to `audit_logs`.

| Capability | Reviewer | Admin | Super admin |
|---|---|---|---|
| Overview, search and filter students, review profiles, open documents | ✓ | ✓ | ✓ |
| Verify or reject profiles, qualifications and documents (student notified) | ✓ | ✓ | ✓ |
| Suspend or reactivate accounts (reason required) | | ✓ | ✓ |
| CSV export of filtered students (max 5,000 rows) | | ✓ | ✓ |
| Manage administrators, read the audit log | | | ✓ |

Audited actions include profile views, document opens, verification changes, suspensions, exports and role changes. Suspended students are signed out and RLS blocks their writes. CSV cells are protected against formula injection.

### First administrator

Run once in the SQL Editor after the person has signed up (replace the email):

```sql
insert into public.administrator_roles (user_id, role, note)
select id, 'super_admin', 'Initial administrator' from auth.users where email = 'you@example.com';
```

### Supabase dashboard settings

1. **Authentication → URL Configuration**
   - Site URL: `https://app.handson.cloud`
   - Redirect URLs: `https://app.handson.cloud/**`, `https://handson-ten-eta.vercel.app/**`, `http://localhost:3000/**`
2. **Authentication → Sign In / Providers → Email**: enable, **Confirm email** on, minimum password length 8.
3. **Authentication → Emails → Templates** (links use `token_hash` so they work on any device):
   - Confirm signup, link: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
   - Reset password, link: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
   - Change email address, link: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email_change&next=/dashboard/settings`
4. **Authentication → Sign In / Providers → Google**: enable, paste the Google Client ID and Client Secret.
5. **Authentication → Emails → SMTP Settings**: custom SMTP (see below). The built-in sender is rate-limited and not for production.

### Google OAuth (Google Cloud Console)

1. Create a project, then **Google Auth Platform → Branding**: app name `Handson`, support email, home page `https://handson.cloud`, privacy policy `https://handson.cloud/privacy-policy/`, terms `https://handson.cloud/terms/`, authorised domains `handson.cloud` and `supabase.co`.
2. **Audience**: External. Publish the app when ready for real users.
3. **Data Access**: scopes `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
4. **Clients → Create client → Web application**:
   - Authorised JavaScript origins: `https://app.handson.cloud`
   - Authorised redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`

### Transactional email (Resend)

1. Add domain `handson.cloud` in Resend and create the DNS records it lists in Hostinger. Resend uses the `send.` subdomain for its MX and SPF records, so the existing mailbox for hello@handson.cloud is not affected.
2. Create an API key with sending access.
3. Supabase SMTP settings: host `smtp.resend.com`, port `465`, username `resend`, password = the API key, sender email `hello@handson.cloud`, sender name `Handson`.
4. Employer invitation emails are sent by the application through the Resend HTTP API. Add the same sending key as the server-only `RESEND_API_KEY` variable in Vercel Preview and Production. The application sends from `Handson <hello@handson.cloud>`; verify this sender/domain in Resend first. This is separate from Supabase Auth SMTP configuration.

## Testing

| Suite | Command | What it covers |
|---|---|---|
| Unit | `npm test` | Validation (auth, every onboarding step), phone numbers, file-type checks, CSV safety, redirect safety |
| Database | `npm run test:db` | Applies all migrations to in-memory Postgres; RLS isolation between students, protected columns, consent, admin roles, suspension, audit log, storage folders, completion scoring |
| End-to-end | `npm run test:e2e` | Public pages, server-side validation, access control, security headers and CSP, mobile layout; student journey (autosave and resume, upload and private download, content-type rejection, privacy consent) and admin journey (search, profile, CSV) when test accounts are set |

End-to-end tests build and start the app on port 3100 unless `E2E_BASE_URL` is set. Student and admin journeys need `E2E_STUDENT_EMAIL`, `E2E_STUDENT_PASSWORD`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD` for dedicated test accounts.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, type-check, unit and database tests, a production build and the end-to-end suite on every push to `main`.

## Deployment

Deployed on Vercel from the `main` branch; `app.handson.cloud` points to Vercel via a CNAME in Hostinger.

Vercel environment variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production uses production Supabase; Preview uses staging). `NEXT_PUBLIC_APP_URL` is set to `https://app.handson.cloud` in Production. The server-only `RESEND_API_KEY` is required in Preview and Production for employer invitation emails. Go-live checklist: [docs/go-live.md](docs/go-live.md).
