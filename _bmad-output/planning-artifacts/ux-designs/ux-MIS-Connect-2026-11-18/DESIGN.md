---
name: MIS Connect
description: The "Get Involved" section of the UA MIS Hub. It inherits the Hub's existing visual language and adds only the freshness, join-request, and Coordinator approval components the Hub doesn't have yet.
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
colors:
  # Sampled from the Hub screenshots unless marked (derived) or (new).
  primary: '#9E1B32'            # UA crimson: nav bar, primary buttons, active nav underline
  primary-hover: '#84162A'      # (derived) darker crimson for hover/pressed
  primary-foreground: '#FFFFFF'
  primary-tint: '#F5E8E9'       # pill/tag background (e.g. "aims dues & merch")
  background: '#FDFCFB'         # warm off-white page background
  surface: '#FFFFFF'            # cards
  surface-muted: '#F3F2F1'      # read-only / disabled inputs
  border: '#ECE9E7'             # (derived) card hairline (sampled ~#F6F5F5 at anti-aliased edge)
  input-border: '#8C8580'       # (derived) input boundary, 3.63:1 on surface (WCAG 1.4.11)
  text: '#1C1917'               # (derived) near-black headings/body
  text-muted: '#6B6560'         # (derived) meta rows (date, time, location)
  success: '#166534'            # (derived) "Open Scan" pill text, darkened from sampled #15803D for AA (6.38:1 on tint)
  success-tint: '#E7F6ED'       # "Open Scan" pill background
  danger: '#DC2626'             # trash icon, "Not Attended" pill text
  danger-tint: '#FDECEC'        # "Not Attended" pill background
  warning: '#8A5300'            # new: "Needs review" (stale) text (5.75:1 on tint)
  warning-tint: '#FDF3E1'       # new: "Needs review" background
  pending: '#57534E'            # new: "Info pending" text
  pending-tint: '#F0EEEC'       # new: "Info pending" background
  hero-overlay: 'rgba(28, 25, 23, 0.45)'  # (derived) darkening layer over the hero photo, as on Hub home
typography:
  display:
    fontFamily: 'Playfair Display'
    fontSize: 56px
    fontWeight: '700'
    lineHeight: '1.1'
  display-mobile:
    fontFamily: 'Playfair Display'
    fontSize: 36px
    fontWeight: '700'
    lineHeight: '1.1'
  page-title:
    fontFamily: 'Playfair Display'
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  section-title:
    fontFamily: 'Inter'
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  card-title:
    fontFamily: 'Inter'
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.35'
  body:
    fontFamily: 'Inter'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.55'
  meta:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
  pill:
    fontFamily: 'Inter'
    fontSize: 13px
    fontWeight: '500'
    lineHeight: '1'
  label:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.4'
  button:
    fontFamily: 'Inter'
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1'
  tab:
    fontFamily: 'Inter'
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1.4'
rounded:
  sm: 8px      # inputs, select
  md: 10px     # buttons
  lg: 16px     # cards
  full: 9999px # pills, avatar
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
  content-max: 864px    # single-column pages (Events, Resume Portal)
  grid-max: 1120px      # card-grid pages (home Resources)
  gutter-mobile: 16px
