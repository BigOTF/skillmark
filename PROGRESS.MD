# Skills Assessment Platform — Progress Log

Multi-tenant skills assessment SaaS. Source docs: BRD, FRS, User Stories &
Use Cases (IDs like PA-xx/OA-xx/SM-xx/XC-xx/UC-xx referenced below come
from those). Stack: Next.js (App Router, Server Actions, React 19),
Supabase (Postgres + Auth + RLS), Tailwind (plain utility classes, slate
palette), Iconify, Framer Motion (available, used sparingly), Resend as
Supabase's custom SMTP provider. Deadline: Thursday, deployed to a free
host (Vercel), live URL + admin credentials to be submitted.

## Phase 1 — DONE

**Schema** (`supabase/schema.sql`): all 15 BRD entities (§7) — tenants,
users, framework_versions, levels, skill_categories, skills, skill_levels,
indicators, evidence_prompts, industry_templates, industry_template_skills,
tenant_skills, role_profiles, role_profile_skills, career_paths,
assessment_campaigns, campaign_skills, campaign_participants, assessments,
assessment_evidence, corroborations, assessed_levels, learning_resources,
learning_resource_mappings, audit_logs. RLS on every tenant-scoped table
(NFR-01) via `auth_user_tenant_id()` / `auth_user_role()` helper functions,
platform_admin bypass throughout.

**Seed** (`supabase/seed.sql`): one published framework version, 7 generic
levels, 3 skills (2 technical, 1 behavioral), one industry template ("IT &
Software Delivery"). Only the Software Engineering skill has full
skill_levels + an evidence prompt per level — the other two are
selectable but not deep enough to run a real assessment against yet.

**Auth/RBAC scaffold**: `lib/supabase/client.ts` / `server.ts` (session
clients), `lib/supabase/admin.ts` (service-role, invite-only use),
`lib/supabase/middleware.ts` + root `middleware.ts` (session refresh +
signed-in gate), `lib/auth/rbac.ts` (`Role`, `canAccessPath()`,
`defaultPathForRole()`, `assertRole()` — managers get both `/manager` and
`/staff`), `lib/auth/get-app-user.ts` (one-query user+role+tenant lookup).
`types/database.types.ts` is **hand-written**, not CLI/dashboard-generated
— keep it in sync manually if the schema changes.

**Bootstrap**: no invite flow exists for the very first platform_admin.
Create the auth user manually (Authentication → Users on the Supabase
website), then run `supabase/bootstrap-platform-admin.sql` with that UID.
A cleanup script (`delete-user-cleanup.sql`) exists for safely deleting a
user and every FK reference to them, if you need to redo this.

## Phase 2 — DONE

**Org onboarding** (UC-05): `/login`, `/accept-invite`,
`/org-admin/onboarding/industry-template` (OA-01), `/org-admin/onboarding/skills`
(OA-02, toggles `tenant_skills.included`), `/org-admin/onboarding/invite`
(OA-03, one-at-a-time only — no CSV bulk import). `/org-admin` dashboard
redirects here automatically if `tenants.industry_template_id` is still
null — this is intentional gating, not a bug.

**Campaign creation** (UC-03, OA-07): `/org-admin/campaigns` (list),
`/org-admin/campaigns/new` (create). Scope is "Everyone" or "Specific
people" only — no "team" scope, since org structure (OA-04: teams,
manager-to-report lines) was deliberately deferred. On launch, creates
real `assessments` rows (`status: not_started`) for every person × skill
pair in scope — this is what Phase 3 reads.

**Role profile builder (UC-04)** — explicitly skipped for now, in favor of
getting to a testable Phase 3 faster. Campaigns select skills manually
instead of pulling from a role profile. Revisit before Phase 5 (gap
analysis needs a target to compare against).

### Bugs hit and fixed along the way (worth knowing about)
- **`redirect_to=undefined`**: `NEXT_PUBLIC_SITE_URL` wasn't set, so every
  invite's redirect URL was literally the string "undefined/accept-invite".
  Fixed by setting the env var and restarting the dev server.
