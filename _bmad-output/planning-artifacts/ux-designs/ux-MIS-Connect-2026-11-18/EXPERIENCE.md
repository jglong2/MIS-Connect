---
title: "EXPERIENCE: MIS Connect"
status: final
created: 2026-11-18
updated: 2026-11-25
sources:
  - ../../briefs/brief-MIS-Connect-2026-11-18/brief.md
  - ../../briefs/brief-MIS-Connect-2026-11-18/addendum.md
  - imports/image.png
  - imports/ux-misconnect.png
  - imports/ux2-misconnect.png
  - imports/hewson hall.jpg
  - ../../../specs/spec-mis-connect/SPEC.md
---

# MIS Connect: Experience Spine

## Foundation

- **What it is:** a clickable front-end mockup of a new **Get Involved** section inside the UA MIS Hub. It uses responsive web layouts, is demoed on a laptop, and works on a phone.
- **Data:** sample data shaped like `../../../specs/spec-mis-connect/data-model.md`. Nothing is saved to a server. Join requests, edits, and AI actions are simulated. Changes persist in the browser for the length of the demo session.
- **Visual identity:** `DESIGN.md`. This document covers behavior only.
- **UI framework:** none is mandated here; it is chosen at build time.
- **Placeholders:** quoted copy uses placeholders such as {Group}, {Mon YYYY}, {n}, {date}, and {note}. Design tokens always use a dotted path, such as `{colors.primary}`, and are defined in `DESIGN.md`.
- **Three roles**, switchable for the demo:

| Role | Sees | Can do |
|---|---|---|
| Student (default) | Everything public | Browse, read, submit a join request |
| Group Exec | Student view + their own group's controls | Submit edits and roster updates (AI) for their group to the Coordinator for approval; handle join requests |
| Coordinator | Student view + controls on every entry + Manage (Content Health, Approvals) | Edit any group or staff role (publishes directly), approve or return Exec updates, draft refresh requests (AI), see staleness across the program |

The mockup has no real login. A **demo role switcher** in the avatar menu changes the active role. The Exec role is tied to one sample group (AIMS).

**Publish rule.** An Exec's changes never reach students directly. Every Exec submission, whether a manual edit or an AI roster update, waits in the Coordinator's **Approvals** queue until the Coordinator approves or returns it. Only the Coordinator's own edits publish immediately. Students always see the last approved version.

**Submission rules.** A group has at most one open submission (Pending or Returned). Edit or Update Officer Roster while one is open works on that submission: Edit opens it in the Edit form, and a roster paste replaces the officers part of it. Resubmitting replaces it in the queue. If the Coordinator edits a group directly while it has a pending submission, the approval card shows "The live entry changed after this was submitted." above the changes.

## Information Architecture

| Surface | Reached from | Purpose | Roles |
|---|---|---|---|
| Hub home (existing) | Hub | Adds a **Get Involved** card to "Your Resources" | All |
| **Get Involved overview** | Nav item "Get Involved" or the home card (1 click) | Hero banner with the title and intro line, then the **Affinity Groups** card grid and the **Student Staff** card list | All |
| **Group detail** | Group card (2 clicks from home) | Description, who it's for, meeting cadence, how to join, officer contacts, freshness, join request form | All; edit controls for its Exec and the Coordinator |
| **Staff role detail** | Staff card | Course, role, how selection works, how to express interest, lead contact, freshness | All; edit controls for the Coordinator |
| **Edit group** | "Edit" button, pencil icon, or "View submission" / "Edit and resubmit" on the submission banner | Form with every editable group field. Exec: "Submit for approval". Coordinator: "Save" publishes with a fresh "Updated" date | Exec (own group), Coordinator |
| **Edit staff role** | "Edit" on staff detail | Form for selection process, how to apply, interest link | Coordinator |
| **Roster update (AI)** | "Update Officer Roster" on group detail | Paste text → review the parsed roster → submit for approval (Exec) or publish (Coordinator) | Exec, Coordinator |
| **Join requests** | "Join Requests (n)" header button on group detail | List of pending requests; mark added or decline | Exec (own group), Coordinator |
| **Manage** | "Manage" nav item | Page titled "Manage" with two tabs: **Content Health** (default) and **Approvals** | Coordinator |
| **Content Health** | Manage → "Content Health" tab | Every group and staff role with freshness status; bulk refresh action | Coordinator |
| **Approvals** | Manage → "Approvals (n)" tab, or "Review" on a group's submission banner (opens at that group's card) | Exec submissions waiting for review, each showing only what changed; approve or return with a note | Coordinator |
| **Refresh requests (AI)** | "Draft refresh requests" in the Content Health tab | Review AI-drafted, prefilled emails per group → send | Coordinator |

