# Editorial Review: Structure + Prose (Approval Queue Update)

- **Targets:** `EXPERIENCE.md` (3,288 words), `DESIGN.md` (1,736 words)
- **Date:** 2026-11-25
- **Lenses:** structure, then prose (bmad-review, headless, called from the bmad-ux Finalize doc-standards step)
- **Scope:** the 2026-11-25 Coordinator approval-queue additions. Older text is flagged only where it now conflicts with or duplicates the new text.
- **Purpose read:** These documents exist so the builders of the MIS Connect mockup can implement its behavior (EXPERIENCE) and visuals (DESIGN) without guessing, now that Exec changes go through Coordinator approval.
- **Structure model:** Reference/Database. Readers look up rows by surface, component, or state. Flows act as worked examples.
- **Reader type:** humans. Style guide: Microsoft Writing Style Guide.

Overall, the additions fit the existing tables and voice well. The findings below are mostly about consistency: older lines that still assume Execs publish directly, a few places where the same behavior is described differently, and small wording fixes.

## Structure

1. **[structure · QUESTION] EXPERIENCE.md, Information Architecture, Closure check lead-in**
   - Current: "Every must-have story in the brief has a surface:" ... "**CAP-12 (owner review of Exec updates):** ..."
   - Proposed: "Every must-have story in the brief, plus spec capability CAP-12, has a surface:"
   - Reason: CAP-12 comes from the spec, not the brief's M1–M8 list. As written, the lead-in says every listed item is a brief must-have, which no longer holds. (+4 words)

2. **[structure · CONDENSE] EXPERIENCE.md, State Patterns, "Pending approval" and "Returned" rows**
   - Current: "Crimson-tint submission banner. The freshness pill and all public content keep showing the last approved version." / "Amber submission banner with the Coordinator's note and 'Edit and resubmit'. The live entry is unchanged."
   - Proposed: Pending approval: "Submission banner (Pending; see Component Patterns). The freshness pill and all public content keep showing the last approved version." Returned: "Submission banner (Returned; see Component Patterns). The live entry is unchanged."
   - Reason: The banner's color, note, and button are already defined in the Submission banner row in Component Patterns and in DESIGN.md. Keeping them in one place means a later copy or color change is made once. The state-only facts stay here. (about -6 words)

3. **[structure · CONDENSE] EXPERIENCE.md, Information Architecture, "Content Health" row, Reached from**
   - Current: "'Manage' nav item → 'Content Health' tab (Coordinator only; the default tab)"
   - Proposed: "'Manage' nav item → 'Content Health' tab (default)"
   - Reason: The Roles column already says "Coordinator", and the Tabs row repeats that Content Health is the default. This also matches the shorter "Approvals" row next to it. (-2 words)

4. **[structure · MOVE] EXPERIENCE.md, Component Patterns, "Approval card" row**
   - Current: "Each changed field shows **Current** (struck through, muted) beside **Proposed**." ... "'Approve' (primary) ... 'Return' (outline)"
   - Proposed: "Each changed field shows **Current** beside **Proposed**." ... "'Approve' publishes ... 'Return' expands ..."
   - Reason: The section says "Visual specs are in `DESIGN.md.Components`", and DESIGN.md's Approval card bullet already sets the strikethrough, muted color, and button styles. Removing the styling from this row keeps the behavior and visual specs separate and shortens the longest cell in the table. (-4 words)

5. **[structure · QUESTION] EXPERIENCE.md, Component Patterns, "Submission banner" row (Pending "View submission" link)**
   - Current: "with a 'View submission' link"
   - Proposed: Consider: "with a 'View submission' link, which opens the pending version in the Edit form"?
   - Reason: The link's destination isn't stated anywhere. The Edit form row says Edit opens the pending version, so the two might be the same thing. If they are, say so. If they aren't, the builder needs to know what the link shows. (+9 words)

6. **[structure · QUESTION] DESIGN.md, Layout & Spacing, page shapes**
   - Current: "**Grid pages:** the Get Involved overview and Content Health dashboard."
   - Proposed: Consider: "**Grid pages:** the Get Involved overview and the Manage pages (Content Health and Approvals)."? Or list Approvals under Single-column pages, if its cards stack in one column.
   - Reason: The new Approvals tab is not assigned a page shape, but it shares the Manage header and tabs with Content Health. As written, a builder has to guess its width. (+5 words)

7. **[structure · PRESERVE] EXPERIENCE.md, Foundation "Publish rule", Inspiration "Rejected: Exec edits publishing directly", DESIGN.md Do's and Don'ts row**
   - Current: three statements of "Exec changes never reach students before approval".
   - Proposed: keep all three.
   - Reason: Each one does a different job: the rule itself, the reason for it, and the visual guardrail. Repeating it reinforces the change and isn't redundant. (0 words)

## Prose

Voice noted and preserved: plain, specific, short declarative sentences; quoted UI copy in sentence case; `{Token}` placeholders; arrows (→) for step sequences.

8. **[prose] EXPERIENCE.md, Voice and Tone, "AI screens" row (older text, now conflicts)**
   - Current: "Here's what we read from your paste. Check it before publishing."
   - Proposed: "Here's what we read from your paste. Check it before you submit."
   - Reason: Execs no longer publish rosters. They submit them for approval. "Submit" works for both roles, because the Coordinator also confirms the review step before publishing.

