---
title: 'Slice 2: MIS Connect Exec side (join inbox, edit and AI roster submitted for approval)'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_commit: 'd30ebc71559b84428363e7469564e65be6c654c3'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/specs/spec-mis-connect/SPEC.md'
  - '{project-root}/_bmad-output/specs/spec-mis-connect/data-model.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-MIS-Connect-2026-11-18/EXPERIENCE.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-MIS-Connect-2026-11-18/DESIGN.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The mockup has only the student side. The demo must show an AIMS officer handling join requests and updating the group (Flows 3 and 4), with every Exec change waiting for Coordinator approval instead of reaching students.

**Approach:** Add the Group Exec (AIMS) controls to the existing app: a Join requests page (CAP-6), an Edit group form and an AI roster update that both end in "Submit for approval" (CAP-7, CAP-8 Exec path), and the Pending / Returned submission banner, under EXPERIENCE.md's Publish rule and Submission rules. The Coordinator side (Manage, Approvals, direct publish) is slice 3.

**Decisions (user, 2026-11-29):** The roster screen gets a small "Use sample officer post" link that fills the paste box with a realistic messy Teams post (new AIMS officers plus one "congrats everyone!!" line) for the live demo. The spec is kept whole at about 2,150 tokens.

## Boundaries & Constraints

**Always:** Spines win over mockups. Students always see the last approved version; Exec submissions never change live group data. One open submission (Pending or Returned) per group, stored as UPDATE_SUBMISSION per `data-model.md` and persisted in `sessionStorage` with role and join requests. Every email, including parsed roster emails, must end in `ua.edu`. The "AI" roster read is a deterministic local parser shown as "Read by AI"; nothing leaves the browser. Controls appear only for the Exec on their own group (Join requests also for the Coordinator on any group). The only dialog is the decline confirmation. All copy comes from EXPERIENCE.md Voice and Tone, Component Patterns, and State Patterns.

**Never:** No Coordinator approve/return UI, Manage page, direct Coordinator publish, or Coordinator submission banner (slice 3). No network calls. No AI text shown to students. No changes to student-facing behavior from slice 1 other than the AIMS sample date.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Inbox waiting | AIMS has 3 New requests, one submitted 9 days before demo today | Header shows "Requests (3)"; that row has "Waiting 9 days" pill | N/A |
| Mark added | Exec clicks Mark added | Row moves to Done list; status "Added to channel"; count drops | N/A |
| Decline | Exec clicks Decline, confirms | Status Declined; row leaves inbox; that student can request again | Cancel or Esc closes dialog, no change |
| Empty inbox | No New requests | "No requests right now." | N/A |
| Exec edit submit | Changes cadence, Submit for approval | Toast "Sent for approval. Students still see the current info until the Coordinator approves."; pending banner; student view unchanged | Missing name/description/how to join, or non-ua.edu email → inline errors, nothing saved |
| Edit while pending | Pending submission exists; Exec opens Edit or "View submission" | Form shows the pending version; resubmitting replaces it | N/A |
| Roster parse | Messy officer paste with one chatter line | Editable table of parsed officers with primary radio; chatter line listed as unreadable | Empty paste: Read roster disabled; zero rows: "We couldn't find any officers…" with empty table |
| Roster submit | Reviewed table, Submit for approval | Submission (source "Roster update (AI)") replaces the officers part of any open submission; pending banner | Non-ua.edu email or no primary contact → inline error |
| Returned | Submission status Returned with note | Exec sees Returned by Coordinator: "{note}" with Edit and resubmit | N/A |

</frozen-after-approval>

## Code Map

- `app/src/data/seed.js` -- AIMS roster: Daniel Kim (President, primary), Aaliyah Brooks (VP), Omar Carter (Events Chair). `joinRequests` is empty; `DEMO_USERS.exec` is Aaliyah. Change AIMS `last_updated` to a Spring 2026 date so it shows Needs review; seed 3 AIMS join requests and an empty `updateSubmissions`.
- `app/src/state/store.jsx` -- persists `{ role, joinRequests }` overlaid on `createSeed()`; extend with `updateSubmissions` and actions (mark added, decline, submit edit, submit roster). Keep the "only what the session owns" rule.
- `app/src/App.jsx` `parseRoute` -- add `#/groups/:id/edit`, `#/groups/:id/roster`, `#/groups/:id/requests`; non-permitted roles get NotFound.
- `app/src/routes/GroupDetail.jsx` -- add header actions (Edit, Paste roster update, Requests (n)) and the submission banner for the own-group Exec; live content stays from `data.groups`/`groupRoster`.
- `app/src/components/GroupCard.jsx` -- pencil icon for the own-group Exec (opens Edit).
- `app/src/lib/logic.js` -- add pure `parseRoster(text)`, `daysBetween`, and `groupDiff`/officer diff helpers; reuse `isUaEmail`, `formatDate`.
- `app/src/components/JoinRequestForm.jsx` -- already ignores `Declined`; add its deferred test.
- `.../mockups/key-roster-update.html`, `key-approvals.html` -- visual reference for the roster table, unparsed notice, and banners.
- `app/src/routes/test-utils.jsx` -- `renderAt(hash, { role })` helper for tests.

## Tasks & Acceptance