**Visual references:**
- [`mockups/key-overview.html`](mockups/key-overview.html): overview in Nov 2026, after Flow 6 (AIMS is Fresh).
- [`mockups/key-group-detail.html`](mockups/key-group-detail.html): group detail and join form, including Request sent.
- [`mockups/key-roster-update.html`](mockups/key-roster-update.html): roster review step and the Exec's pending banner after submitting (Flow 3, before approval).
- [`mockups/key-content-health.html`](mockups/key-content-health.html): Manage → Content Health and refresh drafts in Jan 2027 (Flow 5).
- [`mockups/key-approvals.html`](mockups/key-approvals.html): Manage → Approvals, inline Return, empty queue, and the Exec's pending or returned banner (Flow 6).

Surfaces without a mockup (staff role detail, edit forms, join requests, role switcher) are built from the tables in this document. If a mockup disagrees with the spines, the spines win: `DESIGN.md` for visuals, this document for behavior.

**Closure check.** Every spec capability has a surface (brief story in parentheses):
- **CAP-1 (M1, M3):** overview and group detail, including cadence and how to join
- **CAP-2 (M2):** officer contacts on group detail
- **CAP-3 (M4):** staff role detail
- **CAP-4 (M5):** freshness pill everywhere
- **CAP-5, CAP-6 (M7):** join request form and Join requests page
- **CAP-7:** Edit group and Edit staff role
- **CAP-8:** Roster update (AI)
- **CAP-9 (M6):** Content Health and refresh requests
- **CAP-10 (M8):** nav item and home card
- **CAP-11:** role switcher
- **CAP-12:** Approvals tab and the submission banner on group detail

The brief's should-haves (S1–S3) and could-haves are out of the mockup unless time allows.

## Voice and Tone

The voice is plain, specific, and reassuring. The student reading this page usually feels like an outsider, and the copy should never assume they know anyone or any jargon.

| Do | Don't |
|---|---|
| "You don't need to know anyone to join." | "Reach out to your network to get connected!" |
| "Updated Nov 2026" | "Last modified: 11/14/2026 09:32" |
| "Needs review · Updated Sep 2025. Contacts may have changed." | "WARNING: Outdated information" |
| "Request sent. An AIMS officer will add you to the group's Teams channel. Most requests are answered within a week." | "Success! ✓" |
| "How you're selected" | "Selection methodology" |
| "Info pending: this group hasn't sent its details yet." | "No data." |
| Exec/Coordinator: "3 groups need review this semester." | "Action required!!" |
| AI screens: "Here's what we read from your paste. Check it before you submit." | "AI has updated your roster." |
| Exec after submitting: "Sent for approval. Students still see the current info until the Coordinator approves." | "Pending admin moderation." |
| Coordinator returning: Returned by Coordinator: "Please add the room number for meetings." | "Rejected." |

## Component Patterns

Visual specs are in `DESIGN.md.Components`. Component names match across both files.

