import { useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { formatMonthYear, GROUP_FIELDS, groupDiff, isCoordinator, openSubmissionFor } from '../lib/logic.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import NotFound from './NotFound.jsx';

const SENT_TOAST = 'Sent for approval. Students still see the current info until the Coordinator approves.';

// Field groups: one form card each (Resume Portal style).
const CARDS = [
  { title: 'About the group', keys: ['name', 'description', 'who_its_for'] },
  { title: 'Meetings and joining', keys: ['meeting_cadence', 'how_to_join', 'apply_link', 'channel_access_note'] },
];

const REQUIRED_ERRORS = {
  name: 'Add the group name.',
  description: 'Add a description.',
  how_to_join: 'Add how to join.',
};

// Edit group (CAP-7).
// Exec: if the group has an open submission, the form shows that version and
// resubmitting replaces it. Live group data is never changed by the Exec.
// Coordinator: the form shows the live entry and "Save" publishes directly.
export default function EditGroup({ id }) {
  const { data, role, today, submitEdit, publishGroupEdit, showToast } = useStore();
  const coordinator = isCoordinator(role);
  const group = data.groups.find((g) => g.group_id === id);
  const open = group && !coordinator ? openSubmissionFor(group.group_id, data.updateSubmissions) : null;
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      GROUP_FIELDS.map((f) => [f.key, (open?.proposed_changes?.fields?.[f.key] ?? group?.[f.key] ?? '').toString()]),
    ),
  );
  const [errors, setErrors] = useState({});
  const [noChanges, setNoChanges] = useState(false);
  const fieldRefs = useRef({});

  if (!group) return <NotFound />;
  const detailHref = `#/groups/${group.group_id}`;
  const fieldsByKey = Object.fromEntries(GROUP_FIELDS.map((f) => [f.key, f]));
  const rosterCount = open?.proposed_changes?.roster?.officers?.length;

  function onSubmit(e) {
    e.preventDefault();
    const next = {};
    for (const f of GROUP_FIELDS) {
      if (f.required && !values[f.key].trim()) next[f.key] = REQUIRED_ERRORS[f.key];
    }
    setErrors(next);
    setNoChanges(false);
    const firstBad = GROUP_FIELDS.find((f) => next[f.key]);
    if (firstBad) {
      fieldRefs.current[firstBad.key]?.focus();
      return;
    }
    // Nothing to send unless something changed or an open submission is
    // being resubmitted.
    if (!open && groupDiff(group, values).length === 0) {
      setNoChanges(true);
      return;
    }
    if (coordinator) {
      publishGroupEdit(group.group_id, values);
      showToast(`Saved. ${values.name.trim()} now shows Updated ${formatMonthYear(today)}.`);
    } else {
      submitEdit(group.group_id, values);
      showToast(SENT_TOAST);
    }
    window.location.hash = detailHref;
  }

  function renderField(f) {
    const inputId = `edit-${f.key}`;
    const errorId = `${inputId}-error`;
    const props = {
      id: inputId,
      value: values[f.key],
      onChange: (e) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
      'aria-invalid': errors[f.key] ? true : undefined,
      'aria-describedby': errors[f.key] ? errorId : undefined,
      'aria-required': f.required || undefined,
      ref: (el) => {
        fieldRefs.current[f.key] = el;
      },
    };
    return (
      <div className="field" key={f.key}>
        <label htmlFor={inputId}>
          {f.label}
          {!f.required && <span className="optional"> (optional)</span>}
        </label>
        {f.multiline ? <textarea rows={f.key === 'description' ? 4 : 3} {...props} /> : <input type="text" {...props} />}
        {errors[f.key] && (
          <p className="field-error" id={errorId}>
            {errors[f.key]}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="wrap narrow">
      <Breadcrumb
        items={[
          { label: 'Get Involved', href: '#/get-involved' },
          { label: group.name, href: detailHref },
          { label: 'Edit' },
        ]}
      />
      <div className="page-head">
        <h1 className="page-title" tabIndex={-1} data-page-title>
          Edit {group.name}
        </h1>
      </div>
      {!coordinator && (
        <p className="who">Students still see the current info until the Coordinator approves your changes.</p>
      )}
      {open?.status === 'Returned' && (
        <div className="submission-banner returned" role="region" aria-label="Your update">
          <span>Returned by Coordinator: &ldquo;{open.return_note}&rdquo;</span>
        </div>
      )}
      {rosterCount ? (
        <p className="meta">This submission also includes your roster update ({rosterCount} officers).</p>
      ) : null}

      <form onSubmit={onSubmit} noValidate>
        {CARDS.map((card) => (
          <section className="card" key={card.title} aria-labelledby={`card-${card.keys[0]}`}>
            <h2 className="card-title" id={`card-${card.keys[0]}`}>
              {card.title}
            </h2>
            {card.keys.map((k) => renderField(fieldsByKey[k]))}
          </section>
        ))}
        {noChanges && (
          <p className="field-error" role="alert">
            {coordinator ? 'No changes to save.' : 'No changes to submit.'}
          </p>
        )}
        <div className="form-actions end">
          <a className="btn btn-outline" href={detailHref}>
            Cancel
          </a>
          <button type="submit" className="btn btn-primary">
            {coordinator ? 'Save' : 'Submit for approval'}
          </button>
        </div>
      </form>
    </div>
  );
}
