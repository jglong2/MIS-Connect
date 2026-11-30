---
title: 'Slice 3a: MIS Connect Coordinator approvals and direct edits'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_commit: '55dd82b353469a169d70867c5e04af48d5d4a37d'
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

**Problem:** Exec submissions from slice 2 wait forever: nobody can approve or return them, so the demo can't show Flow 6 or the AIMS pill turning green. The Coordinator also can't fix content directly.

**Approach:** Add the Coordinator side of CAP-12 and the Coordinator paths of CAP-7 and CAP-8: a Manage page with an Approvals tab (approve publishes, return with a required note), the Coordinator's submission banner with "Review", and direct Coordinator edits (group edit, roster publish, staff role edit) that publish immediately. Content Health and refresh requests are slice 3b.

**Decisions (user, 2026-11-29):** Slice 3 split into 3a (this spec) and 3b (Content Health, refresh requests). The spec is kept whole at about 2,050 tokens.

## Boundaries & Constraints

**Always:** Spines win over mockups. Publishing is the only way live data changes: Approve, or a Coordinator's own Save / Publish roster. Published changes refresh `last_updated` to demo today and persist in `sessionStorage` as an overlay on the seed (never a full data snapshot), so `seed.js` edits still show. Approval cards show only changed fields with "Current" / "Proposed" text labels on every value, and roster changes as Added / Removed / Changed. Every email ends in `ua.edu`. One dialog only (decline); Return is an inline expansion. Coordinator-only surfaces return Not found for other roles. Copy comes from EXPERIENCE.md.

**Never:** No Content Health, refresh requests, or summary tiles (slice 3b). No network calls. No change to what Students or Execs see except published content and the Exec's Returned banner. No approval step for the Coordinator's own edits.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Queue count | One AIMS Pending submission | Nav "Manage" (Coordinator only) → page "Manage", tab "Approvals (1)" with one card | N/A |
| Approve roster | AIMS roster submission (Needs review) | Officers replaced, AIMS "Updated Nov 2026" (green) for every role; toast "Published. AIMS now shows Updated Nov 2026."; status Approved; tab "Approvals", "Nothing waiting for approval." | N/A |
| Approve fields | Manual edit changing cadence | Live cadence updated, pill refreshed, submission Approved | N/A |
| Return | Return → note → Send back | Status Returned with note; live entry unchanged; Exec sees Returned banner with the note | Empty note → "Add a note so the Exec knows what to fix."; Cancel collapses with no change |
| Review link | Coordinator on AIMS detail with a pending submission | Banner "AIMS has an update waiting." with "Review" → Approvals, focus on the AIMS card | N/A |
| Live changed | Coordinator saves AIMS directly while a submission is pending | Card shows "The live entry changed after this was submitted." | N/A |
| Coordinator edit | Any group, Save | Publishes immediately; toast "Saved. {Group} now shows Updated {Mon YYYY}." | Required fields; no changes → "No changes to submit." |
| Coordinator roster | Any group, Publish roster | Publishes immediately, no submission created | Same validation as slice 2 |
| Staff edit | Coordinator edits MIS 200 interest link, Save | Publishes; toast "Saved. MIS 200 now shows Updated Nov 2026." | Required: selection process, how to apply |

</frozen-after-approval>

## Code Map

- `app/src/state/store.jsx` -- persists `{ role, joinRequests, updateSubmissions }` over `createSeed()`; `upsertSubmission`, `submitEdit`, `submitRoster`, `markAdded`, `declineRequest`. Add a persisted published overlay (group fields, group rosters with new people, staff role fields, plus a per-group revision so cards can detect "live changed"), and actions `approveSubmission`, `returnSubmission`, `publishGroupEdit`, `publishRoster`, `publishStaffEdit`.
- `app/src/lib/logic.js` -- `isOwnExec`, `canHandleRequests`, `openSubmissionFor`, `groupDiff`, `officerDiff`, `officersFor`, `parseRoster`. Add `canEditGroup(role, id)` (own Exec or Coordinator) and `pendingSubmissions`.
- `app/src/App.jsx` `parseRoute`/`renderRoute` -- edit and roster routes currently `isOwnExec` only: widen to `canEditGroup`. Add `#/manage`, `#/manage/approvals`, `#/manage/approvals/:groupId`, `#/staff/:id/edit` (Coordinator only).
- `app/src/routes/EditGroup.jsx`, `RosterUpdate.jsx` -- slice 2 Exec paths; add the Coordinator branch (Save / Publish roster, publish directly) without changing Exec behavior.
- `app/src/components/SubmissionBanner.jsx`, `routes/GroupDetail.jsx`, `components/GroupCard.jsx`, `routes/StaffDetail.jsx` -- add Coordinator controls and the Coordinator banner variant.
- `app/src/components/NavBar.jsx` -- add "Manage" link for the Coordinator.
- `_bmad-output/.../mockups/key-approvals.html` -- visual reference for tabs, approval card, inline Return, empty queue.
- Deferred from slice 2: test that a Coordinator's Mark added / Decline records `reviewed_by: 'Dana Ellis'`.

## Tasks & Acceptance