| Component | Use | Behavior |
|---|---|---|
| Nav bar | Every page | The Hub nav bar with a **Get Involved** item, plus **Manage** for the Coordinator only. On phones the items collapse into a menu button. |
| Hero banner | Overview only | Static. Not a link. |
| Breadcrumb | Detail, edit, roster, and Join requests pages | "Get Involved › {Group}", plus "› Roster update" or "› Requests" on sub-pages. Every crumb except the last is a link. |
| Group card | Overview | The whole card is a link to the group detail page. Edit roles also see a pencil icon that opens Edit directly. |
| Staff role card | Overview | The whole card is a link to staff role detail. |
| Freshness pill | Every card and detail header | Computed from `last_updated`: within the current semester → Fresh; older → Needs review; no content → Info pending. Never hidden. |
| Status pill | Join requests, Content Health, AI screens, join confirmation | Labels that aren't freshness. Each always carries its text. The visual variant for each label is listed under Status pills in DESIGN.md. |
| Meta row | Group and staff detail, request rows, approval card | Read-only icon and text. Not interactive. |
| Officer contact table | Group detail | One row per officer: name, exec title, and UA email as a `mailto:` link. The primary contact is listed first and labeled "primary contact". |
| Join request form | Group detail | Name and UA email are prefilled and read-only (from the Hub login). The interest note is optional. Submitting replaces the form with the "Request sent" state. It is hidden for the group's own Exec. |
| Edit controls | Cards and detail headers | Visible only to edit roles. The pencil icon and the "Edit" button both open the Edit form. |
| AI action button | Group detail ("Update Officer Roster"), Content Health ("Draft refresh requests") | Opens the matching AI review page. It never publishes or sends anything by itself. |
| Edit form | Edit group / staff | Group fields: name, description, who it's for, meeting cadence, how to join, apply link, channel access note. Staff fields: selection process, how to apply, interest link. **Coordinator:** "Save" → toast "Saved. {Group} now shows Updated {Mon YYYY}." → returns to the detail page with a fresh pill. **Exec:** "Submit for approval" → toast "Sent for approval. Students still see the current info until the Coordinator approves." → returns to the detail page with the pending banner; the live entry is unchanged. An open submission follows the Submission rules in Foundation. Cancel discards changes without asking. |
| Roster paste (AI) | Roster update | Step 1: a textarea and a "Read roster" button. Step 2: a table of parsed rows (name, title, email, primary contact) with every cell editable, and unrecognized lines listed below it. Step 3: **Coordinator** "Publish roster", which updates the officers and the freshness date; **Exec** "Submit for approval", which sends the roster to Approvals under the Submission rules. Nothing leaves step 2 unreviewed. |
| Submission banner | Group detail (Exec and Coordinator only) | Sits under the page header; students never see it. **Pending:** "Your update is waiting for Coordinator approval. Students still see the current info." with "View submission", which opens the pending version in the Edit form. The Coordinator instead sees "{Group} has an update waiting." with "Review", which opens Manage → Approvals at that group's card. **Returned:** Returned by Coordinator: "{note}" with "Edit and resubmit", which opens the returned version in the Edit form. |
| Approval card | Approvals tab | One card per group submission. The header shows the group name and source ("Manual edit" or "Roster update (AI)"). A meta row below shows who submitted it and when. Then come only the changed fields. Each changed field shows **Current** beside **Proposed**, each with a text label (visually hidden on wide screens). Roster submissions list officers as Added / Removed / Changed, and may note unchanged officers in the meta row. Actions, right-aligned: "Return" then "Approve". "Approve" publishes, refreshes the Updated date and pill, and shows the toast "Published. {Group} now shows Updated {Mon YYYY}." "Return" expands an inline note field (required), "Cancel", and "Send back". No dialog is used. |
| Refresh drafts (AI) | Refresh requests | One card per stale or pending group with an editable message prefilled with the group's current info. Checkboxes select which to send; "Send N requests" marks them Sent (simulated). |
| Content Health table | Content Health tab | Three summary tiles (Up to date, Needs review, Info pending), then a table of every entry: name, type, freshness or status pill, primary contact, and a send checkbox. Not sortable (6–10 groups). |
| Request row | Join requests | "Mark added" moves the request to a Done list. "Decline" opens the decline dialog; confirming sets the request to Declined and hides it from the inbox. Requests older than 7 days get a "Waiting {n} days" status pill. |
| Decline dialog | Join requests | "Decline {student}'s request? They won't be notified in the mockup." with "Cancel" and "Decline". Esc or Cancel closes it with no change. It is the only dialog in MIS Connect. |
| Tabs | Manage (Content Health, Approvals) | Text tabs under the page title. Content Health is the default tab. A count appears in the label only when it is above zero, e.g. "Approvals (1)". The active tab carries `aria-current="page"`. Tab-specific actions, such as "Draft refresh requests", sit inside the tab panel. |
| Toast | After Save, Submit for approval, Publish roster, Approve, Send back, Send N requests, and a role switch | One at a time, bottom center, dismisses itself after 5 seconds, `aria-live="polite"`. Text only, no actions. |
| Role switcher | Avatar menu | Three options. Switching re-renders the current page with that role's controls and shows a toast: "Viewing as Group Exec (AIMS)." |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Fresh | Cards, detail | Green pill "Updated {Mon YYYY}" |
| Needs review | Cards, detail | Amber pill. The detail page adds one line under the header: "This info is from {Mon YYYY}. Contacts may have changed." |
| Info pending (group) | Cards, detail | Gray pill. The detail page shows the name and category only, plus: "This group hasn't sent its details yet. Check back soon, or email the MIS Program Office." (with the email as a link). The join form is still available. |
| Info pending (staff role) | Cards, staff detail | Gray pill. The detail page shows the course and role only, plus: "Details for this role aren't posted yet. Email the MIS Program Office to ask how it's filled." |
| Request sent | Group detail | The form is replaced by a confirmation card with the next step and timeframe. Reloading during the demo shows "You requested to join on {date}." |
| No join requests | Join requests | "No requests right now." |
| AI parse partial | Roster update | Unparsed lines are listed below the table in an amber notice: "We couldn't read these lines. Add them by hand or skip them." |
| AI parse empty | Roster update | With an empty paste, "Read roster" is disabled. If zero rows parse: "We couldn't find any officers in that text. Check the paste or add officers by hand." with an empty editable table. |
| All fresh | Content Health | "Every group is up to date this semester." The refresh button is disabled. |
| Refresh request sent | Content Health row | Status pill "Request sent · due {date}". |
| Overdue | Content Health row | Status pill "Overdue". The send checkbox stays available for a follow-up. |
| Follow-ups used | Content Health row | Status pill "Overdue · 2 of 2 follow-ups sent". The send checkbox is disabled; the Coordinator follows up outside the app. |
| Nothing selected | Refresh requests | The send button is disabled and reads "Send requests". |
| Pending approval | Group detail (Exec, Coordinator) | Submission banner, Pending variant. The freshness pill and all public content keep showing the last approved version. |
| Returned | Group detail (Exec, Coordinator) | Submission banner, Returned variant. The live entry is unchanged. |
| No approvals | Approvals tab | "Nothing waiting for approval." The tab label reads "Approvals" with no count. |
| Return note empty | Approval card | "Send back" shows the inline error "Add a note so the Exec knows what to fix." |
| Validation | Edit forms, roster review | Required fields (group: name, description, how to join; staff role: selection process, how to apply) show inline errors on save or submit. Every email, including parsed roster emails, must end in `ua.edu`: "Use the officer's UA email (ending in ua.edu)." |

