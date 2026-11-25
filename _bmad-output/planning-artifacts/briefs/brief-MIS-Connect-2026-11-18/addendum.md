---
title: "Product Brief Addendum: MIS Connect"
created: 2026-11-18
updated: 2026-11-18
---

# Addendum: MIS Connect

This file keeps the detail from the team's deliverables that downstream BMAD work needs (PRD, architecture, UX, stories) but that is too long for the brief.

## Data model (future state, from Mis_Connect_Data_Model.png)

- **Needed, not yet in the model:** a JOIN_REQUEST entity for the M7 join form, decided 11/18. Suggested fields: `request_id`, `group_id`, `student_name`, `ua_email`, `interest_note`, `submitted_at`, `status` (New / Added to channel / Declined), `reviewed_by`, `reviewed_at`. In the mockup, the form submits to sample data only.
- **Core:**
  - PERSON: `ua_email`, `opt_in_date`, `removal_requested`; UA-issued contacts only.
  - AFFINITY_GROUP: `owner_id`, `description`, `who_its_for`, `meeting_cadence`, `how_to_join`, `channel_link`, `channel_access_note`, `apply_link`, `group_alias_email`, `status` (Published / Info Pending), `last_updated`, and a derived `is_stale` flag.
  - STAFF_ROLE: course, lead person, `selection_process`, `how_to_apply`, `interest_link`, `last_updated`.
  - MIS_COURSE.
- **Associative:**
  - GROUP_ROSTER (`exec_title`, `term_semester`, `is_primary_contact`).
  - GROUP_INTEREST (Could).
- **Refresh and AI workflow:**
  - REFRESH_REQUEST: semester, `ai_draft_message`, `prefilled_snapshot`, `due_date`, `follow_up_count` (max 2); status is Drafted, Sent, Submitted, Published, or Overdue.
  - UPDATE_SUBMISSION: `pasted_roster_text`, `ai_parsed_roster`, `submitted_by`, `reviewed_by`, `published_at`. The owner reviews each submission before it is published.
- **Could:** EVENT, INTEREST_AREA.

## Backlog estimates (planning poker)

The must-haves total 49 points:

| Story | Points |
|---|---|
| M5 | 2 |
| M3 | 3 |
| M1 | 5 |
| M2 | 5 |
| M7 | 5 |
| M4 | 8 |
| M8 | 8 |
| M6 | 13 |

Recommendation: split M6 into two parts:
- **Design the refresh process** (about 3 points). This is the team's work.
- **Secure an owner** (unbounded). This is outside the team's control.

Present the owner and Hub navigation (M8) as recommendations with a named candidate. That leaves about 23 points of buildable must-have work for the 11/23 build.

## Why the student-facing chatbot was cut (decided 11/13)

- It repeats stale content without fixing it, and a chat answer hides the "last updated" signal.
- Executives can't check or approve a generated description of their own group.
- If an AI assistant is ever reconsidered, the testing plan already says how to judge it: seed one confidently wrong answer. If participants don't catch it, cut the feature.

## Rollout order (change management)

1. Program coordinator.
2. Group executives, one at a time. Fill in their entry first, so the ask is "review this" rather than "write this."
3. Connected students, recruited as people who refer others.
4. Unconnected students, last and only once content is current. A page that launches stale is worse than one that launches late.

## User testing protocol notes

- **Screening:** a participant who has joined no MIS group and can recall 0–1 groups counts as unconnected.
- **Recruiting:** do not recruit from team networks. Recruit through intro MIS courses, 200-level Blackboard sections, or the transfer office. Use S4 and S5 only as a fallback.
- **Stale-entry check:** seed one group with a last-updated date about 14 months old to see whether participants adjust how much they trust it.

## Known sample limits

- The executive interviews cover only two roles: MIS Ambassadors (co-presidents E1 and E2) and student staff (E3). There is no view into CMISS, AIMS, Women in Tech, or ColorStack leadership.
- No freshmen were interviewed.
- The unaided-recall question was asked of only five of the six students.
