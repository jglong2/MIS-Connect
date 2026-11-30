import { useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { formatMonthYear, staffDiff } from '../lib/logic.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import NotFound from './NotFound.jsx';

// Staff role fields (EXPERIENCE.md Edit form). Required: selection process,
// how to apply. Selection steps are edited one per line.
const FIELDS = [
  {
    key: 'selection_process',
    label: "How you're selected",
    hint: 'One step per line.',
    required: true,
    rows: 5,
    error: 'Add at least one selection step.',
  },
  { key: 'how_to_apply', label: 'How to show interest', required: true, rows: 3, error: 'Add how to show interest.' },
  { key: 'interest_link', label: 'Interest form link' },
];

// Coordinator only (CAP-7): "Save" publishes immediately with a fresh
// Updated date. There is no approval step for the Coordinator's own edits.
export default function EditStaffRole({ id }) {
  const { data, today, publishStaffEdit, showToast } = useStore();
  const role = data.staffRoles.find((r) => r.staff_role_id === id);
  const course = role && data.courses.find((c) => c.course_id === role.course_id);
  const [values, setValues] = useState(() => ({
    selection_process: (role?.selection_process || []).join('\n'),
    how_to_apply: role?.how_to_apply || '',
    interest_link: role?.interest_link || '',
  }));
  const [errors, setErrors] = useState({});
  const [noChanges, setNoChanges] = useState(false);
  const fieldRefs = useRef({});

  if (!role || !course) return <NotFound />;
  const detailHref = `#/staff/${role.staff_role_id}`;
  const title = `${course.code} · ${course.title}`;

  function onSubmit(e) {
    e.preventDefault();
    const next = {};
    for (const f of FIELDS) {
      if (f.required && !values[f.key].trim()) next[f.key] = f.error;
    }
    setErrors(next);
    setNoChanges(false);
    const firstBad = FIELDS.find((f) => next[f.key]);
    if (firstBad) {
      fieldRefs.current[firstBad.key]?.focus();
      return;
    }
    if (staffDiff(role, values).length === 0) {
      setNoChanges(true);
      return;
    }
    publishStaffEdit(role.staff_role_id, values);
    showToast(`Saved. ${course.code} now shows Updated ${formatMonthYear(today)}.`);
    window.location.hash = detailHref;
  }

  function renderField(f) {
    const inputId = `staff-${f.key}`;
    const errorId = `${inputId}-error`;
    const hintId = f.hint ? `${inputId}-hint` : null;
    const describedBy = [hintId, errors[f.key] ? errorId : null].filter(Boolean).join(' ') || undefined;
    const props = {
      id: inputId,
      value: values[f.key],
      onChange: (e) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
      'aria-invalid': errors[f.key] ? true : undefined,
      'aria-describedby': describedBy,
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
        {f.hint && (
          <p className="meta field-hint" id={hintId}>
            {f.hint}
          </p>
        )}
        {f.rows ? <textarea rows={f.rows} {...props} /> : <input type="text" {...props} />}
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
          { label: title, href: detailHref },
          { label: 'Edit' },
        ]}
      />
      <div className="page-head">
        <h1 className="page-title" tabIndex={-1} data-page-title>
          Edit {course.code}
        </h1>
      </div>
      <p className="who">{role.role_title}</p>

      <form onSubmit={onSubmit} noValidate>
        <section className="card" aria-labelledby="staff-card-title">
          <h2 className="card-title" id="staff-card-title">
            Selection and interest
          </h2>
          {FIELDS.map(renderField)}
        </section>
        {noChanges && (
          <p className="field-error" role="alert">
            No changes to save.
          </p>
        )}
        <div className="form-actions end">
          <a className="btn btn-outline" href={detailHref}>
            Cancel
          </a>
          <button type="submit" className="btn btn-primary">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