## Interaction Primitives

- Point-and-click and tap. Whole cards are links. No hover-only controls: edit icons are always visible to edit roles.
- Every surface has a link back to the overview, plus the browser Back button. Detail pages show a breadcrumb: "Get Involved › AIMS".
- The only dialog is the decline confirmation. Edit, AI, and approval steps are full pages or inline expansions, not modals.
- No infinite scroll. There are only about 6–10 groups.

## Accessibility Floor

- WCAG 2.2 AA. Freshness is always shown as **text** inside the pill, never as color alone. Contrast ratios are listed in `DESIGN.md` Colors.
- Each card is a single link with an accessible name, such as "AIMS, Updated Nov 2026".
- Every form field has a visible label. Errors are announced and tied to their field.
- Approval card values always carry a "Current" or "Proposed" text label; strikethrough is never the only cue.
- Toasts use `aria-live="polite"`.
- Keyboard: the Tab order follows the reading order, focus rings are visible, and Esc closes the decline dialog.
- Minimum tap target on phones: 44×44px.

## Responsive & Platform

| Width | Behavior |
|---|---|
| ≥1024px (demo laptop) | Group grid shows 3 columns; page layouts follow DESIGN.md Layout & Spacing. |
| 640–1023px | Group grid shows 2 columns. Header actions wrap under the title. |
| <640px (phone) | 1 column with `{spacing.gutter-mobile}` side margins. The hero shrinks to 200px tall. Nav items collapse into a menu button (no Hub phone screenshot was supplied, so this follows common practice). The join form is full-width. |