components:
  hero-banner:
    image: 'mockups/assets/hewson-hall.jpg'
    overlay: '{colors.hero-overlay}'
    height: 285px
    height-mobile: 200px
    title: '{typography.display}'
    subtitle: '{typography.body}'
    foreground: '{colors.primary-foreground}'
  nav-bar:
    background: '{colors.primary}'
    foreground: '{colors.primary-foreground}'
    height: 64px
    active-indicator: '2px underline, {colors.primary-foreground}'
  button-primary:
    background: '{colors.primary}'
    hover: '{colors.primary-hover}'
    foreground: '{colors.primary-foreground}'
    radius: '{rounded.md}'
    padding: '10px 18px'
    typography: '{typography.button}'
  button-outline:
    background: '{colors.surface}'
    foreground: '{colors.primary}'
    border: '1px solid {colors.primary}'
    radius: '{rounded.md}'
    typography: '{typography.button}'
  card:
    background: '{colors.surface}'
    border: '1px solid {colors.border}'
    radius: '{rounded.lg}'
    padding: '{spacing.5}'
  pill:
    radius: '{rounded.full}'
    padding: '4px 10px'
    typography: '{typography.pill}'
  pill-fresh:
    background: '{colors.success-tint}'
    foreground: '{colors.success}'
  pill-stale:
    background: '{colors.warning-tint}'
    foreground: '{colors.warning}'
  pill-pending:
    background: '{colors.pending-tint}'
    foreground: '{colors.pending}'
  pill-category:
    background: '{colors.primary-tint}'
    foreground: '{colors.primary}'
  input:
    background: '{colors.surface}'
    border: '1px solid {colors.input-border}'
    radius: '{rounded.sm}'
    height: 40px
  input-readonly:
    background: '{colors.surface-muted}'
    foreground: '{colors.text-muted}'
  icon-action:
    size: 18px
    edit-color: '{colors.text-muted}'
    delete-color: '{colors.danger}'
  focus-ring:
    outline: '2px solid {colors.primary}'
    offset: 2px
  group-card:
    base: '{components.card}'
    title: '{typography.card-title}'
    hover-shadow: 'soft'
  staff-role-card:
    base: '{components.card}'
    title: '{typography.card-title}'
  meta-row:
    typography: '{typography.meta}'
    foreground: '{colors.text-muted}'
    icon-size: 16px
  request-row:
    base: '{components.card}'
    primary-action: '{components.button-primary}'
    decline-foreground: '{colors.danger}'
  tabs:
    typography: '{typography.tab}'
    foreground: '{colors.text-muted}'
    baseline: '1px solid {colors.border}'
    gap: 28px
  tab-active:
    foreground: '{colors.primary}'
    indicator: '2px underline, {colors.primary}'
  submission-banner-pending:
    background: '{colors.primary-tint}'
    foreground: '{colors.primary}'
    radius: '{rounded.lg}'
    padding: '14px 18px'
    typography: '{typography.body}'
  submission-banner-returned:
    background: '{colors.warning-tint}'
    foreground: '{colors.warning}'
    radius: '{rounded.lg}'
    padding: '14px 18px'
    typography: '{typography.body}'
  approval-card:
    base: '{components.card}'
    current-foreground: '{colors.text-muted}'
    current-decoration: 'line-through'
    proposed-foreground: '{colors.text}'
    divider: '1px solid {colors.border}'
  toast:
    background: '{colors.text}'
    foreground: '{colors.primary-foreground}'
    radius: '{rounded.md}'
    typography: '{typography.body}'
    position: 'bottom center'
  dialog:
    background: '{colors.surface}'
    radius: '{rounded.lg}'
    padding: '{spacing.5}'
---

## Brand & Style

MIS Connect is not a new brand. It is a new section of the UA MIS Hub and should look as if the Hub team built it. The Hub's style is simple and institutional: a solid crimson bar across the top, a warm off-white page, white rounded cards, a serif title on each page, and sans-serif text everywhere else. MIS Connect adds only what the Hub lacks: freshness pills, an "Info pending" state, the join-request form, and the Coordinator approval components (submission banner, approval card, tabs). Everything else reuses Hub patterns as they appear in `imports/`. Rendered references are in `mockups/`, including [`mockups/key-approvals.html`](mockups/key-approvals.html) for the approval card, tabs, and submission banners. If a mockup disagrees with the spines, the spines win: this document for visuals, `EXPERIENCE.md` for behavior.

The posture: **trustworthy before friendly.** The primary user is a transfer or a newly switched student who doesn't know anyone, and the page has to read as official and current. That is why freshness is shown in the same pill vocabulary the Hub already uses for status.

## Colors

