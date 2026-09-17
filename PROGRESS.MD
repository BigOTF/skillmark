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


# Phase 3 — Staff self-assessment (UC-01) DONE

## Required first: run the RLS migration
```
supabase/004_phase3_rls.sql -> paste into Supabase SQL Editor, run it
```
Without this, submitting an assessment with no corroboration required will
fail silently trying to write to `assessed_levels` — there was no INSERT
policy on that table before now.

## Files → where they go
```
app/actions/assessments.ts                  -> app/actions/
app/staff/layout.tsx                        -> app/staff/
app/staff/page.tsx                          -> app/staff/
app/staff/assessments/[id]/page.tsx         -> app/staff/assessments/[id]/  (note the literal folder name "[id]")
app/staff/assessments/[id]/form.tsx         -> same folder as above
```

The `[id]` folder name is intentional Next.js syntax for a dynamic route
segment — create a folder literally named `[id]` (square brackets and all).

## What this covers
- SM-01 (self-assessment), SM-02 (visible via status badges — full
  personal skills profile view is a later, separate screen, not built
  here).
- UC-01 steps 1–4, 6–7: opens "My assessments," sees assigned skills with
  status, picks a level, reviews its description, responds to evidence
  prompts, saves draft or submits.
- UC-01 postcondition: if the campaign requires corroboration, status
  becomes `submitted` and stops there (Phase 4 picks it up). If not, the
  self-rating becomes the final `assessed_levels` row immediately —
  status jumps straight to `scored`.

## How level ladder data is fetched
For a given assessment, the page fetches: every `level` (1–7) for the
tenant's framework version, any `skill_levels` row narrowing that to this
specific skill (per-level description), and any `evidence_prompts` tied to
those skill_levels. Recall from seed.sql: only the **Software Engineering**
skill has full skill_levels + one evidence prompt per level. Testing
against the other two seeded skills (Cloud Infrastructure, Collaboration)
will show the level ladder with generic descriptions but no evidence
prompts to fill in — that's expected given the current seed data, not a
bug. Extend `seed.sql` if you want to test evidence prompts on those too.

## Test it
1. As a staff member with an assigned assessment (from a Phase 2 campaign
   targeting Software Engineering), go to `/staff`. Confirm it lists the
   assessment with status "Not started."
2. Click into it. Confirm all 7 levels show, each with a description.
3. Pick a level, confirm its evidence prompt appears below.
4. Type something, click "Save draft." Reload the page — your response
   and level selection should still be there, status should say "Draft
   saved" back on `/staff`.
5. Go back in, submit for real. If the campaign did NOT require
   corroboration: status should show "Complete" immediately, and a row
   should appear in Supabase's `assessed_levels` table.
6. If the campaign DID require corroboration: status should show
   "Submitted — awaiting review," and no `assessed_levels` row yet — that
   comes from Phase 4.
7. Try reopening a submitted/scored assessment — it should show the
   locked read-only state, not the editable form.

## Known simplifications
- No file/image attachment for evidence (schema has `attachment_url` on
  `assessment_evidence` but no upload UI built).
- SM-02 (full personal skills profile with history/trend) isn't built —
  this phase only covers the assessment-taking flow itself.


# Phase 4 — Manager corroboration (UC-02) DONE

## Required first: run the RLS migration
```
supabase/007_phase4_rls.sql -> Supabase SQL Editor
```

## Files → where they go
```
app/actions/org-admin.ts                        -> replaces existing app/actions/org-admin.ts (adds managerId support + assignManager)
app/org-admin/onboarding/invite/page.tsx         -> replaces existing (now a server component fetching managers)
app/org-admin/onboarding/invite/form.tsx         -> new file, same folder
app/actions/corroborations.ts                    -> app/actions/
app/manager/layout.tsx                           -> app/manager/
app/manager/page.tsx                             -> app/manager/
app/manager/corroborations/[id]/page.tsx         -> app/manager/corroborations/[id]/  (literal brackets)
app/manager/corroborations/[id]/form.tsx         -> same folder as above
```