## Inspiration & Anti-patterns

- **Lifted from the MIS Hub:** the nav bar, the Resources card grid, the Events admin cards with pencil and trash icons, the Resume Portal's form cards and read-only inputs, and the status pills. MIS Connect should be indistinguishable from the rest of the Hub.
- **Rejected: a student-facing chatbot.** It would repeat stale content and hide the freshness signal (see the brief).
- **Rejected: a direct Teams or GroupMe link as the main action.** A channel link may not work for a non-member. A join request reviewed by an officer replaces it.
- **Rejected: auto-publishing AI output.** Every AI action ends on a human review screen.
- **Rejected: Exec edits publishing directly.** Exec updates wait for the Coordinator, the page owner, so one owner vouches for everything students see.

## Key Flows

### Flow 1: Finding a group (Maya, transfer student, week 3, laptop in the library)

1. Maya transferred from a community college. She doesn't know anyone in MIS and has heard there are "clubs," but doesn't know their names.
2. She opens the MIS Hub to check attendance and sees a **Get Involved** card in "Your Resources". She clicks it.
3. The overview opens with a photo of Hewson Hall under the title "Get Involved" and the line "Groups and student jobs in the MIS program. You don't need to know anyone to join." Six group cards follow below it. She scans the "who it's for" lines and the category pills, and the Cybersecurity Club card says "For students into security, ethical hacking, and CTF competitions."
4. She opens it. The detail page shows what the club does, "Meets every other Tuesday, 6 PM, Alston 30", how to join, and two officer contacts. The green pill says "Updated Nov 2026".
5. She types "Interested in CTFs, no experience yet" in the interest box and clicks **Request to join**.
6. **Climax:** the form is replaced with "Request sent. A Cybersecurity Club officer will add you to the club's Teams channel. Most requests are answered within a week." She got into the channel without having to know anyone.

Failure: the group shows **Info pending**. Maya sees the gray pill, reads "This group hasn't sent its details yet," and can still submit a join request. She also sees the Program Office email as a fallback.

### Flow 2: Learning how TAs are chosen (Marcus, switched into MIS this semester, on his phone)

1. Between classes, Marcus hears that students get paid to help with MIS courses. On his phone he opens the Hub, taps the menu, then **Get Involved**.
2. He scrolls past the groups to **Student Staff**: one card per course. He taps "MIS 200: Intro to MIS".
3. The detail page has a **How you're selected** section in three plain steps, "How to show interest" with a link to the interest form, and the lead's UA email.
4. **Climax:** Marcus can explain the process ("finish the course with a B+, fill out the interest form by week 10, the lead TA interviews") instead of thinking "you just get asked."

Failure: the staff entry is amber, "Needs review · Updated Jan 2025". Marcus sees "Contacts may have changed" and emails the Program Office instead of a possibly graduated lead.

### Flow 3: Updating a group at officer turnover (Aaliyah, AIMS VP, laptop)