- **Crimson (`{colors.primary}`)** is UA crimson, sampled from the Hub nav bar. It is used for the nav bar, primary buttons, outline-button borders, focus rings, the active tab, and category-pill text. It is not used for body text or large fills inside cards.
- **Off-white (`{colors.background}`) and white (`{colors.surface}`)** create the Hub's layering: off-white page, white cards.
- **Crimson tint (`{colors.primary-tint}`)** is the background of category pills (interest area, group type), matching the "attendance" and "donations" tags on the Hub home page ([`imports/image.png`](imports/image.png)). It is also the Pending submission banner.
- **Green (`{colors.success}` on `{colors.success-tint}`)** comes from the Hub's "Open Scan" pill ([`imports/ux-misconnect.png`](imports/ux-misconnect.png)). The text is darkened from the sampled #15803D to meet WCAG AA. In MIS Connect it means the entry was updated this semester; the pill reads "Updated {Mon YYYY}".
- **Amber (`{colors.warning}` on `{colors.warning-tint}`)** is new, because the Hub screenshots have no warning state. It means **"Needs review"**: last updated before the current semester. It warns without saying "wrong." It is also the Returned submission banner and the unparsed-lines notice.
- **Gray (`{colors.pending}` on `{colors.pending-tint}`)** is new. It means **"Info pending"**: the group exists but hasn't supplied content.
- **Red (`{colors.danger}`)** is reserved for destructive actions (delete, decline a request), as in the Hub's trash icon. It is never used for staleness, because stale content isn't an error the student made.
- **Input border (`{colors.input-border}`)** is darker than the card hairline (`{colors.border}`) so form fields meet the 3:1 non-text contrast rule. Card hairlines stay at the Hub's light value because cards are not controls.

Contrast for load-bearing pairs (WCAG 2.2 AA: 4.5:1 for text, 3:1 for control boundaries):

| Pair | Ratio | Use |
|---|---|---|
| `primary-foreground` on `primary` | 7.90:1 | Nav bar, primary buttons |
| `primary` on `primary-tint` | 6.63:1 | Category pills, Pending banner |
| `success` on `success-tint` | 6.38:1 | Fresh pill |
| `warning` on `warning-tint` | 5.75:1 | Needs review pill, Returned banner, unparsed-lines notice |
| `pending` on `pending-tint` | 6.59:1 | Info pending pill |
| `danger` on `surface` | 4.83:1 | Decline button |
| `text-muted` on `surface` | 5.74:1 | Meta rows, Current values |
| `input-border` on `surface` | 3.63:1 | Input boundaries |
| `primary-foreground` on `text` | 17.49:1 | Toast |

## Typography

There are two families, both taken from the Hub:
- **Playfair Display** for page titles ("AIMS", "Manage") and for the hero title on the Get Involved overview, which uses `{typography.display}` (`{typography.display-mobile}` on phones). It is used once per page.
- **Inter** for everything else: section titles, card titles, body, meta rows, labels, buttons, tabs, and pills.

The size ramp is `{typography.display}` → `{typography.page-title}` → `{typography.section-title}` → `{typography.card-title}` → `{typography.body}` → `{typography.meta}`. Buttons use `{typography.button}` and tabs use `{typography.tab}`. Group descriptions are set in `{typography.body}` with a line length of at most 70 characters on detail pages.

## Layout & Spacing

The spacing scale is 4-based (`{spacing.1}`–`{spacing.7}`). The Hub screenshots show two page shapes, and MIS Connect uses both:
- **Grid pages:** the Get Involved overview and Manage → Content Health. The overview opens with a full-width hero banner (Hewson Hall photo), like the Hub home. Card grids are centered within `{spacing.grid-max}`, like the home "Your Resources" grid.
- **Single-column pages:** group detail, staff role detail, edit forms, roster update, Join requests, and Manage → Approvals. Content is centered within `{spacing.content-max}`, like Events and Resume Portal ([`imports/ux-misconnect.png`](imports/ux-misconnect.png), [`imports/ux2-misconnect.png`](imports/ux2-misconnect.png)). Page headers put the serif title on the left and action buttons on the right.

