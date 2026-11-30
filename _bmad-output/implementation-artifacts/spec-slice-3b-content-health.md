---
title: 'Slice 3b: MIS Connect Content Health and AI refresh requests'
type: 'feature'
created: '2026-11-30'
status: 'done'
baseline_commit: 'b1a8f89522cd015024a840ecc75e2248c2d1c701'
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

**Problem:** The Coordinator can approve updates but can't see which entries are going stale or ask owners to refresh them, so CAP-9 and Flow 5 are missing from the demo.

**Approach:** Add Manage → Content Health as the default Manage tab: summary tiles and a freshness table for every group and staff role, plus "Draft refresh requests", which opens AI-drafted, editable, prefilled messages for the selected stale or pending entries. Sending them (simulated) marks rows "Request sent · due {date}", with Overdue and a 2-follow-up limit.

**Decisions (user, 2026-11-30):** The spec is kept whole at about 1,700 tokens.

## Boundaries & Constraints

**Always:** Spines win over mockups. Freshness comes from the existing computed logic, so a publish (Approve or Coordinator save) turns a row Fresh and closes its open request. The "AI" drafts are deterministic local templates filled with the entry's current info and labeled "Drafted by AI · edit before sending"; nothing is sent anywhere. Every recipient email ends in `ua.edu`. REFRESH_REQUEST records follow `data-model.md` and persist in `sessionStorage` with the existing session state. Coordinator only; other roles get Not found. Copy comes from EXPERIENCE.md Voice and Tone, Component Patterns, and State Patterns.

**Never:** No network or email sending. No change to Approvals behavior from 3a, except that it becomes the second tab. No AI text shown to students.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Summary | Seed state, demo today 2026-11-25 | Tiles and a one-line summary with correct counts of up to date, needs review, and info pending entries (groups and staff roles) | N/A |
| Default tab | Coordinator opens Manage | Content Health tab active (`aria-current="page"`); Approvals (n) is the second tab | N/A |
| Draft | Select stale/pending rows → Draft refresh requests | One draft card per selected entry, To = primary contact (group) or lead (staff role), message prefilled with current info and due date | N/A |
| No contact | Info pending group with no officers | Draft has an empty To field | "Use a UA email (ending in ua.edu)." blocks send for that card |
| Send | 3 drafts checked → "Send 3 requests" | Rows show "Request sent · due Dec 9, 2026"; toast; back on Content Health | Nothing checked → button disabled, reads "Send requests" |
| Overdue | Sent request past its due date, entry still stale | "Overdue" pill; row selectable for a follow-up | N/A |
| Follow-ups used | 2 follow-ups already sent and overdue | "Overdue · 2 of 2 follow-ups sent"; checkbox disabled | N/A |
| Refreshed | Entry published after its request was sent | Row shows Fresh; request closed | N/A |
| All fresh | Every entry fresh | "Every group is up to date this semester."; Draft button disabled | N/A |

</frozen-after-approval>

## Code Map

- `app/src/routes/Manage.jsx` -- 3a renders only the Approvals tab with its focus logic; add the Content Health tab as default and keep Approvals unchanged.
- `app/src/App.jsx` `parseRoute` -- `#/manage` and `#/manage/approvals` both map to tab `approvals`; change `#/manage` (and add `#/manage/content-health`) to Content Health, add `#/manage/refresh` for drafts.
- `app/src/state/store.jsx` -- session holds `{ role, joinRequests, updateSubmissions, published }`; add `refreshRequests` and a `sendRefreshRequests` action. Publishing already flows through `withPublished`; close open requests for an entry when it publishes.
- `app/src/lib/logic.js` -- `groupFreshness`, `staffRoleFreshness`, `officersFor`, `formatDate`, `isUaEmail`; add `contentHealth(data, refreshRequests, today)` (rows + counts + request status) and `draftRefreshMessage(entry, dueDate)`.
- `app/src/data/seed.js` -- add `refreshRequests` seed: one overdue request (1 follow-up) and one at 2 of 2, on currently stale entries, so both states show in the demo.
- `app/src/components/Tabs.jsx` -- reuse.
- `_bmad-output/.../mockups/key-content-health.html` -- visual reference for tiles, table, and draft cards.

## Tasks & Acceptance

