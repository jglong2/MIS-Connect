---
title: 'Slice 1: MIS Connect app shell, sample data, and student side'
type: 'feature'
created: '2026-11-25'
status: 'done'
baseline_commit: '58d496516a22a76783dec1140fd8fc77aec131f5'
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

**Problem:** There is no clickable MIS Connect mockup yet. The 11/30 presentation and user test need a student to find a group, see how current it is, and request to join, all inside a page that looks like the MIS Hub.

**Approach:** Build the front-end shell (Hub nav, Hub home stub, routing, session store, demo role switcher), sample data shaped to `data-model.md`, and every student-facing surface: Get Involved overview, group detail with join request, and staff role detail (CAP-1–5, 10, 11). Exec and Coordinator controls come in slices 2 and 3.

**Decisions (user, 2026-11-25):** Stack is React + Vite. Student staff content is sample data for now (the mock's MIS 200 TA and MIS 330 Student Staff, plus two realistic sample courses) in one editable data file; real content is swapped in before 11/30. The spec is kept whole at about 2,000 tokens.

## Boundaries & Constraints

**Always:** Spines win over mockups (DESIGN.md for visuals, EXPERIENCE.md for behavior). DESIGN.md tokens become CSS custom properties. Every email ends in `ua.edu`, and officers are listed with their own UA emails. Freshness is computed, never stored: within the demo's current semester → Fresh; older → Needs review; no content → Info pending. Pills always show text. Changes persist in `sessionStorage` only. Sample data uses real MIS org names and fictional officers. WCAG 2.2 AA per the EXPERIENCE Accessibility Floor. Responsive at ≥1024, 640–1023, and <640px.

**Never:** No backend, real auth, runtime network calls, analytics, or CDNs. No AI-generated text shown to students. No Exec or Coordinator edit, roster, inbox, Manage, or Approvals UI in this slice. No personal emails or phone numbers.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Fresh group | `last_updated` 2026-11 (demo today 2026-11-25, Fall 2026) | Green "Updated Nov 2026" | N/A |
| Stale group | Women in Tech `last_updated` 2025-09 | Amber "Needs review · Updated Sep 2025" plus the detail warning line | N/A |
| Info pending | ColorStack `status: Info Pending` | Gray pill; detail shows name, category, Program Office fallback; join form still shown | N/A |
| Join request | Student submits, note optional | Form replaced by Request sent; JOIN_REQUEST (status New) saved to session; reload shows "You requested to join on {date}." | Empty note allowed |
| Own-group Exec | Role = Group Exec (AIMS), on AIMS detail | Join form hidden | N/A |
| Role switch | Avatar menu → Coordinator | Page re-renders; toast "Viewing as Coordinator." | N/A |
| Unknown route | `#/groups/nope` | "We couldn't find that page" with link to overview | N/A |

</frozen-after-approval>

## Code Map

- Repo has no app code (README only). The new Vite app lives in `app/`; nothing outside `app/` changes except `.gitignore` (add `app/dist/`).
- `_bmad-output/planning-artifacts/ux-designs/ux-MIS-Connect-2026-11-18/mockups/key-overview.html`, `key-group-detail.html` -- visual reference and sample copy and data for the overview, group detail, join form, and Request sent. Reuse their CSS values, but take colors from DESIGN.md (success #166534, warning #8A5300, input-border #8C8580).
- `.../mockups/key-approvals.html` -- nav bar and avatar markup for the role switcher.
- `.../mockups/assets/hewson-hall.jpg` -- hero image (800 KB); copy to `app/src/assets/`.
- `_bmad-output/specs/spec-mis-connect/data-model.md` -- entity shapes for sample data.

## Tasks & Acceptance

**Execution:**
- [x] `app/package.json`, `app/vite.config.js`, `app/index.html` -- Vite + React 19, `@fontsource/inter` and `@fontsource/playfair-display` (local fonts, no CDN), `vite-plugin-singlefile` so `npm run build` emits one self-contained `dist/index.html` that opens by double-click; Vitest + Testing Library + jsdom; scripts `dev`, `build`, `test`.
- [x] `app/src/styles/hub.css` -- tokens as custom properties; nav, hero, cards, pills, meta row, officer table, form, toast, focus ring; three breakpoints and the phone menu button.
- [x] `app/src/data/seed.js` -- 6 groups (AIMS, Cybersecurity Club, Women in Tech, CMISS, MIS Ambassadors, ColorStack), officers with ua.edu emails and one primary each, 4 staff roles, `DEMO_TODAY = 2026-11-25`.
- [x] `app/src/lib/logic.js` -- pure functions: semester of a date, freshness state and label, ua.edu check, date formatting.
- [x] `app/src/state/store.jsx` -- React context: seed overlaid with `sessionStorage`; role; add a join request; reset demo; toast queue.
- [x] `app/src/App.jsx` + `app/src/routes/*.jsx` -- hash router (`#/`, `#/get-involved`, `#/groups/:id`, `#/staff/:id`, not found); Hub home stub with "Your Resources" grid including the Get Involved card; overview; group detail; staff detail.
- [x] `app/src/components/*.jsx` -- NavBar (with avatar role switcher and "Reset demo data"), Hero, GroupCard, StaffRoleCard, FreshnessPill, OfficerTable, JoinRequestForm, Breadcrumb, Toast.
- [x] `app/src/lib/logic.test.js`, `app/src/routes/*.test.jsx` -- unit tests for every I/O-matrix freshness case, semester boundaries, and email validation; component tests for the join request flow, hidden form for own-group Exec, role switch toast, and not-found route.
- [x] `app/README.md` -- how to run, build, and edit the sample data.

**Acceptance Criteria:**
- Given the Hub home, when the student clicks the Get Involved card or nav item, then the overview opens (1 click) and any group detail is 2 clicks from home.
- Given the overview, then every group card shows name, who it's for, category pill, and exactly one freshness pill, and each card is a single link whose accessible name includes the freshness text.
- Given a group detail, then it shows description, who it's for, cadence, how to join, apply link, and an officer table with the primary contact first and `mailto:` UA emails.
- Given a staff role detail, then it shows course, role, "How you're selected" steps, how to show interest, and the lead's UA email.
- Given a phone width (<640px), then layout is one column, the hero is 200px tall, nav collapses to a menu button, and tap targets are at least 44×44px.
- Given keyboard only, then every control is reachable in reading order with a visible focus ring, and Esc closes the avatar menu.

## Implementation Notes

## Spec Change Log

## Review Triage Log

| # | Source | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | blind, edge, vgap | Session saves full `data`, hiding later `seed.js` edits | medium | `store.jsx` writes whole state and spreads `saved.data` over seed; editor sees stale data until Reset. patch: persist only `role` + `joinRequests` |
| 2 | blind, edge | Phone menu stays open when a link keeps the same `section` | medium | `NavBar` closes only on `[section]` change; group detail → Get Involved keeps `get-involved`. patch: close on hash change |
| 3 | edge (claim) | Phone tap targets under 44px for `.meta-row a` and Program Office links | medium | Phone block in `hub.css` covers officer table, `.text-link`, crumbs only; spec AC requires 44×44. patch |
| 4 | vgap | No test navigates after mount or checks focus-on-navigate | medium | Pre-verified: `renderAt` sets hash before mount; no `hashchange` test. patch: add test |
| 5 | vgap, blind | Single-file build not checked automatically | medium | Pre-verified; delivery artifact unguarded. patch: `build:check` script |
| 6 | orchestrator | Hero subtitle contrast ~3.5:1 over bright photo areas | medium | White 16px text on `rgba(28,25,23,.45)` over ~#E8E4DE column ≈ 3.5:1 < 4.5:1. patch: text-shadow, token unchanged |
| 7 | edge | Typed note carries over when moving group to group | low | `GroupDetail` reuses `JoinRequestForm` instance across ids. patch: `key={group.group_id}` |
| 8 | edge | Note text returns after Reset demo | low | `note` never cleared after submit. patch: clear on submit |
| 9 | vgap | `removal_requested` filter untested | low | Pre-verified; privacy rule unpinned. patch: unit test |
| 10 | vgap | Hub stub routes untested | low | grep finds no test. patch: test |
| 11 | blind | README lacks `cd app`; claims Program Office fallback on stale groups | low | README Run section; group stale line follows EXPERIENCE (no fallback). patch: README wording |
| 12 | blind | Dead CSS (`.pending-line` margin override, unused danger vars) | low | Direct deletion. patch |
| 13 | edge | Duplicate React keys if two selection steps are identical | low | `key={step}`; direct fix. patch |
| 14 | blind, edge, vgap | Malformed hash `%E0` throws in `decodeURIComponent` | low | Real but only via hand-typed bad URL; fix adds a guard. rejected (low, unlikely) |
| 15 | blind, edge | Overview crashes if a staff role's `course_id` is missing | low | Only via seed typo; loud failure. rejected (low, unlikely, guard) |
| 16 | blind, edge | StrictMode focuses title on first dev load | low | Dev-only; demo uses build. rejected (low, guard) |
| 17 | blind | Info pending group confirmation promises an officer/Teams | low | Copy is EXPERIENCE's Request sent text; seed sets platform. rejected (low) |
| 18 | blind | Stale group line lacks Program Office fallback | false | Matches EXPERIENCE State Patterns "Needs review" exactly; README wording handled in #11 |
| 19 | blind | Info pending detail hides `who_its_for` | false | EXPERIENCE: "shows the name and category only" |
| 20 | blind | Coordinator role behaves like Student | false | Slice 1 Never-list excludes Coordinator UI; form hidden only for own Exec per EXPERIENCE |
| 21 | blind | No lockfile | false | `app/package-lock.json` exists (excluded from review diff) |
| 22 | blind | Officer table empty state has no fallback contact | low | No published seed group has zero officers; fix adds branch. rejected |
| 23 | blind | Two ways to join (MySOURCE + request) confuse | false | CAP-1 requires the apply link; placeholders are documented |
| 24 | edge | Staff card shows "not posted" when summary empty but steps exist | low | No such seed entry. rejected |
| 25 | edge | Lead with `removal_requested` still shown on staff detail | low | No such seed entry; adds guard. rejected |
| 26 | edge | Empty "How to join" heading if field blank | low | Required field per data model. rejected |
| 27 | edge | Corrupt `joinRequests` in session crashes | low | Only via tampered storage; #1 narrows saved shape. rejected |
| 28 | edge | Padded email passes check but renders padded mailto | low | Seed has no padding. rejected |
| 29 | edge | Date regex has no end anchor / day check | low | Internal data only. rejected |
| 30 | edge | Roster person missing from people is dropped silently | low | Seed integrity holds. rejected |
| 31 | vgap | Re-request after Declined untested | low | Pre-verified; Declined unreachable until slice 2. defer |

## Design Notes

Hash routing keeps the single-file build working from `file://`. Freshness uses a fixed demo "today" so the presentation is stable on any date; semesters are Spring (Jan–May), Summer (Jun–Jul), Fall (Aug–Dec).

## Verification

**Commands:**
- `npm --prefix app test -- --run` -- expected: all pass
- `npm --prefix app run build` -- expected: `app/dist/index.html` produced with no errors

**Manual checks:**
- Open `app/dist/index.html` by double-click at 1280px and 390px; walk Flow 1 (Maya) and Flow 2 (Marcus) from EXPERIENCE.md end to end.
