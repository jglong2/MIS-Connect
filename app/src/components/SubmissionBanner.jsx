// Under the group detail header, for the group's own Exec only. Students never
// see it. (The Coordinator's "{Group} has an update waiting." variant is slice 3.)
export default function SubmissionBanner({ submission, groupId }) {
  if (!submission) return null;
  const href = `#/groups/${groupId}/edit`;
  if (submission.status === 'Returned') {
    return (
      <div className="submission-banner returned" role="region" aria-label="Your update">
        <span>Returned by Coordinator: &ldquo;{submission.return_note}&rdquo;</span>
        <a href={href}>Edit and resubmit</a>
      </div>
    );
  }
  return (
    <div className="submission-banner pending" role="region" aria-label="Your update">
      <span>Your update is waiting for Coordinator approval. Students still see the current info.</span>
      <a href={href}>View submission</a>
    </div>
  );
}
