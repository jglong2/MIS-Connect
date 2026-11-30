import { useStore } from '../state/store.jsx';
import { FRESHNESS, isCoordinator, staffRoleFreshness } from '../lib/logic.js';
import { PROGRAM_OFFICE } from '../data/seed.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import FreshnessPill from '../components/FreshnessPill.jsx';
import { ExternalIcon, MailIcon } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';

export default function StaffDetail({ id }) {
  const { data, today, role: viewer } = useStore();
  const role = data.staffRoles.find((r) => r.staff_role_id === id);
  const course = role && data.courses.find((c) => c.course_id === role.course_id);
  if (!role || !course) return <NotFound />;

  const fresh = staffRoleFreshness(role, today);
  const lead = data.people.find((p) => p.person_id === role.lead_person_id);
  const title = `${course.code} · ${course.title}`;
  const officeLink = <a href={`mailto:${PROGRAM_OFFICE.ua_email}`}>{PROGRAM_OFFICE.ua_email}</a>;

  return (
    <div className="wrap narrow">
      <Breadcrumb
        items={[
          { label: 'Get Involved', href: '#/get-involved' },
          { label: title },
        ]}
      />
      <div className="page-head">
        <div>
          <h1 className="page-title" tabIndex={-1} data-page-title>
            {title}
          </h1>
          <p className="role-subtitle">{role.role_title}</p>
          <div className="pills">
            <FreshnessPill freshness={fresh} />
          </div>
        </div>
        {isCoordinator(viewer) && (
          <div className="header-actions">
            <a className="btn btn-outline" href={`#/staff/${role.staff_role_id}/edit`}>
              Edit
            </a>
          </div>
        )}
      </div>

      {fresh.state === FRESHNESS.STALE && (
        <p className="stale-line">
          This info is from {fresh.month}. Contacts may have changed. If you&apos;re not sure, email the{' '}
          {PROGRAM_OFFICE.name} at {officeLink}.
        </p>
      )}

      {fresh.state === FRESHNESS.PENDING ? (
        <section className="card" aria-label="Role details">
          <p className="pending-line">
            Details for this role aren&apos;t posted yet. Email the {PROGRAM_OFFICE.name} at {officeLink} to ask how
            it&apos;s filled.
          </p>
        </section>
      ) : (
        <>
          <section className="card" aria-labelledby="selected-heading">
            <h2 className="card-title" id="selected-heading">
              How you&apos;re selected
            </h2>
            <ol className="steps">
              {role.selection_process.map((step, i) => (
                <li key={`${i}-${step}`}>{step}</li>
              ))}
            </ol>

            <h2 className="card-title">How to show interest</h2>
            <p className="prose">{role.how_to_apply}</p>
            {role.interest_link && (
              <p>
                <a className="btn btn-outline" href={role.interest_link} target="_blank" rel="noopener noreferrer">
                  Open the interest form
                  <ExternalIcon />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </p>
            )}
          </section>

          {lead && (
            <section className="card" aria-labelledby="lead-heading">
              <h2 className="card-title" id="lead-heading">
                Contact
              </h2>
              <p className="lead-name">
                {lead.name}
                <span className="meta"> · {role.lead_title}</span>
              </p>
              <p className="meta-row">
                <MailIcon />
                <a href={`mailto:${lead.ua_email}`}>{lead.ua_email}</a>
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
