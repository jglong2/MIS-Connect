import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import {
  formatMonthYear,
  isCoordinator,
  isUaEmail,
  officerDiff,
  officersFor,
  openSubmissionFor,
  parseRoster,
  SAMPLE_OFFICER_POST,
} from '../lib/logic.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import { SparkleIcon } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';

const SENT_TOAST = 'Sent for approval. Students still see the current info until the Coordinator approves.';
const EMAIL_ERROR = "Use the officer's UA email (ending in ua.edu).";

let rowKey = 0;
const withKey = (row) => ({ ...row, key: `row-${(rowKey += 1)}` });
const blankRow = () => withKey({ name: '', exec_title: '', ua_email: '', is_primary_contact: false });

// CAP-8. Step 1: paste and "Read roster". Step 2: review the parsed table
// (every cell editable) and the lines we couldn't read. Step 3: the Exec's
// "Submit for approval" sends it to the Coordinator; the Coordinator's
// "Publish roster" publishes it directly. Nothing leaves step 2 unreviewed,
// and the "AI" is a local parser: nothing leaves the browser.
export default function RosterUpdate({ id }) {
  const { data, role, today, submitRoster, publishRoster, showToast } = useStore();
  const coordinator = isCoordinator(role);
  const [step, setStep] = useState('paste');
  const [text, setText] = useState('');
  const [parsed, setParsed] = useState(null);
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [noChanges, setNoChanges] = useState(false);
  const headingRef = useRef(null);
  const cellRefs = useRef({});
  const pasteRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const group = data.groups.find((g) => g.group_id === id);
  if (!group) return <NotFound />;
  const detailHref = `#/groups/${group.group_id}`;

  function readRoster() {
    const result = parseRoster(text);
    setParsed(result);
    setRows(result.rows.map(withKey));
    setErrors({});
    setFormError('');
    setStep('review');
  }

  function fillSample() {
    setText(SAMPLE_OFFICER_POST);
    pasteRef.current?.focus();
  }

  function updateRow(key, field, value) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  }

  function setPrimary(key) {
    setRows((rs) => rs.map((r) => ({ ...r, is_primary_contact: r.key === key })));
  }

  function removeRow(key) {
    setRows((rs) => rs.filter((r) => r.key !== key));
  }

  function addRow() {
    const row = blankRow();
    setRows((rs) => [...rs, row]);
    setTimeout(() => cellRefs.current[`${row.key}-name`]?.focus(), 0);
  }

  function onSubmit(e) {
    e.preventDefault();
    const next = {};
    let firstBad = null;
    for (const r of rows) {
      if (!r.name.trim()) {
        next[`${r.key}-name`] = "Add the officer's name.";
        firstBad ??= `${r.key}-name`;
      }
      if (!isUaEmail(r.ua_email)) {
        next[`${r.key}-ua_email`] = EMAIL_ERROR;
        firstBad ??= `${r.key}-ua_email`;
      }
    }
    let general = '';
    if (rows.length === 0) general = 'Add at least one officer.';
    else if (!rows.some((r) => r.is_primary_contact)) general = 'Choose a primary contact.';
    setErrors(next);
    setFormError(general);
    setNoChanges(false);
    if (firstBad) {
      cellRefs.current[firstBad]?.focus();
      return;
    }
    if (general) {
      document.getElementById('roster-form-error')?.focus();
      return;
    }
    // Nothing to send: same officers as the live roster and (Exec) no open
    // submission to resubmit.
    if (coordinator || !openSubmissionFor(group.group_id, data.updateSubmissions)) {
      const diff = officerDiff(officersFor(group.group_id, data.groupRoster, data.people), rows);
      if (!diff.added.length && !diff.removed.length && !diff.changed.length) {
        setNoChanges(true);
        return;
      }
    }
    const officers = rows.map(({ key, ...r }) => r);
    if (coordinator) {
      publishRoster(group.group_id, officers);
      showToast(`Published. ${group.name} now shows Updated ${formatMonthYear(today)}.`);
    } else {
      submitRoster(group.group_id, { officers, pastedText: text, parsed: parsed?.rows || [] });
      showToast(SENT_TOAST);
    }
    window.location.hash = detailHref;
  }

  function cell(r, field, label, type = 'text') {
    const cid = `${r.key}-${field}`;
    const err = errors[cid];
    return (
      <td data-label={label}>
        <label className="visually-hidden" htmlFor={cid}>
          {label}, row {rows.indexOf(r) + 1}
        </label>
        <input
          id={cid}
          type={type}
          value={r[field]}
          onChange={(e) => updateRow(r.key, field, e.target.value)}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${cid}-error` : undefined}
          ref={(el) => {
            cellRefs.current[cid] = el;
          }}
        />
        {err && (
          <p className="field-error" id={`${cid}-error`}>
            {err}
          </p>
        )}
      </td>
    );
  }

  return (
    <div className="wrap narrow">
      <Breadcrumb
        items={[
          { label: 'Get Involved', href: '#/get-involved' },
          { label: group.name, href: detailHref },
          { label: 'Roster update' },
        ]}
      />
      <div className="page-head">
        <h1 className="page-title" tabIndex={-1} data-page-title>
          Roster update
        </h1>
      </div>

      {step === 'paste' ? (
        <>
          <p className="who" ref={headingRef} tabIndex={-1}>
            Step 1 of 3 · Paste the officer list, for example from your group&apos;s Teams post.
          </p>
          <section className="card">
            <label htmlFor="roster-paste" id="paste-label" className="first-label">
              Officer list
            </label>
            <textarea id="roster-paste" rows={8} value={text} onChange={(e) => setText(e.target.value)} ref={pasteRef} />
            <p>
              <button type="button" className="link-button" onClick={fillSample}>
                Use sample officer post
              </button>
            </p>
            <div className="form-actions end">
              <a className="btn btn-outline" href={detailHref}>
                Cancel
              </a>
              <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={readRoster}>
                <SparkleIcon />
                Read roster
              </button>
            </div>
          </section>
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <p className="who" ref={headingRef} tabIndex={-1}>
            Step 2 of 3 · Here&apos;s what we read from your paste. Check it before you submit.
          </p>
          <section className="card">
            <label htmlFor="roster-pasted" id="pasted-label" className="first-label">
              What you pasted
            </label>
            <textarea id="roster-pasted" rows={4} readOnly value={text} />
          </section>

          <section className="card roster-card" aria-labelledby="parsed-heading">
            <div className="card-head">
              <h2 className="card-title" id="parsed-heading">
                Parsed officers ({rows.length})
              </h2>
              <span className="pill pill-category">
                <SparkleIcon /> Read by AI
              </span>
            </div>

            {parsed && parsed.rows.length === 0 && (
              <p className="notice-warn">
                We couldn&apos;t find any officers in that text. Check the paste or add officers by hand.
              </p>
            )}

            {/* The primary-contact radios sit in different rows, so the group
                wraps the table; the primary/officer-count error is tied to it. */}
            <div
              role="radiogroup"
              aria-label="Primary contact"
              aria-describedby={formError ? 'roster-form-error' : undefined}
              aria-invalid={formError ? true : undefined}
            >
            <table className="roster-table" aria-labelledby="parsed-heading">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Title</th>
                  <th scope="col">UA email</th>
                  <th scope="col">Primary</th>
                  <th scope="col">
                    <span className="visually-hidden">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.key}>
                    {cell(r, 'name', 'Name')}
                    {cell(r, 'exec_title', 'Title')}
                    {cell(r, 'ua_email', 'UA email', 'email')}
                    <td data-label="Primary" className="primary-cell">
                      <label className="radio-label">
                        <input
                          type="radio"
                          name="primary-contact"
                          checked={r.is_primary_contact}
                          onChange={() => setPrimary(r.key)}
                        />
                        <span className="visually-hidden">Primary contact, row {i + 1}</span>
                        <span className="radio-text" aria-hidden="true">
                          Primary contact
                        </span>
                      </label>
                    </td>
                    <td className="remove-cell">
                      <button
                        type="button"
                        className="btn btn-danger-text"
                        onClick={() => removeRow(r.key)}
                        aria-label={`Remove row ${i + 1}`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <p>
              <button type="button" className="btn btn-outline" onClick={addRow}>
                Add officer
              </button>
            </p>

            {parsed && parsed.unparsed.length > 0 && (
              <div className="notice-warn">
                <p>We couldn&apos;t read these lines. Add them by hand or skip them.</p>
                <ul>
                  {parsed.unparsed.map((line, i) => (
                    <li key={`${i}-${line}`}>&ldquo;{line}&rdquo;</li>
                  ))}
                </ul>
              </div>
            )}

            {formError && (
              <p className="field-error" id="roster-form-error" tabIndex={-1} role="alert">
                {formError}
              </p>
            )}
            {noChanges && (
              <p className="field-error" role="alert">
                {coordinator ? 'No changes to save.' : 'No changes to submit.'}
              </p>
            )}

            <div className="form-actions end">
              <button type="button" className="btn btn-outline" onClick={() => setStep('paste')}>
                Back
              </button>
              <button type="submit" className="btn btn-primary">
                {coordinator ? 'Publish roster' : 'Submit for approval'}
              </button>
            </div>
          </section>
        </form>
      )}
    </div>
  );
}
