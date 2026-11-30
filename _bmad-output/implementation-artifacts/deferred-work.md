- source_spec: none
  summary: Slice 2 — Exec side of the MIS Connect mockup: join-request inbox, edit group and AI roster update submitted for approval, submission banners (CAP-6, CAP-7 exec, CAP-8 exec).
  evidence: Split from the full-mockup build intent on 2026-11-25 per user; independently reviewable once slice 1 (shell, data, student side) exists.
- source_spec: none
  summary: Slice 3 — Coordinator side of the MIS Connect mockup: Manage page with Content Health, AI refresh drafts, Approvals queue, Coordinator direct edits and staff role edit (CAP-7 coord, CAP-8 coord, CAP-9, CAP-12).
  evidence: Split from the full-mockup build intent on 2026-11-25 per user; depends on slice 2 submissions to populate Approvals.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-1-shell-and-student-side.md`
  summary: Add a test that a Declined join request lets the student request again (JoinRequestForm `status !== 'Declined'` filter).
  evidence: Verification-gap review found no test; Declined cannot be produced until slice 2's Decline action, so test it there.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-exec-side.md`
  summary: Test that a Coordinator's Mark added / Decline in the join inbox records status and `reviewed_by: 'Dana Ellis'`.
  evidence: Verification-gap review; the Coordinator path is allowed in slice 2 but only page access is tested. Belongs with slice 3's Coordinator workflow.
- source_spec: none
  summary: Slice 3b — Manage → Content Health (summary tiles, freshness table, made the default Manage tab) and AI-drafted refresh requests with Sent/due, Overdue, and the 2-follow-up limit (CAP-9, Flow 5).
  evidence: Split from slice 3 on 2026-11-29 per user so 3a (Approvals, Flow 6) lands first before the 11/30 presentation.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-3b-content-health.md`
  summary: Test that reloading `#/manage/refresh` restores the saved draft selection from the session.
  evidence: Verification-gap review; restore path untested. Minor in a demo (one click recovers it).