9. **[prose] DESIGN.md, Brand & Style, "adds only" sentence (older text, now conflicts)**
   - Current: "MIS Connect adds only what the Hub lacks: freshness pills, an "information pending" state, and the join-request form."
   - Proposed: "MIS Connect adds only what the Hub lacks: freshness pills, an "Info pending" state, the join-request form, and the approval components (submission banner, approval card, tabs)."
   - Reason: The same paragraph now links a mockup for the approval card, tabs, and banners, so the "adds only" list is incomplete. "Info pending" also matches the pill label used everywhere else. The frontmatter `description` has the same gap ("adds only the freshness and join-request components"), so consider updating it too.

10. **[prose] EXPERIENCE.md, Foundation, "Publish rule"**
    - Current: "waits in the Coordinator's **Approvals** queue until it is approved."
    - Proposed: "waits in the Coordinator's **Approvals** queue until the Coordinator approves or returns it."
    - Reason: A submission can also be returned (Flow 6 alternate). "Until it is approved" suggests approval is the only way out of the queue.

11. **[prose] EXPERIENCE.md, Foundation, roles table, Group Exec "Can do"**
    - Current: "Submit edits and roster updates (AI) for their group for approval, handle join requests"
    - Proposed: "Submit edits and roster updates (AI) for their group to the Coordinator for approval; handle join requests"
    - Reason: The two "for" phrases in a row are hard to parse. Naming the approver matches the Coordinator row, and a semicolon separates the two duties.

12. **[prose] EXPERIENCE.md, Key Flows, Flow 3 step 5**
    - Current: "she's returned to the AIMS page with the toast "Sent for approval.""
    - Proposed: "she's returned to the AIMS page with the toast "Sent for approval. Students still see the current info until the Coordinator approves.""
    - Reason: The Edit form row and the Voice and Tone row both give the full toast. A shortened quote in the flow could be built as a second, different string. If the cut was deliberate, write "the toast starting "Sent for approval."".

13. **[prose] EXPERIENCE.md, Component Patterns, "Submission banner" row, Coordinator variant**
    - Current: "(Coordinator sees "AIMS has an update waiting" with "Review")"
    - Proposed: "(Coordinator sees "{Group} has an update waiting." with "Review")"
    - Reason: Every other template string uses the `{Group}` placeholder. "AIMS" reads as a fixed label. The added period matches the other banner strings.

14. **[prose] DESIGN.md, Components, "Submission banner" bullet**
    - Current: "a full-width `{rounded.lg}` strip under the detail page header, `{typography.body}`, with a text link on the right."
    - Proposed: "a full-width strip with `{rounded.lg}` corners under the detail page header. Text is `{typography.body}`, with a text link on the right."
    - Reason: `{rounded.lg}` is a corner radius, not a kind of strip. The loose `{typography.body}` in the middle of the phrase doesn't say what it applies to.

15. **[prose] DESIGN.md, Components, role names in the "Submission banner" bullet (and the older "Edit controls" and "AI action button" bullets)**
    - Current: "(exec and coordinator only)" ... "quotes the Coordinator's note"; older: "(exec and coordinator only)", "(exec)", "(coordinator)"
    - Proposed: "(Exec and Coordinator only)", "(Exec)", "(Coordinator)"
    - Reason: The new bullet uses both lowercase and capitalized "Coordinator" in the same sentence. EXPERIENCE.md and DESIGN.md's new Do's and Don'ts row capitalize the role names. One casing makes them easy to recognize as defined roles.

16. **[prose] EXPERIENCE.md, Key Flows, Flow 6 step 2**
    - Current: "One card: "AIMS · Roster update (AI) · submitted by Aaliyah, Nov 24"."
    - Proposed: "One card: "AIMS · submitted by Aaliyah, Nov 24 · Roster update (AI)"."
    - Reason: The Approval card row lists the order as group name, submitted by and date, then source, and so does DESIGN.md's meta row. Using the same order in the flow avoids two layouts.

17. **[prose] EXPERIENCE.md, Interaction Primitives, dialog line**
    - Current: "At most one dialog at a time (decline confirmation). Edit, AI, and approval steps are full pages or inline expansions, not stacked modals."
    - Proposed: "The only dialog is the decline confirmation. Edit, AI, and approval steps are full pages or inline expansions, not modals."
    - Reason: The parenthetical leaves it unclear whether other dialogs are allowed. The Approval card ("No dialog is used.") and DESIGN.md Elevation both say the decline confirmation is the only one. Consider: does "not stacked modals" mean modals are allowed as long as they aren't stacked? If not, "not modals" removes the doubt.

## Summary

- **Total recommendations:** 17 (structure 7, including 1 PRESERVE; prose 10)
- **Estimated word change if all are accepted:** about +10 words net (under 0.2% of the 5,024 words in both files). This pass is about consistency, not length. No length target was given.
- **Comprehension trade-offs:** none. #2 and #4 move detail to its existing single source and remove nothing a reader would lose.
- **Overlap between lenses:** #4 (structure) and #16 (prose) both line up the Approval card description across the two documents. #2 (structure) and #13 (prose) both affect the Submission banner wording.
