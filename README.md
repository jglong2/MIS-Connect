# MIS Connect

A clickable prototype of a **Get Involved** section for the University of Alabama MIS Hub. It helps MIS students find student groups, reach their officers, and learn how student staff (TAs, lab assistants) are chosen. It also gives group officers and the MIS Program Coordinator a simple way to keep that information current.

This is the MIS 430 final project (Fall 2026) by team **Mach 16**: Logan Averette, Jonathan Graham, Griffin Long, and Olukayode Akinrelere.

## The problem

In the UA MIS program, getting involved depends on who you already know. Group info, officer contacts, and student staff openings live in Teams channels and GroupMes that only insiders see. Our interviews showed that transfers, students who switch into MIS, and first-semester students miss out. Most students couldn't name a group contact without asking someone. The current Hub listing showed graduated officers, and students stopped trusting it.

MIS Connect is a front door from the MIS Hub into the existing channels, and keeping it current is part of the product.

## What the prototype does

There's no real login. The avatar menu (top right) has a **demo role switcher**:

| Role | Demo account | What they can do |
|---|---|---|
| **Student** | Griffin Long | Browse groups and student staff roles, see officers' UA emails, see how current each entry is, send a join request |
| **Group Exec** | Molly Waldron (AIMS) | Edit the AIMS page, **Update Officer Roster** with AI, handle **Join Requests**. Every change waits for Coordinator approval |
| **Coordinator** | Dana Ellis | Approve or return Exec updates, edit any entry directly, see **Content Health**, send AI-drafted refresh requests |

**Freshness pills.** Every entry shows how current it is: green "Updated Nov 2026", amber "Needs review · Updated Sep 2025", or gray "Info pending". The demo "today" is fixed at Nov 25, 2026.

**AI features (simulated, maintenance only).**
- **Update Officer Roster:** paste a messy officer post from Teams, and the AI reads it into an editable roster table. Lines it can't read are flagged, and nothing is submitted until a person reviews it.
- **Refresh requests:** the Coordinator gets editable, AI-drafted emails to the contacts of stale entries, prefilled with what's on file.

No AI text is ever shown to students. We deliberately left out a student chatbot because it would repeat stale information with confidence.

**Contacts.** Only UA-issued emails (`ua.edu`) appear, and the prototype shows no personal emails or phone numbers.

## Run it

The quickest way is to open **`app/dist/index.html`** in a browser. It's one self-contained file that works offline with no server needed.

To run, test, or rebuild from source (requires Node 20+):

```sh
cd app
npm install
npm run dev            # http://localhost:5173
npm test -- --run      # run all tests once
npm run build:verify   # build dist/index.html and check it's self-contained
```

## Demo walkthrough

1. **Student:** Hub home → **Get Involved** → pick a group → read about it and **Request to join**. Open a Student Staff card to see how TAs are selected. Notice Women in Technology is marked *Needs review*.
2. **Group Exec:** on the AIMS page, click **Update Officer Roster** → **Use sample officer post** → review the AI-read table → **Submit for approval**. Then open **Join Requests** and mark requests added or declined.
3. **Coordinator:** open **Manage** → **Approvals** → approve the AIMS update, and AIMS turns green for students. On **Content Health**, draft and send refresh requests to stale entries.

Use **Reset demo data** in the avatar menu to start over.

## Repository layout

| Path | What's there |
|---|---|
| `app/` | The React + Vite prototype. See [`app/README.md`](app/README.md) for editing the sample data |
| `app/src/data/seed.js` | All groups, officers, courses, and staff roles |
| `_bmad-output/planning-artifacts/briefs/` | Product brief |
| `_bmad-output/planning-artifacts/ux-designs/` | UX design: `DESIGN.md` (look), `EXPERIENCE.md` (behavior), and key-screen mockups |
| `_bmad-output/specs/spec-mis-connect/` | Spec: capabilities, data model, user testing protocol, rollout and handoff |
| `_bmad-output/implementation-artifacts/` | Build specs for each slice, with review triage logs |
| `_bmad/` | BMAD workflow tooling used to plan and build the project |

## How it was built

We planned and built MIS Connect with the **BMAD** AI-assisted workflow: product brief → UX design → spec → build in slices (student side, Exec side, Coordinator approvals, Content Health). Each slice was reviewed before it was committed.

The stack is React 19, Vite, Vitest, and Testing Library. The app uses hash routing and `sessionStorage`, and has no backend, network calls, or analytics.

## Prototype limits

- Data is sample data. Group info comes from UA's The Source. Some details are made up for the demo: lead TA emails, the Program Support card, some About text, and placeholder MySOURCE and interest-form links.
- Changes last only for the browser session.
- Hub navigation placement and a named content owner are recommendations to the Hub owner, not live features.