1. New AIMS officers were elected. Aaliyah switches the demo role to **Group Exec (AIMS)**. The AIMS page now shows **Edit**, **Update Officer Roster**, and **Join Requests (3)**.
2. She clicks **Update Officer Roster** and pastes the officer list from the group's Teams post. It's messy text with names, titles, and UA (crimson.ua.edu) emails.
3. She clicks **Read roster**. A table shows 5 parsed officers. One line ("congrats everyone!!") is flagged as unreadable and she skips it. She fixes one title in place.
4. She clicks **Submit for approval**.
5. **Climax:** she's returned to the AIMS page with the toast "Sent for approval. Students still see the current info until the Coordinator approves." A banner reads "Your update is waiting for Coordinator approval. Students still see the current info." The update took two minutes, not twenty, and she doesn't have to chase anyone. The Coordinator picks it up in Flow 6.

Alternate: she clicks **Edit** instead and changes the meeting time by hand. Submitting goes to the same approval queue. If she edits again before it's reviewed, Edit opens her pending version and resubmitting replaces it.

Failure: she types an officer's Gmail address. The field shows "Use the officer's UA email (ending in ua.edu)." and nothing is submitted until she fixes it.

### Flow 4: Handling join requests (Aaliyah, same session)

1. She clicks **Join Requests (3)** in the AIMS page header. Three rows; one shows an amber "Waiting 9 days" pill.
2. She adds that student to the Teams channel outside the app, then clicks **Mark added**. She marks the other two the same way.
3. **Climax:** the page reads "No requests right now." No student is left waiting without an answer.

Alternate: one request is from a student outside MIS who asked to join by mistake. She clicks **Decline** and confirms in the dialog. The request is set to Declined and leaves the inbox.

### Flow 5: Semester refresh (Ms. Ellis, MIS Program Coordinator, start of spring semester)

1. Ms. Ellis switches the demo role to **Coordinator** and opens **Manage**. Content Health shows: "2 groups and 1 staff role need review. 1 group is info pending."
2. She clicks **Draft refresh requests**. Four draft cards appear. Each is a short email to the group's primary contact, prefilled with what's currently on file, asking them to confirm or correct it by a due date.
3. She edits one greeting, unchecks the staff role (she'll talk to the Head of Student Staff in person), and clicks **Send 3 requests**.
4. **Climax:** Content Health updates. Those three rows now show "Request sent · due Feb 6". Her follow-up list is only the exceptions, not every group on a calendar reminder.

Failure: a group misses the due date → its row shows "Overdue". She can send a second request; the maximum is 2 follow-ups, per the data model.

### Flow 6: Approving an Exec update (Ms. Ellis, same week as Flow 3)

1. Ms. Ellis opens **Manage** and sees the tab **Approvals (1)**. She clicks it.
2. One card: "AIMS · Roster update (AI)", with "Submitted by Aaliyah Brooks · Nov 24, 2026" below it. It lists only what changed: 3 officers added, 2 removed, 1 title changed. Each change shows Current struck through beside Proposed.
3. She checks that every email ends in `ua.edu` and that the old president is gone, then clicks **Approve**.
4. **Climax:** toast "Published. AIMS now shows Updated Nov 2026." The tab reads "Nothing waiting for approval." On the student view, the AIMS pill has flipped from amber "Needs review" to green, and the next transfer student will email someone who is actually in the role.

Alternate: Omar's title came through as "Events", but AIMS calls the role "Events Chair". She clicks **Return**, types "Omar's title should be Events Chair.", and clicks **Send back**. Aaliyah's AIMS page now shows the banner Returned by Coordinator: "Omar's title should be Events Chair." with **Edit and resubmit**. Students still see the old roster.

Alternate: Ms. Ellis sees that the MIS 200 interest form link has changed. She opens the staff role, clicks **Edit**, updates the link, and clicks **Save**. Her edit publishes immediately with the toast "Saved. MIS 200 now shows Updated Nov 2026." No approval step applies to the Coordinator.
