---
id: SPEC-mis-connect
companions:
  - ../../planning-artifacts/ux-designs/ux-MIS-Connect-2026-11-18/EXPERIENCE.md
  - ../../planning-artifacts/ux-designs/ux-MIS-Connect-2026-11-18/DESIGN.md
  - data-model.md
  - user-testing.md
  - rollout-and-handoff.md
sources:
  - ../../planning-artifacts/briefs/brief-MIS-Connect-2026-11-18/brief.md
  - ../../planning-artifacts/briefs/brief-MIS-Connect-2026-11-18/addendum.md
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# MIS Connect

## Why

**Pain to solve, under a course mandate.** In the UA MIS program, getting involved depends on who you already know. Group info, officer contacts, and student staff openings live in Teams channels and GroupMes that only insiders belong to. Interviews (10/28–10/29/26, six students, three executives) showed the gap is access, not information. Connected students reported no trouble. A transfer and a mid-degree switcher missed events and didn't know who to email or that paid student staff roles exist. Four of six students couldn't name a contact without asking someone. The existing MIS Hub lists graduated officers, and that cost it one student's trust for good: "If it's outdated once, people stop trusting it." Executives keep answering "how do I get involved?" and "how are student staff chosen?", and nobody owns the group info, which is split across MySOURCE, SharePoint, and Teams. MIS Connect is a front door from the Hub into the existing channels, and keeping it current is part of the product. It is the MIS 430 final project for team Mach 16.

## Capabilities

- **CAP-1** — Group directory (M1, M3)
  - **intent:** A student can browse every MIS affinity group on one overview and open a detail page with what it does, who it's for, meeting cadence, exact joining steps, and the application link.
  - **success:** Every sample group appears on the overview. Its detail page shows all five fields, or the Info pending state when the group hasn't sent content.
- **CAP-2** — UA-issued officer contacts (M2)
  - **intent:** A student can see a group's current officers with exec title and their own UA email, primary contact first.
  - **success:** Each contact row shows name, title, and a `mailto:` link to the officer's UA address ending in `ua.edu`. No personal phone or email appears anywhere.
- **CAP-3** — Student staff by course (M4)
  - **intent:** A student can see, for each MIS course, which TA or student staff role supports it, how selection works, how to show interest, and the lead's UA contact.
  - **success:** A test participant can explain the selection process for a course after viewing its staff page.
- **CAP-4** — Visible freshness (M5)
  - **intent:** Every group and staff entry shows how current it is: Fresh, Needs review, or Info pending.
  - **success:** The pill is present as text on every card and detail header and is never hidden. A Needs review detail page warns that contacts may have changed. An Info pending entry still renders and doesn't block launch.
- **CAP-5** — Student join request (M7)
  - **intent:** A student can ask to be added to a group's live channel without knowing anyone in it.
  - **success:** Submitting the form (name and UA email prefilled and read-only, interest note optional) replaces it with a "Request sent" confirmation that names the next step and the one-week timeframe. The form is available on Info pending groups and hidden from that group's own Exec.
- **CAP-6** — Join-request inbox (M7)
  - **intent:** A group's Exec (or the Coordinator) can review pending join requests and mark each one added or declined.
  - **success:** "Mark added" moves a request to Done. "Decline" confirms once, then removes it. Requests older than 7 days show a "Waiting {n} days" flag. An empty inbox reads "No requests right now."
- **CAP-7** — Manual edit
  - **intent:** An Exec can propose edits to their own group, and the Coordinator can edit any group or staff role.
  - **success:** A Coordinator save publishes immediately and refreshes the Updated date and pill. An Exec save sends the change to CAP-12 and shows "Pending approval" on the group; the live entry stays unchanged until it's approved. Missing required fields or a non-`ua.edu` email block the save with inline errors.
- **CAP-8** — AI roster update
  - **intent:** An Exec or the Coordinator can paste a messy officer list and have it turned into the standard roster template.
  - **success:** The paste produces an editable table of parsed name, title, and email, with unreadable lines flagged. Submitting is only possible from that review step. An Exec's roster goes to CAP-12 for approval; a Coordinator's publishes directly and updates the officers and the freshness date.
- **CAP-9** — Content Health and AI refresh requests (M6)
  - **intent:** The Coordinator can see the freshness of every entry, then send AI-drafted refresh requests, prefilled with current info, to only the groups that need them.
  - **success:** Content Health summarizes stale and pending counts. The drafts are editable and selectable, and sending marks rows "Request sent · due {date}". Missed due dates show Overdue, with at most 2 follow-ups. When every entry is fresh, it says so and disables the refresh action.
