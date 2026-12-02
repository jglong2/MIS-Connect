Create the **BMAD Decision Log** for MIS Connect, our MIS 430 final project (team Mach 16).

**What the assignment says:** "This is your team's running record of where you changed, overrode, or rejected BMAD's output, and why. Note that this should be compiled from what you documented in each weekly status report, so you should not be generating new information for this deliverable."

## Rules

- Use **only** the decisions listed below. Don't add decisions, reasons, dates, or names that aren't here. If a reason isn't recorded, write "Reason not recorded".
- Present every entry as a team decision, in date order, with the BMAD phase it belongs to.
- **Don't** add a "source" column, and don't label entries by where they came from (status report, BMAD log, build session, chat, or AI tool). Each entry just states the date, what BMAD produced, what we did, and why.
- Merge duplicates into one entry, for example the AI chatbot → maintenance change.
- Ask me one question at a time if something is unclear.

## Decisions to compile

### Project setup (before BMAD)

| Date | Decision | Why |
|---|---|---|
| Oct 19–23, 2026 | Decided on our project idea of adding a new page to the MIS Hub website. | To make it easier for prospective students to see what MIS offers, and easier for new students to get plugged in. |
| Oct 26–30, 2026 | Decided on each team member's role and responsibility. | To increase accountability and give each part of the project an owner responsible for its tasks and decisions. |
| Nov 2–6, 2026 | Added an AI feature per the course requirement: a chat box for information. | So students could ask instead of having to search the page. |
| Nov 2–6, 2026 | Altered the SOW based on interview responses. | Some of our user stories were found to be unnecessary. |

### Product brief (Nov 13–18, 2026)

- **AI feature, overrode the chat box idea:** we changed it from a general chatbot to maintenance automation. The AI parses pasted officer rosters, flags stale entries, and drafts refresh requests, and a person reviews everything before it publishes. Why: a chatbot would repeat stale information with confidence and hide the freshness signal. The better use of AI is lowering the burden of keeping info current.
- **Rejected "help groups fill roles" as a purpose:** all three execs said they have never failed to fill a role.
- **Narrowed the target user:** transfers, students who switch majors mid-degree, and first-semester students with no connections. These are the students who actually described failures.
- **Reframed the product:** BMAD framed it as a "central repository". We changed it to a front door that hands students off to the existing Teams and GroupMe channels, so it isn't a 4th place to check.
- **Elevated content freshness from a risk to a design requirement:** every entry gets a named owner, a semester refresh, and a visible last-updated date. The owner can't be a rotating student officer.
- **Overrode BMAD's form-factor assumption:** BMAD assumed a standalone web app. We chose a front-end clickable mockup with sample data, simulated AI screens, and a handoff to the Hub owner instead of a live deployment. Why: we have no Hub publishing access.
- **Simulated the AI instead of calling a real AI API:** for time and the scope of the assignment. We confirmed that simulated AI screens meet the course AI requirement.
- **Rejected BMAD's assumption that the testing plan's recommendation assistant was still in scope:** the chatbot and assistant are out.
- **Changed M7:** a direct Teams/GroupMe link became an in-page join request form that the group's Exec reviews. Why: we couldn't confirm a channel link works for students who aren't members.
- **Resolved the ownership question:** we assume the incoming MIS Program Coordinator (not yet hired) owns the page and the refresh cycle.

### UX design (Nov 18–25, 2026)

- **Visual identity:** it must match the existing UA MIS Hub, not a new identity. Colors and fonts were sampled from Hub screenshots.
- **Working mode:** we chose BMAD's fast path. It drafted with assumptions, and we confirmed or corrected each one.
- **Confirmed:**
  - a demo role switcher in the avatar menu (Student / Group Exec / Coordinator)
  - amber "Needs review" and gray "Info pending" status pills, with red reserved for destructive actions
- **Added a hero banner photo (Hewson Hall)** to the Get Involved overview only.
- **Overrode the Hub's sampled colors:**
  - success green #15803D → #166534
  - warning #A16207 → #8A5300
  - a new input-border color #8C8580
  
  Why: to meet WCAG 2.2 AA contrast. This was a deliberate small divergence from the Hub.