**Execution:**
- [x] `app/src/lib/logic.js` + tests -- content-health rows, counts, request state, draft template, due date.
- [x] `app/src/data/seed.js` + `state/store.jsx` -- seeded refresh requests, persistence, send action, close on publish.
- [x] `app/src/App.jsx` -- routes and guards.
- [x] `app/src/routes/Manage.jsx` + `components/ContentHealth.jsx` -- tabs, tiles, table with send checkboxes, all-fresh state.
- [x] `app/src/routes/RefreshDrafts.jsx` -- draft cards with To field, editable message, checkboxes, validation, send.
- [x] `app/src/styles/hub.css` -- tiles, table (scrolls or stacks on phones), draft cards per DESIGN.md.
- [x] `app/src/routes/*.test.jsx` -- every I/O-matrix row, Flow 5 end to end, persistence across reload, and Approvals still reachable as the second tab.

**Acceptance Criteria:**
- Given a non-Coordinator role, then Content Health and draft routes show Not found.
- Given keyboard only, then tabs, table checkboxes, draft fields, and Send are reachable in order with visible focus.
- Given a phone width, then tiles stack, the table stays readable without page-level sideways scroll, and tap targets are 44×44px.

## Implementation Notes

## Spec Change Log

## Review Triage Log

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | edge | Double-clicking Send records the batch twice (second becomes follow-ups) | medium | `send()` has no guard before the hashchange unmounts the page. patch: one-shot guard |
| 2 | blind, edge | Cancel/back loses Content Health unchecks; stale `refreshSelection` redrafts later | medium | `unchecked` is local state; selection cleared only on send. patch: start from selection, clear on Cancel/back |
| 3 | blind | Draft card "To"/"Message" fields all share the same names | medium | No `aria-labelledby`/legend tying fields to the entry. patch: group each card with its entry name |
| 4 | blind | One-request toast says "They're due" | low | Direct copy fix. patch |
| 5 | blind | Seeded follow-up messages cite dates that match neither `sent_at` nor the generator | low | Direct seed text fix. patch |
| 6 | blind | Disabled checkbox label still says "Send a refresh request to …" | low | Misleading accessible name; direct fix. patch |
| 7 | edge | Unchecking a card leaves its validation error and `aria-invalid` | low | Direct fix. patch |
| 8 | blind | Phone table `display:block` can drop table semantics in Safari | low | Known WebKit behavior; add explicit roles. patch |
| 9 | vgap, blind | No test: unchecked Content Health row stays out of drafts; empty message blocks send; staff-role draft text | low | Pre-verified. patch: tests |
| 10 | vgap | Draft selection restore on reload untested | low | Pre-verified; filed as defer. defer |
| 11 | blind | All-fresh line omits staff roles | false | Matches EXPERIENCE State Patterns copy exactly |
| 12 | blind | Follow-up overwrites earlier send history | low | Mockup only needs latest; adds data shape. rejected |
| 13 | blind | `recipient_name` stays the original contact after To is changed | low | Not shown anywhere visible beyond greeting; rejected |
| 14 | blind | Maxed rows have no link to edit | low | Adds UI. rejected |
| 15 | blind | Store hard-codes `DEMO_TODAY`; requests not closed on init | low | Same constant; no visible effect. rejected |
| 16 | blind | Group contact may include a removed officer | false | `officersFor` filters `removal_requested` |
| 17 | blind | "Up to date" tile has no tone style | low | Mock shows neutral; cosmetic. rejected |
| 18 | edge | Data changes while drafts page mounted | low | Role switch shows Not found; Reset mid-draft unlikely. rejected |
| 19 | edge | Toast count / follow-up-before-due / bad email type in `applyRefreshSends` | low | Unreachable from UI (selectable filter, validation). rejected |
| 20 | edge | Orphan requests, month-only dates, missing course, step join punctuation | low | Unreachable or seed-typo only. rejected |
| 21 | edge (claim) | Approvals layout changed beyond tab order | false | Behavior unchanged; DESIGN says Manage title/tabs stay put and only content width changes |
| 22 | blind | Diff omits the spec | false | Excluded by design |

## Design Notes

Demo "today" is fixed, so the due date is demo today + 14 days (Dec 9, 2026) and "overdue" compares against demo today. Table checkboxes pick which drafts to generate (stale and pending rows checked by default, fresh rows have none); draft checkboxes pick which to send.

## Verification

**Commands:**
- `npm --prefix app test -- --run` -- expected: all pass
- `npm --prefix app run build:verify` -- expected: build succeeds and the self-contained check passes

**Manual checks:**
- In `app/dist/index.html`, run Flow 5 as Coordinator at 1280px and 390px, then approve the AIMS roster (Flow 6) and confirm the AIMS row turns Fresh.