**Execution:**
- [x] `app/src/data/seed.js` -- AIMS date to Spring 2026; 3 AIMS join requests (one 9 days old); `updateSubmissions: []` -- matches Flows 3-4.
- [x] `app/src/lib/logic.js` + `logic.test.js` -- `parseRoster`, `daysBetween`, officer diff; unit tests for parse cases and Waiting days.
- [x] `app/src/state/store.jsx` -- submissions and join-request actions; persist `updateSubmissions`.
- [x] `app/src/App.jsx` -- three new routes with role guard.
- [x] `app/src/routes/JoinRequests.jsx` + `components/DeclineDialog.jsx` -- inbox, Done list, decline dialog (focus trapped, Esc closes, focus returns).
- [x] `app/src/routes/EditGroup.jsx` -- form fields per EXPERIENCE Edit form; validation; Submit for approval; Cancel.
- [x] `app/src/routes/RosterUpdate.jsx` -- 3 steps per EXPERIENCE Roster paste (AI), empty and partial states, validation, and the "Use sample officer post" helper.
- [x] `app/src/components/SubmissionBanner.jsx` + `GroupDetail.jsx` + `GroupCard.jsx` -- Exec controls and banners.
- [x] `app/src/styles/hub.css` -- banner, request row, roster table, dialog, form error styles from DESIGN.md.
- [x] `app/src/routes/*.test.jsx` -- component tests for every I/O-matrix row, the Declined re-request (deferred from slice 1), and that students never see controls or pending content; update slice 1 tests for the AIMS date.

**Acceptance Criteria:**
- Given the Student role, when viewing AIMS after an Exec submission, then the page shows the last approved content with no banner, buttons, or pencil.
- Given the Exec role on a group other than AIMS, then no Exec controls appear.
- Given keyboard only, then every new control is reachable in order with visible focus, and the decline dialog traps focus and returns it to the Decline button.
- Given a phone width, then the new pages are single-column with 44×44px tap targets.

## Implementation Notes

## Spec Change Log

## Review Triage Log

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | blind, edge, vgap | Edit or roster submit with no changes still creates a Pending submission | medium | `submitEdit`/`submitRoster` call `upsertSubmission` even when the diff is empty; Exec gets a pending banner and slice 3 would show an empty approval card. patch: block with an inline "No changes to submit." |
| 2 | blind, edge | Decline dialog focus escapes on a backdrop or page click | medium | `DeclineDialog.jsx` backdrop has no handler; `aria-modal` but background clickable, then Esc and the trap stop working. patch: prevent focus leaving (mousedown preventDefault on backdrop) |
| 3 | blind | Decline text button hover is 4.23:1 (#dc2626 on #fdecec) | medium | Computed; below 4.5:1 AA. patch: darker hover text (#b91c1c, 5.66:1) |
| 4 | blind | "Choose a primary contact" / "Add at least one officer" errors not tied to the radios | low | Radios have no group or `aria-describedby`; direct markup correction. patch |
| 5 | vgap, blind | Blank-name and zero-officer roster checks untested | low | Pre-verified; strings only in `RosterUpdate.jsx`. patch: two tests |
| 6 | blind | Roster route as Coordinator not in the Exec-only route test | low | Direct test addition. patch |
| 7 | vgap, blind | Coordinator Mark added / Decline `reviewed_by` untested | low | Pre-verified; Coordinator workflow belongs to slice 3. defer |
| 8 | blind | Pending roster can't be viewed or edited; roster page starts empty | low | EXPERIENCE Submission rules: a roster paste replaces the officers part; Edit form holds fields only. Matches spines; adding a roster prefill is new behavior. rejected |
| 9 | blind | Step 2 doesn't show added/removed summary | low | Not in EXPERIENCE Roster paste; Coordinator sees the diff in slice 3. rejected |
| 10 | blind, edge | Back + Read roster again discards manual edits | low | Real, but unlikely in demo; fix adds state branch. rejected |
| 11 | blind, edge | Duplicate officer emails not caught | low | Unlikely; adds validation branch. rejected |
| 12 | blind, edge | Apply link not URL-validated | low | EXPERIENCE validation lists required fields and ua.edu only; React 19 blocks `javascript:` hrefs; Coordinator reviews before publish. rejected |
| 13 | blind | No toast after Mark added / Decline | false | EXPERIENCE Toast row lists no inbox toasts; focus moves to the New heading |
| 14 | blind | Declined can't be undone or seen | false | EXPERIENCE Request row: decline confirms once, then hides |
| 15 | blind | "Step 2 of 3" with no step 3 screen | false | EXPERIENCE Roster paste defines Step 3 as the submit action; mock uses the same label |
| 16 | edge | Parser mis-reads title-only, email-first, or lowercase "vp" lines | low | Sample post parses correctly; edge formats editable in step 2. rejected |
| 17 | edge | Returned banner shows empty quotes when note is null | false | Return note is required (EXPERIENCE State Patterns "Return note empty"); unreachable |

## Verification

**Commands:**
- `npm --prefix app test -- --run` -- expected: all pass
- `npm --prefix app run build:verify` -- expected: build succeeds and the self-contained check passes

**Manual checks:**
- In `app/dist/index.html`, walk Flow 3 (roster update and edit as Exec) and Flow 4 (requests) at 1280px and 390px, then switch to Student and confirm AIMS is unchanged.