## What changed in the invite flow
Inviting a "staff" role now shows a "Manager" dropdown, populated from
existing managers in the tenant. This is required — corroboration has
nowhere to route without a `manager_id` on the staff row. If you already
invited staff before this existed, use the new `assignManager()` action
(not yet wired to any UI — call it directly via a quick admin action, or
ask me to build a small "assign manager" control on the org admin
dashboard's team table if you need it).

## What this covers
- UC-02 fully: manager sees a pending corroboration, opens it, reviews the
  claimed level + submitted evidence, confirms or adjusts with a required
  justification, submits.
- SM-06 (manager corroboration), SM-07 (lightweight team roster — full
  aggregate skill/gap dashboard is Phase 5's job, not built here).
- On decision: writes a `corroborations` row, then the final
  `assessed_levels` row (using the confirmed or adjusted level), then
  flips the assessment to `scored`.

## Test it
1. As org admin, invite a manager first (so there's someone to assign).
2. Invite a staff member, assign them to that manager this time.
3. Launch a campaign with "Require manager corroboration" checked, scoped
   to include that staff member.
4. Sign in as the staff member, submit an assessment. Status should show
   "Submitted — awaiting review" (not "Complete").
5. Sign in as the manager. `/manager` should show one pending item in the
   queue, and the staff member listed under "Your team."
6. Open it. Confirm the claimed level + evidence prompt/response render
   correctly.
7. Test "Confirm as claimed" on one, and "Adjust the level" (with a
   justification) on another test assessment, to exercise both paths.
8. After either: assessment should disappear from the manager's queue,
   Table Editor should show a new `corroborations` row and a new
   `assessed_levels` row with the right final level.
9. Sign back in as staff — that assessment should now show "Complete."

## Known simplifications
- SM-07's team dashboard here is a flat roster (name + status) — no
  aggregate skill/gap view yet, that's genuinely Phase 5 (OA-09) territory.
- No notification (SM-08/XC-02) fires when a corroboration becomes
  pending or when results are ready — someone has to just check the page.
- `assignManager()` exists as an action but has no UI hook yet — flag if
  you want that built as a quick follow-up.


# Phase 5 — Role profiles, gap analysis, framework authoring DONE

No new RLS migration needed this time — `role_profiles`,
`role_profile_skills`, `skills`, and `skill_categories` already had
working policies from Phase 1 that cover these actions.

## Files → where they go
```
app/actions/role-profiles.ts                    -> app/actions/
app/org-admin/role-profiles/page.tsx            -> app/org-admin/role-profiles/
app/org-admin/role-profiles/new/page.tsx        -> app/org-admin/role-profiles/new/
app/org-admin/role-profiles/new/form.tsx        -> same folder as above
app/org-admin/gap-analysis/page.tsx             -> app/org-admin/gap-analysis/
app/org-admin/gap-analysis/selector.tsx         -> same folder as above
app/actions/framework.ts                        -> app/actions/
app/platform-admin/framework/page.tsx           -> app/platform-admin/framework/
app/platform-admin/framework/form.tsx           -> same folder as above
```

## What this covers
- UC-04, OA-05: role profile builder — pick adopted skills, set a target
  level (1–7) for each, publish.
- OA-09: gap analysis — pick a role profile, see every staff/manager's
  latest assessed level vs. that profile's target, per skill, with a
  "meets target" / "N levels behind" indicator.
- PA-03 (minimal): platform admin can add new skills to the canonical
  framework, with an optional category (creates the category if it
  doesn't exist yet).

## Known gaps, worth knowing about
- **A skill added via the new platform-admin screen doesn't automatically
  reach any tenant.** There's no UI yet for an org admin to browse/adopt a
  skill added *after* their initial onboarding — the skill library screen
  from Phase 2 only toggles skills that were already seeded into
  `tenant_skills` during industry template selection. If you add a new
  skill and want to actually test it in a role profile or campaign, you'll
  need to manually insert a `tenant_skills` row for it via Table Editor
  for now.
- Gap analysis has no "team" or org-wide summary rollup — it's a flat
  per-person, per-skill table for one role profile at a time. Good enough
  to demonstrate OA-09's core idea, not a polished dashboard.
- No level ladder editing UI (adding `skill_levels`/`indicators`/
  `evidence_prompts` for a new skill) — a skill added here has no per-level
  descriptions or evidence prompts, so it can't actually be self-assessed
  against yet without a manual SQL insert, same as the two under-seeded
  skills from `seed.sql`.

## Test it
1. As org admin, go to `/org-admin/role-profiles/new`. Create a profile
   using Software Engineering (since it's the only skill with a full
   level ladder), set a target level, publish.
2. Go to `/org-admin/gap-analysis`, select that profile.
3. If you already have a scored assessment from Phase 3/4 testing for
   Software Engineering, that person should show their real current level
   vs. the target, with a correct gap indicator. Anyone without an
   assessed level should show "Not assessed."
4. As platform admin, go to `/platform-admin/framework`. Add a test skill,
   confirm it appears in the list below the form.

# Three fixes: skill visibility, tenant suspension, team deactivation

## Files → where they go
```
app/actions/skill-library.ts              -> app/actions/
app/org-admin/skills/page.tsx             -> app/org-admin/skills/  (new)
app/org-admin/skills/form.tsx             -> same folder as above
lib/auth/rbac.ts                          -> replaces existing (adds TenantStatus type)
lib/auth/get-app-user.ts                  -> replaces existing (fetches tenant status)
components/tenant-suspended-notice.tsx    -> components/  (new)
app/org-admin/layout.tsx                  -> replaces existing
app/manager/layout.tsx                    -> replaces existing
app/staff/layout.tsx                      -> replaces existing
app/actions/team-members.ts               -> app/actions/  (new)
app/actions/auth.ts                       -> replaces existing (blocks deactivated sign-ins)
app/org-admin/MemberStatusActions.tsx     -> app/org-admin/  (new)
app/org-admin/page.tsx                    -> replaces existing (adds status controls + skill library link)
```

## Fix 1: new skills weren't reaching any tenant
The onboarding skill library screen only ever showed skills that were
already in `tenant_skills` (seeded when the industry template was picked).
A skill added later via `/platform-admin/framework` had nowhere to
surface. The new `/org-admin/skills` page instead starts from *every*
skill in the framework and shows which ones are/aren't adopted — so newly
added skills now show up (unchecked) for the org admin to opt into.
Linked from the dashboard as "Skill library."

## Fix 2: suspending/archiving a tenant didn't block anything
`getAppUser()` now also fetches the tenant's status. Every non-platform-admin
layout (org-admin, manager, staff) checks it and shows a blocking
"Account suspended/archived" screen instead of rendering the portal, if
status isn't `active`. Platform admin is unaffected (they have no tenant).

## Fix 3: no way to remove a team member
Per the BRD's own user-lifecycle design, this is **deactivate**, not
delete — historical assessment data must survive someone leaving. Added
`setMemberStatus()`, a status pill + button on the dashboard's team table,
and a matching check in `signIn()` so a deactivated account can't log back
in even if they still know their password.

## Test it
1. Go to `/org-admin/skills` — should list every framework skill,
   including any you added via `/platform-admin/framework` earlier
   (unchecked, since it was never adopted). Check it, save, confirm it now
   appears when building a role profile or campaign.
2. As platform admin, suspend a test tenant. Sign in as that tenant's org
   admin — should see the "Account suspended" screen instead of the
   dashboard. Reactivate it, confirm access returns.
3. On the org admin dashboard, deactivate a test staff member. Try
   signing in as them — should be rejected with "This account has been
   deactivated." Reactivate, confirm they can sign in again.

## Still not covered (real limitation, not just deferred)
Deactivating someone here only blocks them at the app's own sign-in check
— their underlying Supabase Auth account still technically exists and
could still be used to call Supabase directly if someone had the anon key
and knew how. A fully robust version would also call Supabase's admin
"ban user" API. Flagging this honestly rather than leaving it implied as
solved — reasonable to accept for a v1/deadline scope, worth knowing about.


Good use of remaining time — these three are genuinely fast wins. To build them accurately (not guessing at your actual queries/patterns), I need to see:

For the staff gap view (SM-03):

app/org-admin/gap-analysis/page.tsx — so I can reuse its actual gap-comparison query/logic exactly, scoped down to one user
app/org-admin/gap-analysis/selector.tsx — to see how role profile selection works (does staff need to pick a role profile too, or should it auto-pick their assigned one if any exists?)
lib/auth/get-app-user.ts — to confirm what fields appUser actually has (need tenantId, id at minimum)

For org settings (OA-01):
4. Your current app/org-admin/layout.tsx — to match the nav/header pattern
5. Confirm: does your tenants table have a logo_url column already, or does OA-01 logo support need a schema change too? (Check supabase/schema.sql for the tenants table definition)

For campaign progress (OA-08):
6. app/org-admin/campaigns/page.tsx — to see the current campaign list structure I'd be adding progress stats to
7. app/actions/campaigns.ts — to understand how campaigns/participants are currently queried

If pasting all of these is slow, the minimum I actually need to move fast is: gap-analysis/page.tsx, org-admin/campaigns/page.tsx, and confirmation on whether tenants.logo_url exists. I can reasonably infer the rest from patterns I've already seen in this conversation (your getAppUser() shape, your Tailwind conventions, your server-action style).

Paste what you can grab quickly — I'll start with whichever file lands first so we're not blocked waiting.