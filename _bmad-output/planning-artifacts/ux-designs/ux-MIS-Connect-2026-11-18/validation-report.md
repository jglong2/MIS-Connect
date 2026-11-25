# Validation Report — MIS Connect

- **DESIGN.md:** `DESIGN.md`
- **EXPERIENCE.md:** `EXPERIENCE.md`
- **Run at:** 2026-11-25T13:37

## Overall verdict

**Adequate.** The CAP-12 publish rule is now consistent across the SPEC, EXPERIENCE Foundation, IA, Component Patterns, State Patterns, Flow 3/6, and DESIGN Components/Do's. The only leftover hint of the old "Exec publishes" rule is the AI-screen copy "Check it before publishing." A downstream consumer can extract most of the work cleanly. Three load-bearing gaps would still stall or fork a story: the freshness/returned pill colors miss WCAG AA contrast by a hair, the Exec's "View submission" link has no destination, and group-detail "Requests (n)" is a tab in the spines but a button in the mocks. Around 18 medium items are mostly one-sided component rows, missing Content Health states, and inconsistent sample data in the mocks.

All findings below were resolved on 2026-11-25 in Update mode: the user chose a stronger color darken (#166534 / #8A5300), Edit-form / Approvals-card banner destinations, and a header button for Requests, and accepted every other recommendation. See .memlog.md for each decision.

## Category verdicts

- Flow coverage — adequate
- Token completeness — adequate
- Component coverage — thin
- State coverage — adequate
- Visual reference coverage — adequate
- Bloat & overspecification — strong
- Inheritance discipline — adequate
- Shape fit — strong

## Findings by severity

### Critical (0)

### High (3)

**[Token completeness]** `success` on `success-tint` (4.49:1) and `warning` on `warning-tint` (4.47:1) are below 4.5:1. They carry the 13px freshness pill text, the Returned submission banner, and the amber unparsed-lines notice. That breaks the EXPERIENCE Accessibility Floor (WCAG 2.2 AA) and the SPEC constraint for the CAP-4 signal (DESIGN.md L26–27, L30–31).
Fix: darken the text tokens slightly, e.g. `success: '#166534'` and `warning: '#8A5300'` (or keep the hues and lighten the tints). Mark them "(derived)" and record the ratios in DESIGN.md Colors.
Status: resolved 2026-11-25

**[State coverage]** The Exec's pending banner links to "View submission", but Approvals is Coordinator-only, and the IA has no Exec-facing submission view. The Coordinator's "Review" link has no stated target either. A story-dev must invent where the link goes (EXPERIENCE.md L97; IA L38–50; mockups/key-approvals.html, key-roster-update.html).
Fix: commit a destination, e.g. "View submission opens the Edit form (or roster review) on the pending version, read-only until Edit is clicked; Coordinator 'Review' opens Manage → Approvals scrolled to that card".
Status: resolved 2026-11-25

**[State coverage]** Group-detail "Requests (n)" is a **tab** in IA (L47), Component Patterns Tabs (L101), DESIGN Tabs (L209), and Flow 4 ("the tab reads…"). Both mocks render it as an outline **button** in the header actions beside Edit and Paste roster update (mockups/key-approvals.html Exec view). No sibling tab is named, so it is unclear what the default group-detail tab is called.
Fix: commit one form. Either "Group detail has tabs **About** (default) | **Requests (n)** for edit roles", or drop it from the Tabs row and specify it as a header button that opens the Requests surface. Then update the mocks to match.
Status: resolved 2026-11-25

### Medium (18)

**[Flow coverage]** The Closure check is keyed to brief M-ids (M1–M8) plus CAP-12. CAP-7, CAP-8, and CAP-11 have no M-id, so the CAP vocabulary that the spec treats as canonical never lists them (EXPERIENCE.md L54–63).
Fix: rewrite the closure check as CAP-1..CAP-12 → surface, with the M-id in parentheses.
Status: resolved 2026-11-25

**[Flow coverage]** No flow exercises the Coordinator branch of CAP-7 ("Save" publishes directly) or CAP-8 ("Publish roster"). No flow shows the CAP-7 validation failure (missing required field or non-`ua.edu` email blocking save) (EXPERIENCE.md Key Flows).
Fix: add a short Alternate to Flow 5 or 6 where Ms. Ellis edits a staff role directly. Add a failure line to Flow 3 where Aaliyah enters a personal email and sees the inline error.
Status: resolved 2026-11-25

**[Flow coverage]** The Flow 6 Alternate has Ms. Ellis returning the roster because it is "missing the treasurer". Both mocks show Lena Park (Treasurer) in the parsed roster and list her as "Unchanged" on the approval card (EXPERIENCE.md L206; mockups/key-approvals.html; mockups/key-roster-update.html). Test fixtures built from both sources will contradict each other.
Fix: change the return reason to one the data supports, e.g. "Please add Tess's UA email" or "Omar's title should be Events Chair".
Status: resolved 2026-11-25

**[Token completeness]** DESIGN.md states no contrast targets for any load-bearing combination. The only accessibility statement is EXPERIENCE's "WCAG 2.2 AA" floor (DESIGN.md Colors).
Fix: add a short contrast table (pair → ratio → use) under Colors.
Status: resolved 2026-11-25

**[Token completeness]** `border` (#ECE9E7) on white is 1.21:1. It is the only boundary on `input`, so form fields fail WCAG 1.4.11 non-text contrast (3:1) (DESIGN.md L23, L139).
Fix: add an `input-border` token of at least 3:1 (e.g. `#8C8580`). Alternatively, record the Hub-inherited hairline as an accepted deviation with a visible-label mitigation.
Status: resolved 2026-11-25

**[Token completeness]** The new CAP-12 components (submission banner, approval card, tabs) and the older group card, staff role card, request row, and meta row exist only in prose. They have no `components:` YAML entries, so a token-level consumer cannot extract them (DESIGN.md L92–148 vs L198–210).
Fix: add `submission-banner-pending`, `submission-banner-returned`, `approval-card`, `tabs`/`tab-active`, `request-row`, `group-card`, `staff-role-card`, and `meta-row` entries using existing token refs.
Status: resolved 2026-11-25

**[Component coverage]** Toast drives at least five behaviors (role switch, Save, Submit for approval, Approve, Send back implied) and has `aria-live` in the Accessibility Floor. It has no row in either file, so its position, duration, and visual are undefined (EXPERIENCE.md L95, L98, L102, L132).
Fix: add a Toast row to both files.
Status: resolved 2026-11-25

**[Component coverage]** Pills outside the freshness set have no variant mapping: "Waiting {n} days" (amber), "Request sent" (join confirmation; the mock uses `pill-fresh`), "Request sent · due Feb 6", "Overdue", and the AI source tag "Roster update (AI)" / "Drafted by AI" (the mocks use `pill-category`) (EXPERIENCE.md L100, Flow 5; mockups).
Fix: add a "Status pills" line to DESIGN Components mapping each one to `pill-stale`/`pill-fresh`/`pill-category`/`pill-pending`.
Status: resolved 2026-11-25

**[Component coverage]** Many components appear in only one file. Officer contact row, Role switcher, Edit form, Roster paste table, and Refresh draft card have behavior but no visual (the mock renders officers as a table, not the meta row DESIGN describes for contacts). Hero, Nav bar, Meta row, Edit controls, and AI action button have visuals but no behavior row. The Decline dialog, Breadcrumb, and Content Health tiles/table appear in neither (DESIGN.md L196–210; EXPERIENCE.md L88–102).
Fix: add the missing rows, keeping the names identical in both files.
Status: resolved 2026-11-25

**[Component coverage]** DESIGN Nav bar says the Hub bar is "unchanged, with a new **Get Involved** item". The Coordinator-only **Manage** item (IA L48–49, both Manage mocks) is not mentioned (DESIGN.md L199).
Fix: add "plus **Manage** for the Coordinator role only".
Status: resolved 2026-11-25

**[State coverage]** Content Health row states "Request sent · due {date}", "Overdue", and "follow-ups exhausted (2 of 2)" appear only in Flow 5 and the SPEC. They are missing from State Patterns, and key-content-health.html shows none of them (EXPERIENCE.md L104–118; SPEC CAP-9).
Fix: add three State Patterns rows with their pill treatment and the disabled "Send" after 2 follow-ups.
Status: resolved 2026-11-25

**[State coverage]** Pending-submission conflicts are unresolved. (a) What happens if the Coordinator directly edits a group that has a pending Exec submission (is the submission rebased, flagged stale, or left)? (b) "Roster paste … same pending rules" while a *manual-edit* submission is pending: does the paste merge into it or replace it? The memlog says it "opens the pending version", which doesn't fit a paste (EXPERIENCE.md L95–96).
Fix: state one rule, e.g. "A group has at most one submission. A roster paste is added to the pending submission's officers. A Coordinator edit to a group with a pending submission shows a note on its approval card: 'Live entry changed since submission'."
Status: resolved 2026-11-25

**[Visual reference coverage]** Old-rule copy remains. The Voice and Tone row "AI screens: 'Here's what we read from your paste. Check it before publishing.'" and the key-roster-update.html subtitle both tell an **Exec** they are publishing, when the Exec is only submitting for approval (EXPERIENCE.md L80; mockups/key-roster-update.html).
Fix: use role-specific copy: Exec "Check it before you submit it for approval." and Coordinator "Check it before publishing."
Status: resolved 2026-11-25

**[Visual reference coverage]** Freshness sample data in the mocks contradicts the spine rule ("within the current semester → Fresh"): - key-content-health.html is labeled Spring 2027 but shows AIMS and Cybersecurity Club "Updated Nov 2026" as Fresh, while CMISS (Aug 2026) is stale. - key-overview.html shows AIMS Fresh, but key-approvals/key-roster-update show AIMS "Needs review · Sep 2025". - The key-approvals.html header says "Spring 2027", but Flow 6 happens Nov 24, 2026.
Fix: pin one demo "today" per mock (Nov 2026 for Flows 1–4 and 6, Jan 2027 for Flow 5) and recompute every pill. Note in the spine which pre/post state each mock depicts.
Status: resolved 2026-11-25

**[Visual reference coverage]** The Manage page header is inconsistent. key-content-health.html uses h1 "Content Health" with "Draft refresh requests" above the tabs, and key-approvals.html uses h1 "Manage". DESIGN Typography cites "Content Health" as a page title (DESIGN.md L170).
Fix: commit h1 "Manage" with tabs below, and put tab-specific actions (Draft refresh requests) inside the Content Health tab panel.
Status: resolved 2026-11-25

**[Visual reference coverage]** On phones the approval-card mock hides the Current/Proposed column headers (`.chg.hd{display:none}`). That leaves strikethrough as the only cue, and strikethrough is not announced by screen readers, which runs against the "never color alone" spirit (DESIGN.md L208; mockups/key-approvals.html).
Fix: require a text label on every value ("Current:" / "Proposed:", visually hidden on desktop), and state it in the EXPERIENCE Approval card row and the Accessibility Floor.
Status: resolved 2026-11-25

**[Visual reference coverage]** No import is linked inline at the section it informs. image.png (Hub home) should anchor the Nav bar, Group card, and Hero. ux-misconnect.png (Events admin) should anchor Edit controls and Meta row. ux2-misconnect.png (Resume Portal) should anchor Join form and inputs. hewson hall.jpg should anchor Hero. The four reconcile-*.md notes are not linked either (DESIGN.md Components; EXPERIENCE Inspiration).
Fix: add a one-clause inline link per component, e.g. "(see [`imports/ux-misconnect.png`](imports/ux-misconnect.png), Events admin card)".
Status: resolved 2026-11-25

**[Inheritance discipline]** The spines depend on submission fields that `data-model.md` does not define. UPDATE_SUBMISSION has no `status` (Pending / Returned / Approved), no `return_note`, no `source` (Manual edit / Roster update (AI)), and no proposed-field payload for manual edits. The Returned banner, the approval card diff, and the "one pending submission per group" rule cannot be backed by the stated shape, and SPEC requires sample data to match the data model (data-model.md L27–29; EXPERIENCE.md L97–98, L115–117).
Fix: outside the spine scope, add these fields to `data-model.md`, then reference them from the Approval card row.
Status: resolved 2026-11-25

### Low (11)

**[Flow coverage]** Flow 4 has no failure or alternate path, and the CAP-6 "Decline → confirm once → removed" path appears in no flow (EXPERIENCE.md L184–188).
Fix: add "Alternate: one request is from a non-MIS student; she clicks Decline, confirms, and the row is removed."
Status: resolved 2026-11-25

**[Token completeness]** Some values are off-token or never used. Tabs use "`{typography.body}` weight 500" (the mock renders 15px). The hero title is "36px on phones". Button text has no type token (the mocks use 15px/500). `primary-hover` is never referenced by `button-primary`. There is no focus-ring token, although EXPERIENCE requires visible focus rings (DESIGN.md L17, L198, L209).
Fix: add `typography.tab`/`button` and `display-mobile`, add `hover: '{colors.primary-hover}'` to `button-primary`, and add a `focus-ring` token.
Status: resolved 2026-11-25

**[Token completeness]** Copy placeholders such as `{Mon YYYY}`, `{Group}`, `{note}`, `{n}`, and `{date}` use the same brace syntax as token references, so a resolver will flag them as unresolved (DESIGN.md L162; EXPERIENCE.md L95–118).
Fix: write placeholders as `‹Mon YYYY›` or wrap them in backticks.
Status: resolved 2026-11-25

**[State coverage]** Smaller states are missing: - **Roster update:** empty paste, zero rows parsed, and a non-`ua.edu` email in a parsed cell (Validation covers "Edit forms" only). - **Approvals:** empty required return note (is Send back disabled, or does it show an inline error?) and the Return "Cancel" (the mock has it, the spine doesn't). - **Staff role detail:** Info pending copy (the current copy says "This group…" and mentions the join form) and required fields for Edit staff role. - **Refresh drafts:** nothing selected. (EXPERIENCE.md L96, L98, L110, L118.)
Fix: add one line each to State Patterns.
Status: resolved 2026-11-25

**[Visual reference coverage]** The approval card mock deviates from DESIGN in small ways. The source is shown as a sparkle `pill-category` in the header rather than in the meta row. The meta row adds "Unchanged: Lena Park". The footer order is Return then Approve, right-aligned. A Cancel button appears in the Return expansion. The empty-queue tab lacks `aria-current` (DESIGN.md L208; EXPERIENCE.md L98, L101).
Fix: either adopt these into the spine (the source pill, Cancel, and button order are reasonable) or correct the mock.
Status: resolved 2026-11-25

**[Visual reference coverage]** The submission banner copy is inconsistent. DESIGN says the Returned banner "quotes" the note, while EXPERIENCE and Flow 6 render it without quotation marks. The Coordinator banner hardcodes "AIMS has an update waiting" (DESIGN.md L207; EXPERIENCE.md L97, L206).
Fix: use "{Group} has an update waiting" and pick one quoting style.
Status: resolved 2026-11-25

**[Visual reference coverage]** "If a mockup and this document disagree, the document wins" (EXPERIENCE.md L52) covers only EXPERIENCE. DESIGN states no precedence.
Fix: reword it once as "the spines (DESIGN.md for visuals, EXPERIENCE.md for behavior) win".
Status: resolved 2026-11-25

**[Inheritance discipline]** DESIGN.md `sources` omits `SPEC.md`, although the 2026-11-25 update was driven by it (DESIGN.md L7–13).
Fix: add `../../../specs/spec-mis-connect/SPEC.md`.
Status: resolved 2026-11-25

**[Inheritance discipline]** The DESIGN frontmatter `description` and Brand & Style still say MIS Connect "adds only the freshness and join-request components" / "only … freshness pills, an 'information pending' state, and the join-request form". The submission banner, approval card, and tabs are new too (DESIGN.md L3, L153).
Fix: add "and the Coordinator approval components".
Status: resolved 2026-11-25

**[Inheritance discipline]** The Edit form says "Fields match the data model". AFFINITY_GROUP includes `group_alias_email`, but the 11-25 decision is officers' own UA emails with no aliases (EXPERIENCE.md L95; data-model.md L10; .memlog.md).
Fix: list the editable fields explicitly, or exclude `group_alias_email`.
Status: resolved 2026-11-25

**[Inheritance discipline]** CAP-6 "Decline … removes it" and the spine "removes it" are both inconsistent with JOIN_REQUEST `status: Declined`. A consumer can't tell whether to delete the record or hide it (EXPERIENCE.md L100; data-model.md L13).
Fix: say "moves to Declined (hidden from the inbox)".
Status: resolved 2026-11-25

### Structure + prose (17)

- #1 [structure · QUESTION] EXPERIENCE.md, Information Architecture, Closure check lead-in
- #2 [structure · CONDENSE] EXPERIENCE.md, State Patterns, "Pending approval" and "Returned" rows
- #3 [structure · CONDENSE] EXPERIENCE.md, Information Architecture, "Content Health" row, Reached from
- #4 [structure · MOVE] EXPERIENCE.md, Component Patterns, "Approval card" row
- #5 [structure · QUESTION] EXPERIENCE.md, Component Patterns, "Submission banner" row (Pending "View submission" link)
- #6 [structure · QUESTION] DESIGN.md, Layout & Spacing, page shapes
- #7 [structure · PRESERVE] EXPERIENCE.md, Foundation "Publish rule", Inspiration "Rejected: Exec edits publishing directly", DESIGN.md Do's and Don'ts row
- #8 [prose] EXPERIENCE.md, Voice and Tone, "AI screens" row (older text, now conflicts)
- #9 [prose] DESIGN.md, Brand & Style, "adds only" sentence (older text, now conflicts)
- #10 [prose] EXPERIENCE.md, Foundation, "Publish rule"
- #11 [prose] EXPERIENCE.md, Foundation, roles table, Group Exec "Can do"
- #12 [prose] EXPERIENCE.md, Key Flows, Flow 3 step 5
- #13 [prose] EXPERIENCE.md, Component Patterns, "Submission banner" row, Coordinator variant
- #14 [prose] DESIGN.md, Components, "Submission banner" bullet
- #15 [prose] DESIGN.md, Components, role names in the "Submission banner" bullet (and the older "Edit controls" and "AI action button" bullets)
- #16 [prose] EXPERIENCE.md, Key Flows, Flow 6 step 2
- #17 [prose] EXPERIENCE.md, Interaction Primitives, dialog line

## Reviewer files
- `review-rubric.md`
- `review-structure-prose.md`
