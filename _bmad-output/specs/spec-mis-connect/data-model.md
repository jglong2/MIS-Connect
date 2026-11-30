# Data Model

The future-state model is from `Mis_Connect_Data_Model.png`, plus JOIN_REQUEST (added 11/18). Mockup sample data must match these shapes.

## Core

| Entity | Fields | Notes |
|---|---|---|
| PERSON | `ua_email`, `opt_in_date`, `removal_requested` | UA-issued contacts only. Students see each officer's own `ua_email`. |
| AFFINITY_GROUP | `owner_id`, `description`, `who_its_for`, `meeting_cadence`, `how_to_join`, `channel_link`, `channel_access_note`, `apply_link`, `group_alias_email`, `status` (Published / Info Pending), `last_updated`, `is_stale` (derived) | Required on edit: name, description, how to join. `group_alias_email` is not used: no role-based addresses exist, so contacts are each officer's own UA email (via PERSON). |
| STAFF_ROLE | course, lead persons (`lead_person_ids`, ordered; one or more Lead TAs), `selection_process`, `how_to_apply`, `interest_link`, `last_updated` | |
| MIS_COURSE | — | |
| JOIN_REQUEST | `request_id`, `group_id`, `student_name`, `ua_email`, `interest_note`, `submitted_at`, `status` (New / Added to channel / Declined), `reviewed_by`, `reviewed_at` | Not yet in the source diagram. Mockup submits to sample data only. Decline sets status Declined and hides the request from the inbox; the record is kept. |

## Associative

| Entity | Fields |
|---|---|
| GROUP_ROSTER | `exec_title`, `term_semester`, `is_primary_contact` |
| GROUP_INTEREST | Could-have |

## Refresh and AI workflow

| Entity | Fields |
|---|---|
| REFRESH_REQUEST | semester, `ai_draft_message`, `prefilled_snapshot`, `due_date`, `follow_up_count` (max 2), status (Drafted / Sent / Submitted / Published / Overdue) |
| UPDATE_SUBMISSION | `submission_id`, `group_id`, `source` (Manual edit / Roster update (AI)), `proposed_changes` (changed fields and roster adds/removes/changes), `pasted_roster_text`, `ai_parsed_roster`, `submitted_by`, `submitted_at`, `status` (Pending / Returned / Approved), `return_note`, `reviewed_by`, `reviewed_at`, `published_at` |

`reviewed_by` on UPDATE_SUBMISSION is the Coordinator who approved an Exec's submission (CAP-12). Manual Exec edits are stored as UPDATE_SUBMISSIONs too, so they also wait for approval. A group has at most one open submission (Pending or Returned); `return_note` is required when status is Returned.

## Could-have entities

EVENT, INTEREST_AREA.
