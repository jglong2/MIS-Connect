import { useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { formatDate, newRequestsFor, waitingDays } from '../lib/logic.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import DeclineDialog from '../components/DeclineDialog.jsx';
import { CalendarIcon, MailIcon } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';

// CAP-6: the group's join-request inbox. "Mark added" moves a request to Done;
// "Decline" confirms once, then hides it (the record is kept as Declined).
export default function JoinRequests({ id }) {
  const { data, today, markAdded, declineRequest } = useStore();
  const [declining, setDeclining] = useState(null);
  const declineButtons = useRef(new Map());
  const inboxHeading = useRef(null);

  const group = data.groups.find((g) => g.group_id === id);
  if (!group) return <NotFound />;

  const inbox = newRequestsFor(group.group_id, data.joinRequests);
  const done = data.joinRequests.filter((r) => r.group_id === group.group_id && r.status === 'Added to channel');

  function onMarkAdded(requestId) {
    markAdded(requestId);
    inboxHeading.current?.focus();
  }

  function closeDialog() {
    const button = declineButtons.current.get(declining.request_id);
    setDeclining(null);
    button?.focus();
  }

  function confirmDecline() {
    declineRequest(declining.request_id);
    setDeclining(null);
    inboxHeading.current?.focus();
  }

  return (
    <div className="wrap narrow">
      <Breadcrumb
        items={[
          { label: 'Get Involved', href: '#/get-involved' },
          { label: group.name, href: `#/groups/${group.group_id}` },
          { label: 'Requests' },
        ]}
      />
      <div className="page-head">
        <h1 className="page-title" tabIndex={-1} data-page-title>
          Join requests
        </h1>
      </div>
      <p className="who">Students asking to be added to the {group.name} {group.channel_platform || 'Teams'} channel.</p>

      <section aria-labelledby="inbox-heading">
        <h2 className="section-title" id="inbox-heading" tabIndex={-1} ref={inboxHeading}>
          New ({inbox.length})
        </h2>
        {inbox.length === 0 ? (
          <p className="card empty-line">No requests right now.</p>
        ) : (
          <ul className="request-list">
            {inbox.map((r) => {
              const waiting = waitingDays(r, today);
              return (
                <li key={r.request_id} className="card request-row">
                  <div className="request-main">
                    <div className="request-head">
                      <h3 className="card-title">{r.student_name}</h3>
                      {waiting && <span className="pill pill-stale">Waiting {waiting} days</span>}
                    </div>
                    <p className="meta-row">
                      <MailIcon />
                      <a href={`mailto:${r.ua_email}`}>{r.ua_email}</a>
                    </p>
                    <p className="meta-row">
                      <CalendarIcon />
                      <span>Requested {formatDate(r.submitted_at)}</span>
                    </p>
                    {r.interest_note && <p className="prose request-note">&ldquo;{r.interest_note}&rdquo;</p>}
                  </div>
                  <div className="request-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onMarkAdded(r.request_id)}
                    >
                      Mark added<span className="visually-hidden">: {r.student_name}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-text"
                      onClick={() => setDeclining(r)}
                      ref={(el) => {
                        if (el) declineButtons.current.set(r.request_id, el);
                        else declineButtons.current.delete(r.request_id);
                      }}
                    >
                      Decline<span className="visually-hidden">: {r.student_name}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section aria-labelledby="done-heading">
          <h2 className="section-title" id="done-heading">
            Done
          </h2>
          <ul className="request-list">
            {done.map((r) => (
              <li key={r.request_id} className="card request-row done">
                <div className="request-main">
                  <div className="request-head">
                    <h3 className="card-title">{r.student_name}</h3>
                    <span className="pill pill-fresh">Added to channel</span>
                  </div>
                  <p className="meta">
                    {r.ua_email} · Requested {formatDate(r.submitted_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {declining && (
        <DeclineDialog studentName={declining.student_name} onCancel={closeDialog} onConfirm={confirmDecline} />
      )}
    </div>
  );
}