The Manage page keeps its title and tabs in the same place on both tabs; only the content width below the tabs changes.

On phones, everything collapses to a single column with `{spacing.gutter-mobile}` side margins. Header action buttons wrap below the title.

## Elevation & Depth

The page uses flat layering: white cards on an off-white page with a 1px `{colors.border}` hairline. A card that is a link gets a soft shadow on hover, as in the first card of the Hub Events list. Only two things float above the page: the decline dialog and the toast. Both use a soft shadow. Nothing else overlaps.

## Shapes

- `{rounded.lg}` (16px): cards, banners, and dialogs.
- `{rounded.md}` (10px): buttons and toasts.
- `{rounded.sm}` (8px): inputs and selects.
- `{rounded.full}`: pills and the avatar circle.

These match the Hub screenshots.

## Components

- **Hero banner (overview only):** the Hewson Hall photo ([`imports/hewson hall.jpg`](imports/hewson%20hall.jpg)), cropped to fill the full width at 285px tall (200px on phones), under a `{colors.hero-overlay}` darkening layer. It is centered white text: "Get Involved" in `{typography.display}` (`{typography.display-mobile}` on phones) with the intro line below in `{typography.body}`. It mirrors the Hub home hero ([`imports/image.png`](imports/image.png)) and appears on no other MIS Connect page.
- **Nav bar:** the Hub nav bar ([`imports/image.png`](imports/image.png)), unchanged, with a new **Get Involved** item, plus **Manage** for the Coordinator only. The active item gets a white underline (Hub pattern).
- **Breadcrumb:** `{typography.meta}` in `{colors.text-muted}` above the page title; linked crumbs are `{colors.primary}`, separated by "›".
- **Group card (overview):** a white card containing a group icon or initials, the group name in `{typography.card-title}`, a one-line "who it's for", a category pill, and a freshness pill. The whole card is the link. It is modeled on the "Your Resources" cards ([`imports/image.png`](imports/image.png)).
- **Staff role card:** a card showing the course code and title, the role (TA or student staff), a freshness pill, and a short "How you're selected" summary line.
- **Meta row:** an icon followed by text in `{typography.meta}` and `{colors.text-muted}`. It is used for meeting cadence, location, submitted-by lines, and request dates, reusing the date, clock, and pin rows from the Hub Events list ([`imports/ux-misconnect.png`](imports/ux-misconnect.png)).
- **Officer contact table:** a borderless table inside the group detail card with columns Name, Role, and UA email. Header cells are `{typography.meta}` in `{colors.text-muted}`; rows are separated by `{colors.border}` hairlines. Emails are `{colors.primary}` links.
- **Freshness pill:** one of `pill-fresh` ("Updated Nov 2026"), `pill-stale` ("Needs review · Updated Sep 2025"), or `pill-pending` ("Info pending"). Every group card, staff card, and detail page header shows exactly one.
- **Status pills:** labels that aren't freshness reuse the pill variants: "Waiting {n} days" and "Overdue" → `pill-stale`; "Request sent" and "Request sent · due {date}" → `pill-fresh`; "Overdue · 2 of 2 follow-ups sent" → `pill-pending`; AI source tags such as "Roster update (AI)" and "Drafted by AI" → `pill-category` with a small sparkle icon.
- **Join request form:** a card section on the group detail page with name (prefilled, read-only `input-readonly`), UA email (prefilled, read-only), a "What are you interested in?" textarea, and a `button-primary` labeled "Request to join". It reuses the Resume Portal form cards ([`imports/ux2-misconnect.png`](imports/ux2-misconnect.png)).
- **Edit controls (Exec and Coordinator only):** a pencil `icon-action` in the top-right of editable cards, plus an outline "Edit" button in the detail page header. These mirror the Hub Events admin view ([`imports/ux-misconnect.png`](imports/ux-misconnect.png)).
- **Edit form:** Resume Portal-style form cards ([`imports/ux2-misconnect.png`](imports/ux2-misconnect.png)): labels in `{typography.label}` above `input` fields, one card per field group, with Cancel (`button-outline`) and the primary action (`button-primary`) right-aligned at the bottom.
- **AI action button:** `button-outline` with a small sparkle icon. Examples: "Paste roster update" (Exec), "Draft refresh requests" (Coordinator). Clicking one opens a review screen, never an instant publish.
- **Roster review table:** the parsed roster in a card, styled like the officer contact table but with every cell an `input`, a radio for primary contact, and an AI source tag next to the section title. Unparsed lines sit below it in an amber notice (`{colors.warning}` on `{colors.warning-tint}`, `{rounded.md}`).
- **Refresh draft card:** a card with a checkbox and "{Group} → {contact}" in `{typography.card-title}`, a "Drafted by AI · edit before sending" status pill, and the message in a textarea.
- **Content Health tiles and table:** three tiles (Up to date, Needs review, Info pending) in a 3-column grid, each a card with a `{typography.meta}` label and the count in `{typography.page-title}` (amber for Needs review, gray for Info pending). Below, a table in a card with the same styling as the officer contact table.
- **Submission banner (Exec and Coordinator only):** a full-width strip with `{rounded.lg}` corners under the detail page header. Text is `{typography.body}`, with a bold text link on the right. **Pending** uses `{colors.primary-tint}` background with `{colors.primary}` text. **Returned** uses `{colors.warning-tint}` with `{colors.warning}` text and shows the Coordinator's note in quotation marks. Students never see it.
- **Approval card (Approvals tab):** a white card. The header has the group name in `{typography.card-title}` and the source as a status pill on the right. A meta row (submitted by, date) follows, then one row per changed field: label, **Current** in `{colors.text-muted}` with strikethrough, **Proposed** in `{colors.text}`. On wide screens a "Current / Proposed" column header labels the values; on phones the values stack and each shows its own "Current:" or "Proposed:" label. Footer, right-aligned: "Return" (`button-outline`) then "Approve" (`button-primary`). The Return expansion adds a labeled textarea with "Cancel" and "Send back".
- **Tabs:** text tabs in `{typography.tab}` and `{colors.text-muted}` on a 1px `{colors.border}` baseline. The active tab is `{colors.primary}` with a 2px crimson underline, echoing the nav bar's active underline. Used only on the Manage page (Content Health, Approvals).
- **Request row (Exec inbox):** student name, UA email, interest note, and a submitted date, with "Mark added" (`button-primary`) and "Decline" (text button in `{colors.danger}`).
- **Decline dialog:** a centered card (`{rounded.lg}`, soft shadow) over a dimmed page, with the question in `{typography.card-title}`, then "Cancel" (`button-outline`) and "Decline" (`button-primary` with `{colors.danger}` background).
- **Toast:** `{colors.text}` background with `{colors.primary-foreground}` text in `{typography.body}`, `{rounded.md}`, soft shadow, bottom center.
- **Focus ring:** every focusable element gets a 2px `{colors.primary}` outline with a 2px offset.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Reuse Hub patterns exactly: nav bar, card, pill, page header with actions on the right | Invent a new visual style or color palette for MIS Connect |
| Show one freshness pill on every group and staff entry | Hide the last-updated date in a footer or tooltip |
| Use amber for stale and gray for pending | Use red for stale content |
| Use the serif only for page titles and the overview hero | Set card titles or body text in Playfair Display |
| Show AI actions as outline buttons that lead to a review step | Show AI output to students, or publish AI output without a review screen |
| Show UA-issued emails only | Show personal emails or phone numbers |
| Show pending and returned Exec updates in a banner for edit roles only | Show unapproved Exec changes, or their banners, to students |
