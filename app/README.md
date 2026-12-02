# MIS Connect mockup

A clickable front-end mockup of the **Get Involved** section of the UA MIS Hub
(React + Vite). It has no backend, no login, no network calls, and no analytics.
Changes such as join requests and the demo role last only for the browser tab's
session (`sessionStorage`).

It covers the student side (Hub home, Get Involved overview, group and staff
role detail, join request), the Group Exec side (edit, Update Officer Roster,
Join Requests), and the Coordinator side (Manage: Content Health, refresh
requests, Approvals). See the root [README](../README.md) for a demo walkthrough.

## Run

Requires Node 20+.

```sh
cd app
npm install          # once
npm run dev          # http://localhost:5173
npm test             # Vitest in watch mode; add -- --run for a single pass
npm run build        # writes dist/index.html
npm run build:verify # build, then check that dist/index.html is fully self-contained
```

`npm run build` writes one self-contained `dist/index.html`. The JavaScript, CSS,
fonts, and the Hewson Hall photo are all inlined, so you can open the file by
double-clicking it or email it as an attachment. Routes use the URL hash
(`#/get-involved`, `#/groups/aims`, `#/staff/mis-200-ta`), so they work from `file://`.

## Demo controls

- **Avatar menu (top right):** switch between Student, Group Exec (AIMS), and
  Coordinator. **Reset demo data** clears everything changed in this session.
- **Demo "today"** is fixed at 2026-11-25 (Fall 2026), so freshness pills look the
  same on any presentation date. Change `DEMO_TODAY` in `src/data/seed.js` to move it.

## Edit the sample data

All content lives in **`src/data/seed.js`**. The shapes follow
`_bmad-output/specs/spec-mis-connect/data-model.md`.

- `groups`: one entry per affinity group. A group with `status: 'Info Pending'`
  (or no description) shows the gray **Info pending** state.
- `people` and `groupRoster`: officers. Give each group exactly one
  `is_primary_contact: true`. Use the officer's own UA email.
- `courses` and `staffRoles`: student staff roles. `selection_process` is the
  list of steps under "How you're selected". An empty list means **Info pending**.
- `PROGRAM_OFFICE`: the fallback contact shown on Info pending entries and stale staff roles.

Freshness is never stored; it is computed from `last_updated` (`'YYYY-MM-DD'`):

| `last_updated` | Pill |
|---|---|
| In the same semester as `DEMO_TODAY` | Fresh: "Updated Nov 2026" |
| An earlier semester | Needs review: "Needs review · Updated Sep 2025" |
| Missing, or no content | Info pending |

Semesters are Spring (Jan–May), Summer (Jun–Jul), and Fall (Aug–Dec).

Rules the tests enforce: every email must end in `ua.edu` (subdomains such as
`crimson.ua.edu` are fine), and every group with officers has exactly one primary
contact. Run `npm test -- --run` after you edit the data.

Group info comes from UA's The Source. Some details are still **placeholders**:
the lead TA emails, the Program Support card, the MySOURCE and interest-form
links, and the Program Office email. They're flagged in `seed.js`.
