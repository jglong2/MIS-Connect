You are helping my MIS 430 team (Mach 16) at the University of Alabama write two documents for our final project, **MIS Connect**: a **User Testing Plan** and a blank **User Testing Log**. Use only the context below. If something you need is missing, leave a clearly marked `[TBD]` and don't make it up. Before you write anything, ask me any questions you have, one at a time.

## What MIS Connect is

MIS Connect is a clickable prototype of a "Get Involved" section inside the UA MIS Hub, the student portal for UA's Management Information Systems program. It solves one problem: MIS students, especially transfers and students who switch into the major, don't know which student groups exist, how to join them, or how student staff (TAs, lab assistants) are chosen. Contact info is also often out of date.

The prototype is a single HTML file that runs offline in a browser. It has no real login. Instead, a demo role switcher in the avatar menu lets the tester switch between three views:

- **Student (demo account: Griffin Long)**
  - **Hub home:** a "Your Resources" grid with a **Get Involved** card.
  - **Get Involved overview:** group cards (AIMS, Women in Technology, CMISS, MIS Ambassadors, ColorStack) and Student Staff cards (MIS 200, 221, 321, 330, 405, 430, and Program Support).
  - **Freshness pills:** every card shows one. Green means "Updated Nov 2026", amber means "Needs review · Updated Sep 2025", and gray means "Info pending".
  - **Group detail page:** description, who it's for, meeting cadence, how to join, an apply link, and an officer table with UA emails. A **Request to join** form shows "Request sent" afterward.
  - **Staff role detail page:** "How you're selected" steps, how to show interest, and the lead TA's email.
- **Group Exec (demo: Molly Waldron, AIMS)**
  - **Edit group:** edit the AIMS page.
  - **Paste roster update:** paste a messy officer post from Teams. An AI parser reads the post into an editable table. A "Use sample officer post" link fills in a demo post.
  - **Join requests inbox:** Mark added and Decline. One request shows a "Waiting 9 days" pill.
  - **Approval:** every Exec change goes to the Coordinator for approval. Students keep seeing the old info until the Coordinator approves it.
- **Coordinator (demo: Dana Ellis)**
  - **Manage → Content Health:** freshness table for every entry, plus AI-drafted refresh-request emails to stale groups.
  - **Manage → Approvals:** Approve, or Return with a note. The Coordinator's own edits publish immediately.

Demo "today" is fixed at Nov 25, 2026. Women in Technology is deliberately stale: last updated Sep 2025, about 14 months old. That is our stale-entry check.

## What our spec already decides (use these exactly)

**Success signal: prototype test**
- **Participants:** six, four of them "unconnected".
- **Pass rule:** each task passes when at least 4 of 6 participants succeed.

The four tasks:

1. Pick a group based on its description, not just its name, in under 90 seconds.
2. Name a concrete next step (for example, "request to join" or "email the primary officer") within 30 seconds.
3. Explain how student staff are selected.
4. Notice the last-updated date without being prompted.

**Protocol**
- **Screening:** a participant counts as unconnected if they have joined no MIS group and can recall 0–1 groups by name.
- **Recruiting:** don't recruit from our own team networks. Use intro MIS courses, 200-level Blackboard sections, or the transfer office. Use two earlier interviewees (S4 and S5) only as a fallback.
- **Stale-entry check:** use the seeded Women in Technology entry to observe whether participants adjust how much they trust a stale entry.

**Evidence limits to acknowledge**
- Our discovery interviews covered only MIS Ambassadors leadership and student staff, not AIMS, CMISS, WIT, or ColorStack officers.
- We interviewed no freshmen.
- Our unaided-recall baseline (2 of 5 students could name groups) is small.

**Post-launch targets** (mention these as out of scope for this test):
- At least 70% of groups are updated within the semester by midterm.
- Zero dead-contact reports.
- Join requests are reviewed within one week.
- Unaided recall beats 2 of 5.

**Key flows from our UX spec**
- **Flow 1:** a transfer student finds a group on a laptop.
- **Flow 2:** a student who switched majors learns how TAs are chosen, on a phone.
- **Flow 3:** an Exec pastes a roster update for approval.
- **Flow 4:** an Exec handles join requests.
- **Flow 5:** the Coordinator does a semester refresh.
- **Flow 6:** the Coordinator approves an Exec update.

## Document 1: User Testing Plan

Include these sections:

1. **Goals and research questions:** tie them to the four pass tasks and the stale-entry check.
2. **Participants:**
   - The screener questions and the unconnected rule.
   - The recruiting sources, and the target mix (6 total, at least 4 unconnected, include at least one transfer or major-switcher).
   - An optional secondary round with 1–2 student group officers for Flows 3–4. If you include it, label it secondary and keep it separate from the six-student pass/fail test.
3. **Setup:**
   - The device mix: at least two sessions on a phone, the rest on a laptop.
   - Open the HTML file and switch roles as needed.
   - **Use "Reset demo data" between participants.** This step is critical.
   - Moderator and note-taker roles.
   - Timing method: a stopwatch from the moment the task prompt is read.
4. **Session script:**
   - Intro and consent wording for a short think-aloud.
   - The task prompts, worded neutrally so they don't give the answer. For example, don't say "freshness" or "last updated" before task 4.
   - Follow-up probes.
   - Post-test questions, including a simple 1–5 ease rating and "what would you do next?".
5. **Task table:** for each task, include:
   - the prompt
   - the starting screen
   - the success criteria
   - the time limit
   - what counts as a fail or an assist
   - which flow it maps to
6. **Data to collect, and how we'll score the 4-of-6 rule.**
7. **Schedule and logistics:** use `[TBD]` dates.
8. **Risks and limits:** include the evidence limits above, plus the fact that this is a prototype with sample and placeholder data.

## Document 2: User Testing Log (blank template we fill in during sessions)

- **Participant roster:**
  - ID (P1–P6)
  - Screener answers
  - Unconnected? (Y/N)
  - Device
  - Date
  - Moderator
- **Per-participant task log, one row per task:**
  - Pass/Fail/Assist
  - Time (s)
  - Path taken (clicks)
  - Quotes
  - Observed issues
  - Severity (1–4)
- **Stale-entry observation:** did they notice the WIT date, and did they say anything about trust?
- **Post-test ratings and comments.**
- **Results summary table:** each task × P1–P6, with a passes count and a Met 4/6? column.
- **Issues list:**
  - Issue
  - Number of participants affected
  - Severity
  - Screen
  - Proposed fix
  - Owner
  - Status

## Format

- **Plan:** write it as a document we can paste into Word or Google Docs.
- **Log:** use tables that convert cleanly to a spreadsheet.
- **Style:** plain, direct language and short sentences. No filler.
