# SpaceOva — Site Audit & Repair Plan

Last reviewed: 2026-12-23
Repository: https://github.com/SpaceOva/SpaceOva

This is a staged static-code audit. A green static workflow is not a substitute for live browser, multi-account, mobile, and backend testing.

## Priority 0 — Release reliability

- [x] Separate the custom quality-check workflow from GitHub Pages deployment. The previous custom workflow used the same Pages concurrency group and also attempted a second deployment, creating cancellation/failure noise.
- [x] Keep the custom workflow as validation only; GitHub's Pages workflow is the sole publisher.
- [x] Quality checks passed on commit `e494fd283d92d5ffa763fda154c38ce726f597d6`.
- [ ] Confirm the Pages deployment for that commit completes and the live site serves the same commit.

## Priority 1 — Theme and visual correctness

- [x] Remove hard-coded `class="light"` from public pages so the saved theme preference controls appearance instead of every page starting in Light mode.
- [x] Fix account-preference fallback: a missing theme in older account metadata must preserve the current device preference instead of silently forcing Light mode.
- [x] Add cache-busting to the shared navigation/preferences module on public pages.
- [x] Rework profile page text and card colors to use readable theme-specific colors in both Light and Dark modes.
- [ ] Validate the profile, authentication, dashboard, workspace, community, and messages pages on a real phone and desktop after deployment.
- [x] Add a final high-specificity Light-theme contrast contract for platform headings, muted copy, form labels, inputs, community controls, and message bubbles after identifying legacy dark text overrides in `css/platform.css`.
- [ ] Consolidate the repeated CSS overrides. Current sizes: `css/navigation.css` ~132 KB and `css/styles.css` ~40 KB. Static inspection found repeated selectors including `.nova-sidebar` (20 occurrences), `.nova-header` (17), and `.nova-tile` (14). This is a major source of cascade conflicts and makes future changes hard to verify.

## Priority 1 — Authentication and member data

- [x] Add a password-recovery mode to the auth page so reset links can accept a new password instead of treating recovery as an ordinary sign-in.
- [x] Ensure a `member_profiles` row exists before profile edits and uploads try to sync public profile fields.
- [ ] End-to-end test email sign-in, signup confirmation, Google OAuth callback, password recovery, sign-out, and session refresh against the live Supabase project.
- [ ] Verify the exact allowed redirect URLs and storage bucket policies in Supabase.
- [ ] Verify that a failed public-profile sync cannot leave the account metadata and public profile silently out of sync.

## Priority 2 — Product completeness and reliability

- [ ] Projects and Journal pages currently have empty/placeholder states when no published content exists; confirm whether they should remain hidden until real content is available.
- [ ] The floating AI assistant is a scripted preview, not a connected generative AI service. Keep its label honest until a real model/backend is configured.
- [ ] Test workspace projects, tasks, notes, dashboard notifications, community posts/comments/likes/follows/reports, and direct messages with at least two separate accounts.
- [ ] Check pagination and load limits for community feeds, comments, messages, and member directories.
- [ ] Verify profile image upload, file type/size checks, Storage permissions, and cleanup of replaced images.

## Priority 1 — Backend security review

Previously observed Supabase advisor findings need a fresh re-check before any database edits:
- Auth leaked-password protection was reported disabled.
- Several RLS policies were flagged for repeated `auth.uid()` evaluation.
- Several tables had overlapping permissive policies.

- [ ] Re-run Supabase security/performance advisors and inspect the exact policies.
- [ ] Fix policy warnings only after confirming intended public/private access for each table.
- [ ] Confirm user-controlled metadata is never used for admin authorization; privileged roles must come from trusted app metadata.

## Priority 3 — Final quality pass

- [ ] Accessibility: keyboard-only navigation, visible focus, labels, screen-reader status, contrast, reduced-motion behavior, and touch target sizes.
- [ ] Performance: image dimensions/formats, lazy loading, external font impact, mobile network performance, and JavaScript startup cost.
- [ ] Browser compatibility: Android Chrome on the supported older device class, modern desktop Chrome/Firefox/Safari.
- [ ] Regression tests for every public route and every signed-in route.
- [ ] Capture before/after screenshots for mobile and desktop before calling the design complete.

## Current repair status

The first repair batch and a second platform Light-theme contrast repair are committed. The static quality workflow passed required-file checks, local HTML reference checks, TypeScript build, JavaScript syntax checks, and technology-lab starter validation. The latest Light-theme CSS change still requires its own workflow/deployment confirmation and visual browser testing. End-to-end Supabase/browser testing remains outstanding.


## Supabase security and performance pass — 2026-12-23

- Applied migration `spaceova_rls_policy_performance_v1`.
- Consolidated the duplicate authenticated DELETE policies for community comments and posts without changing owner/admin permissions.
- Consolidated member profile SELECT and UPDATE owner/admin access into one policy per action.
- Wrapped admin JWT claim reads as `(select auth.jwt())` for init-plan evaluation.
- Added indexes for `community_post_comments.owner_id`, `community_post_likes.user_id`, and `community_reports.reporter_id`.
- Verified policy counts: one permissive policy per affected role/action on the four reviewed tables.
- Re-ran Supabase performance checks: init-plan, multiple-permissive-policy, and unindexed-FK warnings no longer appear. The new indexes are currently flagged as unused because they have not yet served a query; do not remove them without workload evidence.
- Security check still reports leaked-password protection disabled in Supabase Auth. The connected tools do not expose the Auth setting required to change it; enable it in Supabase Dashboard > Authentication > Security and re-run the security check.
- GitHub Pages deployment and quality workflow both passed for commit `dfd77fefbb152e28eb67ee37d580462a6ba406f9`.
- Visual QA in a real browser and multi-account end-to-end testing remain outstanding.

## Minimal visual cleanup batch — 2026-12-23

- Recolored legacy navigation accents to the current blue / violet / ink / white palette, with red retained only as a restrained accent.
- Recolored legacy homepage accents so older components no longer reintroduce cyan / pink / mint tones.
- Removed the superseded dashboard mint palette block; the later unified theme and Glass V2 rules remain authoritative.
- Verified CSS brace counts are balanced in navigation.css (1,230 / 1,230), styles.css (511 / 511), and dashboard.css (115 / 115).
- Verified the reviewed files no longer contain the retired mint/lime palette tokens.
- Refreshed the homepage stylesheet cache keys. Other HTML routes still need a coordinated cache-key refresh.
- Remaining: navigation.css is still about 136 KB with repeated selectors; safely consolidating those rules requires a dedicated regression-tested pass. Do not describe the CSS architecture cleanup as complete yet.
- GitHub Actions quality checks and Pages deployment for the latest commit are pending; live visual verification remains outstanding.

## Consolidated minimalist pass — 2026-12-23

- Reorganized the global sidebar into five primary destinations (Home, Workspace, Community, Tools, Messages) and a collapsible More group for secondary destinations. All routes remain available and search still indexes every destination.
- Removed duplicate sidebar shortcuts to Profile and Scroll to top; the account control and global back-to-top control remain available.
- Hid the redundant mobile quick-navigation dock because it duplicated Note Bot and AI launchers already present in the floating utility stack. The underlying utility panels and routes remain intact.
- Aligned the navigation stylesheet's root dark/light tokens with the platform identity palette.
- Removed superseded animated-background declarations so the final slow blue/violet ambient layer is the single authoritative background. Reduced-motion support remains.
- CSS/JS syntax and live visual checks still need CI/browser confirmation before declaring the final pass complete.
