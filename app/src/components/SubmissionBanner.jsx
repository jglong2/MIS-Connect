// Under the group detail header, for the group's own Exec and the Coordinator
// only. Students never see it.
export default function SubmissionBanner({ submission, group, viewer = 'exec' }) {
  if (!submission) return null;
  const groupId = group.group_id;
  const editHref = `#/groups/${groupId}/edit`;

  if (viewer === 'coordinator') {
    if (submission.status === 'Returned') {
      return (
        <div className="submission-banner returned" role="region" aria-label="Update status">
          <span>
            Returned to {group.name}: waiting on the Exec. &ldquo;{submission.return_note}&rdquo;
          </span>
        </div>
      );
    }
    return (
      <div className="submission-banner pending" role="region" aria-label="Update status">
        <span>{group.name} has an update waiting.</span>
        <a href={`#/manage/approvals/${groupId}`}>Review</a>
      </div>
    );
  }

  if (submission.status === 'Returned') {
    return (
      <div className="submission-banner returned" role="region" aria-label="Your update">
        <span>Returned by Coordinator: &ldquo;{submission.return_note}&rdquo;</span>
        <a href={editHref}>Edit and resubmit</a>
      </div>
    );
  }
  return (
    <div className="submission-banner pending" role="region" aria-label="Your update">
      <span>Your update is waiting for Coordinator approval. Students still see the current info.</span>
      <a href={editHref}>View submission</a>
    </div>
  );
}
