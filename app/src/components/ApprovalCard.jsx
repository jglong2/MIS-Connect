import { useRef, useState } from 'react';
import { formatDate } from '../lib/logic.js';
import { SparkleIcon, UserIcon } from './Icons.jsx';

const RETURN_ERROR = 'Add a note so the Exec knows what to fix.';
const NONE = '—';

function officerText(o, { email = true } = {}) {
  return [o.name, o.exec_title, email ? o.ua_email : null, o.is_primary_contact ? 'primary contact' : null]
    .filter(Boolean)
    .join(' · ');
}

// One row per change. Every value carries a "Current:" / "Proposed:" text
// label (visually hidden on wide screens, shown when values stack on phones),
// so strikethrough is never the only cue.
function ChangeRow({ label, current, proposed }) {
  return (
    <li className="change-row">
      <span className="change-label">{label}</span>
      <span className="change-value">
        <span className="value-label">Current: </span>
        <span className="change-current">{current || NONE}</span>
      </span>
      <span className="change-value">
        <span className="value-label">Proposed: </span>
        <span className="change-proposed">{proposed || NONE}</span>
      </span>
    </li>
  );
}

// Approval card (CAP-12): group name and source, who submitted it and when,
// then only what changed. "Return" expands an inline note (no dialog).
export default function ApprovalCard({ submission, group, changes, liveChanged, routeFocus, headingRef, onApprove, onReturn }) {
  const [returning, setReturning] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const noteRef = useRef(null);
  const returnRef = useRef(null);
  const id = submission.submission_id;
  const headingId = `approval-${id}`;
  const noteId = `return-note-${id}`;
  const errorId = `${noteId}-error`;
  const isAi = submission.source === 'Roster update (AI)';
  const roster = changes.roster;
  const unchanged = roster?.unchanged || [];
  const rosterRows = roster
    ? [
        ...roster.changed.map((c) => ({
          label: 'Changed',
          current: officerText(c.before, { email: c.fields.includes('ua_email') }),
          proposed: officerText(c.after, { email: c.fields.includes('ua_email') }),
        })),
        ...roster.added.map((o) => ({ label: 'Added', current: '', proposed: officerText(o) })),
        ...roster.removed.map((o) => ({ label: 'Removed', current: officerText(o), proposed: '' })),
      ]
    : [];
  const fieldRows = changes.fields.map((c) => ({ label: c.label, current: c.current, proposed: c.proposed }));
  const rows = [...fieldRows, ...rosterRows];

  function openReturn() {
    setReturning(true);
    setTimeout(() => noteRef.current?.focus(), 0);
  }

  function cancelReturn() {
    setReturning(false);
    setNote('');
    setError('');
    setTimeout(() => returnRef.current?.focus(), 0);
  }

  function sendBack() {
    if (!note.trim()) {
      setError(RETURN_ERROR);
      noteRef.current?.focus();
      return;
    }
    onReturn(note.trim());
  }

  return (
    <article className="card approval-card" aria-labelledby={headingId}>
      <div className="card-head">
        <h2
          className="card-title"
          id={headingId}
          tabIndex={-1}
          ref={headingRef}
          data-route-focus={routeFocus ? '' : undefined}
        >
          {group.name}
        </h2>
        <span className="pill pill-category">
          {isAi && <SparkleIcon />}
          {submission.source}
        </span>
      </div>
      <p className="meta-row">
        <UserIcon />
        <span>
          Submitted by {submission.submitted_by} · {formatDate(submission.submitted_at)}
          {unchanged.length > 0 && (
            <> · Unchanged: {unchanged.map((o) => `${o.name} (${o.exec_title})`).join(', ')}</>
          )}
        </span>
      </p>

      {liveChanged && <p className="notice-warn">The live entry changed after this was submitted.</p>}

      {rows.length > 0 ? (
        <div className="changes">
          <div className="change-row change-head" aria-hidden="true">
            <span />
            <span>Current</span>
            <span>Proposed</span>
          </div>
          <ul className="change-list" aria-label={`Changes to ${group.name}`}>
            {rows.map((r, i) => (
              <ChangeRow key={`${i}-${r.label}`} {...r} />
            ))}
          </ul>
        </div>
      ) : (
        <p className="meta">Nothing in this submission differs from the live entry now.</p>
      )}

      {returning ? (
        <div className="return-panel">
          <label htmlFor={noteId}>Note to {group.name} (required)</label>
          <textarea
            id={noteId}
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            ref={noteRef}
          />
          {error && (
            <p className="field-error" id={errorId} role="alert">
              {error}
            </p>
          )}
          <div className="form-actions end">
            <button type="button" className="btn btn-outline" onClick={cancelReturn}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={sendBack}>
              Send back
            </button>
          </div>
        </div>
      ) : (
        <div className="form-actions end">
          <button type="button" className="btn btn-outline" onClick={openReturn} ref={returnRef}>
            Return
          </button>
          <button type="button" className="btn btn-primary" onClick={onApprove}>
            Approve
          </button>
        </div>
      )}
    </article>
  );
}