**Execution:**
- [x] `app/src/state/store.jsx` + `app/src/lib/logic.js` -- published overlay, approve/return/publish actions, helpers; unit tests.
- [x] `app/src/App.jsx` + `components/NavBar.jsx` -- Manage routes and nav item; role guards.
- [x] `app/src/routes/Manage.jsx` + `components/ApprovalCard.jsx` + `components/Tabs.jsx` -- page titled "Manage" with the Approvals tab (Content Health tab arrives in 3b), cards, inline Return, empty state, focus on the reviewed card.
- [x] `app/src/routes/EditGroup.jsx`, `RosterUpdate.jsx`, `routes/EditStaffRole.jsx` -- Coordinator direct publish paths and staff role edit (selection steps one per line).
- [x] `app/src/components/SubmissionBanner.jsx`, `GroupDetail.jsx`, `GroupCard.jsx`, `StaffDetail.jsx` -- Coordinator controls and banner.
- [x] `app/src/styles/hub.css` -- tabs, approval card (stacked labels on phones), inline Return per DESIGN.md.
- [x] `app/src/routes/*.test.jsx` -- every I/O-matrix row, the end-to-end Flow 3 → Flow 6 path (Exec submits sample roster, Coordinator approves, Student sees new officers and green pill), the Returned round trip, role guards, and the deferred Coordinator inbox test.

**Acceptance Criteria:**
- Given any non-Coordinator role, then no Manage link appears and every Manage or staff-edit route shows Not found.
- Given a phone width, then approval values stack with visible "Current:" / "Proposed:" labels and tap targets are 44×44px.
- Given keyboard only, then tabs, cards, Return expansion, and Send back are reachable in order with visible focus, and the active tab has `aria-current="page"`.
- Given a reload mid-demo, then published changes and queue state survive; Reset demo data restores the seed.

## Implementation Notes

## Spec Change Log

## Review Triage Log

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | blind, edge | Resubmit resets `base_revision`, hiding the live-changed warning on carried-over parts | medium | `upsertSubmission` sets `base_revision` on every resubmit while `submitEdit` carries the old roster. patch: keep the open submission's `base_revision` |
| 2 | blind, edge | Staff card summary goes stale after the Coordinator edits steps | medium | `publishStaffChange` sets `selection_summary` only when empty; overview contradicts detail. patch: regenerate from steps whenever steps change |
| 3 | blind | Coordinator Save/Publish says "No changes to submit." | low | Direct copy fix. patch: "No changes to save." |
| 4 | blind | Coordinator sees "Returned by Coordinator:" about their own return | low | Direct copy fix. patch: "Returned to {Group}: waiting on the Exec." with the note |
| 5 | edge (claim) | Empty-queue message takes focus with no visible indicator | low | `.empty-line:focus` outline none. patch: focus-visible ring |
| 6 | blind | `.value-label` visually-hidden rule incomplete | low | Missing margin/padding/border; direct fix. patch |
| 7 | vgap | Non-zero `base_revision` never tested | low | Pre-verified. patch: publish, then submit, assert no note; publish again, assert note |
| 8 | vgap, blind | Info pending group → Published on publish untested | low | Pre-verified. patch: ColorStack test |
| 9 | vgap | Rename branch untested | low | Pre-verified. patch: test |
| 10 | vgap | Focus to next card after Approve untested | low | Pre-verified. patch: two-group test |
| 11 | vgap | Role switch on edit route remount untested | low | Pre-verified; guards Coordinator publishing pending values. patch: test |
| 12 | blind | Flow test calls `go('#/manage')` after clicking Manage; persistence test uses two Pending on AIMS | low | Weak/impossible setups; direct test fixes. patch |
| 13 | blind | Approve overwrites a later Coordinator publish with no confirm | low | Spec asks only for the live-changed note; adds new UI. rejected |
| 14 | blind, edge | Roster email match renames the person in every group | low | Shared PERSON is the data model; EXPERIENCE silent. rejected |
| 15 | blind | Coordinator edit page doesn't mention a waiting Exec update | low | Banner on detail covers it; adds UI. rejected |
| 16 | blind, edge | Interest link not URL-validated | low | Same ruling as slice 2 apply link. rejected |
| 17 | blind | Store actions don't check role | low | Unreachable: route guards gate every caller. rejected |
| 18 | blind | Approve offered on a card with no remaining differences | low | Rare; adds branch. rejected |
| 19 | blind | Whitespace status check, term_semester rewrite, staff overlay stores all fields | low | No visible effect in the mockup. rejected |
| 20 | blind | Unused `tab` prop, missing eslint comment, token placement, "Unchanged" run-on, whole-string strikethrough | low | Cosmetic, no named harm. rejected |
| 21 | edge | Matched person with `removal_requested` stays hidden after approve | low | No such seed person. rejected |
| 22 | edge | Duplicate officer emails | low | Same ruling as slice 2. rejected |
| 23 | edge | Junk inner values in stored overlay | low | Only via tampered storage. rejected |
| 24 | edge | Published toast if approve no-ops | low | Unreachable: card leaves the queue on approve. rejected |
| 25 | blind | Diff omits the spec file | false | Spec is excluded from review diffs by design |

## Design Notes

Until 3b, `#/manage` opens the Approvals tab and only that tab is shown, so the demo never lands on an empty Content Health panel. 3b adds Content Health as the default tab.

## Verification

**Commands:**
- `npm --prefix app test -- --run` -- expected: all pass
- `npm --prefix app run build:verify` -- expected: build succeeds and the self-contained check passes

**Manual checks:**
- In `app/dist/index.html`, run Flow 3 then Flow 6 (approve) and the Flow 6 Return alternate at 1280px and 390px; switch to Student and confirm AIMS shows the new officers and a green pill only after approval.
