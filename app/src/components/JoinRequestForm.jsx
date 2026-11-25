import { useEffect, useId, useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { formatDate } from '../lib/logic.js';

// Name and UA email are prefilled and read-only (from the Hub login in
// production). The note is optional. Submitting replaces the form with
// "Request sent"; reloading shows the same confirmation with the date.
export default function JoinRequestForm({ group }) {
  const { user, data, addJoinRequest } = useStore();
  const [note, setNote] = useState('');
  const [justSent, setJustSent] = useState(false);
  const confirmRef = useRef(null);
  const uid = useId();

  const existing = data.joinRequests
    .filter((r) => r.group_id === group.group_id && r.ua_email === user.ua_email && r.status !== 'Declined')
    .at(-1);

  useEffect(() => {
    if (justSent && confirmRef.current) confirmRef.current.focus();
  }, [justSent]);

  if (existing) {
    const platform = group.channel_platform || 'Teams';
    return (
      <section className="card join-sent" ref={confirmRef} tabIndex={-1} aria-labelledby={`${uid}-sent`}>
        <span className="pill pill-fresh">Request sent</span>
        <h2 className="card-title" id={`${uid}-sent`}>
          A {group.name} officer will add you to the group&apos;s {platform} channel.
        </h2>
        <p className="who">
          Most requests are answered within a week. You requested to join on {formatDate(existing.submitted_at)}.
        </p>
      </section>
    );
  }

  function onSubmit(e) {
    e.preventDefault();
    addJoinRequest({
      group_id: group.group_id,
      student_name: user.name,
      ua_email: user.ua_email,
      interest_note: note,
    });
    setNote('');
    setJustSent(true);
  }

  return (
    <section className="card join-form" aria-labelledby={`${uid}-title`}>
      <h2 className="card-title" id={`${uid}-title`}>
        Request to join
      </h2>
      <p className="who">You don&apos;t need to know anyone to join.</p>
      <form onSubmit={onSubmit}>
        <div className="form-row">
          <div className="field">
            <label htmlFor={`${uid}-name`}>Name</label>
            <input id={`${uid}-name`} type="text" readOnly value={user.name} />
          </div>
          <div className="field">
            <label htmlFor={`${uid}-email`}>UA email</label>
            <input id={`${uid}-email`} type="email" readOnly value={user.ua_email} />
          </div>
        </div>
        <div className="field">
          <label htmlFor={`${uid}-note`}>What are you interested in? (optional)</label>
          <textarea id={`${uid}-note`} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Request to join
          </button>
        </div>
      </form>
    </section>
  );
}