- **Publish rule, overrode it twice:**
  - On Nov 18 we decided an Exec's manual edits publish immediately with no Coordinator approval.
  - On Nov 25 we reversed that: every Exec update (manual edit or AI roster) goes to Pending approval, and the Coordinator approves it or returns it with a required note. The Coordinator's own edits publish directly. Why: the owner should review every change before students see it, which restores the brief's original rule.
- **Designs that came out of the reversal:**
  - an Approvals tab inside Manage
  - a "waiting for approval" banner
  - approval cards that show only changed fields (Current vs. Proposed)
  - one pending submission per group
  - students keep seeing the last approved version
- **Accepted BMAD's review recommendations,** and corrected three things:
  - a self-check that had been described as a formal review
  - a contradiction about dialogs
  - a contradictory example in one flow

### Spec (Nov 2026)

- **Contacts, corrected twice:**
  - BMAD first used role-based group alias emails.
  - We corrected it: no role-based addresses exist, so each officer's own UA email is listed, with no opt-in step, because the addresses are school-issued.
- **Resolved open questions:**
  - a team member supplies the per-course student staff selection content
  - launch placement for new students is intro MIS courses
  - join requests need no FERPA or privacy review

### Build (Nov 25 – Dec 1, 2026)

- **Stack:** we chose React + Vite, built as one self-contained HTML file that opens offline by double-click. Why: the demo had to run anywhere with no server.
- **Build plan:**
  - we split the build into slices: student side, Exec side, then Coordinator
  - we later split the Coordinator slice into Approvals first and Content Health second, so the approval flow would be ready for the 11/30 presentation
- **Kept BMAD's full specs for each slice** instead of trimming them.
- **Added a "Use sample officer post" helper** to the roster screen, so the AI roster demo works reliably live.
- **Started with sample student staff content** and swapped in real content before the presentation.
- **Review findings:** every slice was reviewed by three BMAD reviewers.
  - **Fixed:**
    - accessibility gaps: tap targets, focus handling, contrast on hover and hero text, and screen-reader labels
    - empty submissions that still went to approval
    - a double-click that sent refresh requests twice
    - wording that didn't fit the Coordinator's view
    - the saved session hiding later data edits
  - **Rejected:** findings we judged unlikely or out of scope for a demo, such as URL validation on apply links, a duplicate-email check, and a confirm step before an approval overwrites a later Coordinator edit.
  - **Deferred:** a few low-risk test gaps.
- **Replaced BMAD's sample data with real data:**
  - real group descriptions, meeting times, and officers from UA's The Source
  - real club logos
  - the MIS logo in the nav bar
- **Changed course content:**
  - removed Cybersecurity Club
  - added MIS 221, 321, 405, and 430 to Student Staff
  - removed MIS 431 and 451
  - set the real lead TAs
  - added a Program Support card
- **Matched the real MIS Hub:** rebuilt the Hub home page to look like the real MIS Hub, and added its favicon.
- **Demo accounts:**
  - the student account is now Griffin Long
  - the Exec account changed to Molly Waldron (AIMS)
  - the AIMS roster was adjusted so the officer-update demo plays out as planned
- **Renamed buttons for clarity:**
  - "Paste roster update" → "Update Officer Roster"
  - "Requests" → "Join Requests"

## What to produce

1. **Intro (2–3 sentences):** what BMAD is in our project (an AI-assisted workflow for the brief, UX design, spec, and build), and that this log records where we changed, overrode, rejected, or confirmed its output.
2. **Decision Log table.** Columns:
   - #
   - Date
   - BMAD phase (Project setup, Brief, UX, Spec, Build)
   - What BMAD produced or assumed
   - What we did (Changed / Overrode / Rejected / Confirmed / Added)
   - Why
   
   Put rows in date order. Show each publish-rule reversal as its own row. Summarize the review findings as one row each for fixed, rejected, and deferred.
3. **Short closing summary:** the 3–4 most important overrides and what they show about how we used BMAD. Use only reasons that are recorded.

Keep entries short and in plain language. Use the table so it can be pasted into a Word document.