- **CAP-10** — Hub entry point (M8)
  - **intent:** A student can reach the Get Involved overview from the Hub home in one click and a group detail in two.
  - **success:** The mockup shows a "Get Involved" nav item and a "Your Resources" card. The handoff states the placement as a recommendation to the Hub owner.
- **CAP-11** — Demo role switcher
  - **intent:** A presenter can switch between Student, Group Exec (AIMS), and Coordinator to show each role's controls.
  - **success:** Switching from the avatar menu re-renders the current page with that role's controls and shows a toast naming the role.
- **CAP-12** — Coordinator approval queue
  - **intent:** The Coordinator can review every Exec update (manual edit or AI roster) before it reaches students.
  - **success:** Exec submissions are listed for the Coordinator with what changed. "Approve" publishes the change and refreshes the Updated date and pill. "Return" sends it back to the Exec with a note and leaves the live entry unchanged.

## Constraints

- Deliverable is a front-end clickable mockup. Sample data is shaped to `data-model.md`, nothing is saved to a server, submits and AI steps are simulated, and changes persist only for the browser session.
- No Hub publishing access: the output is a handoff (mockup, data model, content package) to the Hub owner, not a live page.
- Contacts are UA-issued only, and every email must end in `ua.edu`. Each officer's own UA email is listed; because it is school-issued, no opt-in step is required.
- AI is maintenance automation only. No AI-generated text reaches students, and every AI action ends on a human review screen.
- Publish rule: the Coordinator (owner) approves every Exec update, whether a manual edit or an AI roster, before it publishes. Only the Coordinator's own edits publish directly. AI output always passes the review step first.
- Scope by role: an Exec acts only on their own group. The Coordinator acts on all groups and staff roles.
- The page sends students into the existing Teams and GroupMe channels and never replaces them. The primary action is a reviewed join request, not a raw channel link, because a channel link may not work for a non-member.
- Visual identity must be indistinguishable from the MIS Hub (`DESIGN.md`). Behavior follows `EXPERIENCE.md`, and where a mockup disagrees with EXPERIENCE.md, the document wins.
- Responsive: demoed on a laptop and usable on a phone. Must meet WCAG 2.2 AA, freshness is never conveyed by color alone, and phone tap targets are at least 44×44px.
- Sample data uses real MIS org names with fictional officers and no interviewee names.
- Dates: build due 2026-11-23, final presentation and handoff 2026-11-30, project end 2026-12-04. The course requires an AI component, an interactive mockup, and a BMAD decision log, and the simulated AI screens satisfy the AI requirement.

## Non-goals

- Recruiting or role-filling tools. Executives have never failed to fill a role.
- In-page group applications. The join request only asks to be added to the channel.
- Messaging or chat.
- Non-MIS organizations.
- Personal phone numbers or emails.
- Student accounts or personalization.
- A student-facing AI chatbot. It would repeat stale content with false confidence and hide the freshness signal.
- A live deployment, real backend, or real authentication.
- Pageviews as a success metric. Connected students browsing would inflate them.
- Should-haves (S1 single exec update channel, S2 first-semester "start here", S3 top-two answers per group) and could-haves (interest filter, events, digest, calendar feed, search) unless time allows after the must-haves.

## Success signal

- **Prototype test:** six participants, four of them unconnected. Each task passes when at least four of six participants succeed:
  - pick a group from its description, not just its name, in under 90 s
  - name a concrete next step within 30 s
  - explain how student staff are selected
  - notice the last-updated date without being prompted

  The protocol is in `user-testing.md`.
- **After launch** (handoff targets): at least 70% of groups updated within the current semester by midterm; zero dead-contact reports; join requests reviewed within one week; unaided group recall among new students beats the 2-of-5 baseline; executives report fewer repeat questions.

## Assumptions

- The incoming MIS program coordinator (not yet hired) accepts ownership of the page and the refresh cycle. M4, M6, and M8 depend on this.
- "Fresh" means `last_updated` falls within the current semester. The sources give no other staleness threshold.
- In production, the Hub login supplies the student's name and UA email for the join-form prefill. MIS Connect adds no accounts.
- UX defaults accepted at UX finalize: derived color tokens, the Exec role bound to AIMS, browser-session persistence, and phone nav collapsing to a menu button.

## Decisions on record

- The per-course student staff selection content (CAP-3) is supplied by team member jglong2.
- Launch placement for unconnected students is intro MIS courses.
- Join requests need no FERPA or privacy review.