- **Resend sandbox restriction**: `onboarding@resend.dev` can only send to
  the Resend account's own signup email — not arbitrary invite addresses.
  Built a `generateLink()`-based dev-mode fallback (shows the invite link
  on-screen instead of emailing it) for testing without a verified domain.
  Now that a real domain is added in Resend, **verification is still
  "pending"** — until it shows "Verified," you'll still hit this same
  restriction for anyone other than the account owner. This is the
  current live blocker on inviting staff/managers.
- **Missing self-update RLS policy**: only org_admin/platform_admin could
  update rows in `users` — meaning a staff/manager accepting their own
  invite had no permission to set their own `full_name`/`status`. Fixed
  with a `users_self_update` policy, paired with a trigger
  (`lock_role_and_tenant_on_self_update`) that force-resets `role` and
  `tenant_id` on any self-update, closing the privilege-escalation hole
  that policy would otherwise open.
- **PKCE vs. implicit flow mismatch (the big one)**: `@supabase/ssr`'s
  browser client is hardcoded to expect a `?code=` PKCE-flow session.
  Admin-generated invite links structurally can't use PKCE (the accepting
  browser isn't the one that initiated the flow) — they deliver tokens via
  `#access_token=...` in the URL hash instead, which the browser client
  will never read, no matter what client-side code runs. Fixed by adding
  a server-side route (`app/auth/confirm/route.ts`) that exchanges a
  `token_hash` for a session via `verifyOtp()`, and editing the Supabase
  "Invite user" email template to link to that route instead of using
  `{{ .ConfirmationURL }}` directly.
- **`NextResponse.redirect()` drops the session cookie**: in that same
  route, using `NextResponse.redirect(new URL(...))` doesn't carry over
  cookies set via `cookies().set()` from `next/headers` — only Next.js's
  own `redirect()` (from `next/navigation`) does, because of how it
  finalizes the response. This looked like "the link still doesn't work"
  even after the PKCE fix, for a completely different reason.

## Phase 3 — NOT STARTED (next up)
Staff self-assessment (UC-01, SM-01/SM-02/SM-05). Reads the `assessments`
rows a campaign created. Rate against a skill's level ladder, respond to
per-level evidence prompts, save draft or submit.

## Phase 4 — NOT STARTED
Manager corroboration (UC-02, SM-06/SM-07). Review a direct report's
submission, confirm/adjust with justification, team dashboard.

## Phase 5 — NOT STARTED
Gap analysis dashboard (OA-09) at individual/team/org-wide level. Minimal
Platform Admin views for framework content authoring (PA-03/PA-04). Likely
needs the role profile builder (deferred from Phase 2) built first, since
gap analysis compares assessed levels against a target.

## Phase 6 — NOT STARTED
Deploy to Vercel, full grader-style run-through of all three journeys,
write-up of what's out of v1 scope (BRD §1.3's own list, plus — given the
timeline — interview question generation, learning resource mapping,
cross-tenant analytics, HRIS/LMS/SSO integrations, career path builder).

## Known open items / things to watch
- **Resend domain verification still pending** — until it's "Verified,"
  inviting anyone other than the Resend account owner will keep failing.
  This is the most urgent unresolved item, since Phase 3/4 testing needs
  actual staff/manager accounts to sign in as.
- No team/org-structure data model in use yet (OA-04) — every campaign's
  "specific people" list is a flat pick from all tenant members, no
  manager-to-report relationships exist for Phase 4 to query against yet.
- `types/database.types.ts` is hand-maintained — a schema change without a
  matching manual edit here produces confusing `never`-type errors instead
  of clear ones.
- Seed data only has full level descriptions + evidence prompts for one
  skill (Software Engineering) — extend `seed.sql` before Phase 3 needs to
  render a real level ladder for the other two skills.
