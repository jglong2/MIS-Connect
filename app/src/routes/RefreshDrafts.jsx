import { useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import {
  contentHealth,
  draftRefreshMessage,
  formatDate,
  isUaEmail,
  MAX_FOLLOW_UPS,
  refreshDueDate,
  refreshSnapshot,
} from '../lib/logic.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import { SparkleIcon } from '../components/Icons.jsx';

const EMAIL_ERROR = 'Use a UA email (ending in ua.edu).';
const MESSAGE_ERROR = 'Add a message before sending.';
const BACK_HREF = '#/manage/content-health';

// Refresh requests (AI), CAP-9 / Flow 5. One draft card per entry chosen in
// Content Health: To is the group's primary contact (or the staff role's
// lead), and the message is a local template filled with what is on file.
// Checkboxes pick which to send; "Send N requests" records them as Sent.
// Nothing is emailed: the send is simulated.
export default function RefreshDrafts() {
  const { data, today, user, refreshSelection, sendRefreshRequests, showToast } = useStore();
  const dueDate = refreshDueDate(today);
  const fieldRefs = useRef({});
  // One-shot: a second click before navigation must not record the batch
  // again (it would turn into follow-ups).
  const sentRef = useRef(false);

  // Drafts are built once from the selection and the info on file now.
  const [cards, setCards] = useState(() => {
    const keys = new Set(refreshSelection || []);
    return contentHealth(data, data.refreshRequests, today)
      .rows.filter((r) => keys.has(r.key) && r.selectable)
      .map((row) => ({
        key: row.key,
        row,
        checked: true,
        to: row.contact?.ua_email || '',
        message: draftRefreshMessage(row, dueDate, { today, signer: user.name }),
      }));
  });
  const [errors, setErrors] = useState({});

  const checked = cards.filter((c) => c.checked);
  const n = checked.length;

  function update(key, patch) {
    setCards((cs) => cs.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  }

  // Unchecking a card drops its validation errors: it won't be sent.
  function setChecked(key, on) {
    update(key, { checked: on });
    if (!on) {
      setErrors((errs) => Object.fromEntries(Object.entries(errs).filter(([k]) => !k.startsWith(`${key}-`))));
    }
  }

  function send() {
    if (sentRef.current) return;
    const next = {};
    let firstBad = null;
    for (const c of checked) {
      if (!isUaEmail(c.to)) {
        next[`${c.key}-to`] = EMAIL_ERROR;
        firstBad ??= `${c.key}-to`;
      }
      if (!c.message.trim()) {
        next[`${c.key}-message`] = MESSAGE_ERROR;
        firstBad ??= `${c.key}-message`;
      }
    }
    setErrors(next);
    if (firstBad) {
      fieldRefs.current[firstBad]?.focus();
      return;
    }
    sentRef.current = true;
    sendRefreshRequests(
      checked.map((c) => ({
        entry_type: c.row.type,
        entry_id: c.row.id,
        recipient_name: c.row.contact?.name || '',
        recipient_email: c.to,
        message: c.message,
        snapshot: refreshSnapshot(c.row),
      })),
    );
    showToast(
      n === 1
        ? `Sent 1 refresh request. It's due ${formatDate(dueDate)}.`
        : `Sent ${n} refresh requests. They're due ${formatDate(dueDate)}.`,
    );
    window.location.hash = BACK_HREF;
  }

  function field(c, name, label, input) {
    const id = `${c.key}-${name}`.replace(/[^a-z0-9-]/gi, '-');
    const err = errors[`${c.key}-${name}`];
    return (
      <>
        {/* The entry name is in the accessible name ("To, AIMS"). */}
        <label htmlFor={id}>
          {label}
          <span className="visually-hidden">, {c.row.name}</span>
        </label>
        {input({
          id,
          'aria-invalid': err ? true : undefined,
          'aria-describedby': err ? `${id}-error` : undefined,
          ref: (el) => {
            fieldRefs.current[`${c.key}-${name}`] = el;
          },
        })}
        {err && (
          <p className="field-error" id={`${id}-error`}>
            {err}
          </p>
        )}
      </>
    );
  }

  return (
    <div className="wrap narrow">
      <Breadcrumb
        items={[
          { label: 'Manage', href: BACK_HREF },
          { label: 'Refresh requests' },
        ]}
      />
      <div className="page-head">
        <h1 className="page-title" tabIndex={-1} data-page-title>
          Refresh requests
        </h1>
      </div>

      {cards.length === 0 ? (
        <div className="card empty-card">
          <p className="empty-line">Nothing to draft. Choose the entries that need a refresh in Content Health.</p>
          <p>
            <a className="text-link" href={BACK_HREF}>
              Back to Content Health
            </a>
          </p>
        </div>
      ) : (
        <>
          <p className="who">
            Here&apos;s what we drafted from each entry&apos;s current info. Edit before sending. Requests are due{' '}
            {formatDate(dueDate)}.
          </p>
          <ul className="draft-list">
            {cards.map((c) => {
              const titleId = `${c.key}-title`.replace(/[^a-z0-9-]/gi, '-');
              const checkId = `${c.key}-send`.replace(/[^a-z0-9-]/gi, '-');
              return (
                <li key={c.key} className="card draft-card">
                  <div className="card-head">
                    <h2 className="card-title" id={titleId}>
                      <label className="draft-check" htmlFor={checkId}>
                        <input
                          id={checkId}
                          type="checkbox"
                          checked={c.checked}
                          onChange={(e) => setChecked(c.key, e.target.checked)}
                        />
                        <span>
                          {c.row.name} → {c.row.contact ? c.row.contact.name : 'no contact on file'}
                        </span>
                      </label>
                    </h2>
                    <span className="pill pill-category">
                      <SparkleIcon /> Drafted by AI · edit before sending
                    </span>
                  </div>
                  {c.row.request && (
                    <p className="meta">
                      Follow-up {(c.row.request.follow_up_count || 0) + 1} of {MAX_FOLLOW_UPS} · last sent{' '}
                      {formatDate(c.row.request.sent_at)}
                    </p>
                  )}
                  {field(c, 'to', 'To', (props) => (
                    <input
                      {...props}
                      type="email"
                      value={c.to}
                      onChange={(e) => update(c.key, { to: e.target.value })}
                    />
                  ))}
                  {field(c, 'message', 'Message', (props) => (
                    <textarea
                      {...props}
                      rows={9}
                      value={c.message}
                      onChange={(e) => update(c.key, { message: e.target.value })}
                    />
                  ))}
                </li>
              );
            })}
          </ul>
          <div className="form-actions end">
            <a className="btn btn-outline" href={BACK_HREF}>
              Cancel
            </a>
            <button type="button" className="btn btn-primary" disabled={n === 0} onClick={send}>
              {n === 0 ? 'Send requests' : `Send ${n} request${n === 1 ? '' : 's'}`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
