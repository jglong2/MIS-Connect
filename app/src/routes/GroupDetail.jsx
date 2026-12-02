import { useStore } from '../state/store.jsx';
import {
  canEditGroup,
  canHandleRequests,
  isCoordinator,
  FRESHNESS,
  groupFreshness,
  isOwnExec as isOwnExecOf,
  newRequestsFor,
  officersFor,
  openSubmissionFor,
} from '../lib/logic.js';
import { PROGRAM_OFFICE } from '../data/seed.js';
import Breadcrumb from '../components/Breadcrumb.jsx';
import FreshnessPill from '../components/FreshnessPill.jsx';
import OfficerTable from '../components/OfficerTable.jsx';
import JoinRequestForm from '../components/JoinRequestForm.jsx';
import SubmissionBanner from '../components/SubmissionBanner.jsx';
import { ClockIcon, ExternalIcon, SparkleIcon } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';

export default function GroupDetail({ id }) {
  const { data, today, role } = useStore();
  const group = data.groups.find((g) => g.group_id === id);
  if (!group) return <NotFound />;

  const fresh = groupFreshness(group, today);
  const officers = officersFor(group.group_id, data.groupRoster, data.people);
  // Live content always comes from data.groups / groupRoster (the last
  // approved version). Exec submissions only show in the banner.
  const isOwnExec = isOwnExecOf(role, group.group_id);
  const canEdit = canEditGroup(role, group.group_id);
  const coordinator = isCoordinator(role);
  const showRequests = canHandleRequests(role, group.group_id);
  const requestCount = newRequestsFor(group.group_id, data.joinRequests).length;
  const submission = canEdit ? openSubmissionFor(group.group_id, data.updateSubmissions) : null;
  const pending = fresh.state === FRESHNESS.PENDING;
  const base = `#/groups/${group.group_id}`;

  return (
    <div className="wrap narrow">
      <Breadcrumb
        items={[
          { label: 'Get Involved', href: '#/get-involved' },
          { label: group.name },
        ]}
      />
      <div className="page-head">
        <div>
          <h1 className="page-title" tabIndex={-1} data-page-title>
            {group.name}
          </h1>
          <div className="pills">
            <span className="pill pill-category">{group.category}</span>
            <FreshnessPill freshness={fresh} />
          </div>
        </div>
        {(canEdit || showRequests) && (
          <div className="header-actions">
            {canEdit && (
              <>
                <a className="btn btn-outline" href={`${base}/edit`}>
                  Edit
                </a>
                <a className="btn btn-outline" href={`${base}/roster`}>
                  <SparkleIcon />
                  Update Officer Roster
                </a>
              </>
            )}
            {showRequests && (
              <a className="btn btn-outline" href={`${base}/requests`}>
                {requestCount > 0 ? `Join Requests (${requestCount})` : 'Join Requests'}
              </a>
            )}
          </div>
        )}
      </div>

      <SubmissionBanner submission={submission} group={group} viewer={coordinator ? 'coordinator' : 'exec'} />

      {fresh.state === FRESHNESS.STALE && (
        <p className="stale-line">This info is from {fresh.month}. Contacts may have changed.</p>
      )}

      {pending ? (
        <section className="card" aria-label="Group details">
          <p className="pending-line">
            This group hasn&apos;t sent its details yet. Check back soon, or email the {PROGRAM_OFFICE.name} at{' '}
            <a href={`mailto:${PROGRAM_OFFICE.ua_email}`}>{PROGRAM_OFFICE.ua_email}</a>.
          </p>
        </section>
      ) : (
        <>
          <section className="card" aria-labelledby="about-heading">
            <h2 className="card-title" id="about-heading">
              What we do
            </h2>
            <p className="prose">{group.description}</p>

            <h2 className="card-title">Who it&apos;s for</h2>
            <p className="prose">{group.who_its_for}</p>

            {group.meeting_cadence && (
              <p className="meta-row">
                <ClockIcon />
                <span>
                  <span className="visually-hidden">Meets: </span>
                  {group.meeting_cadence}
                </span>
              </p>
            )}

            <h2 className="card-title">How to join</h2>
            <p className="prose">{group.how_to_join}</p>
            {group.channel_access_note && <p className="meta">{group.channel_access_note}</p>}
            {group.apply_link && (
              <p>
                <a className="text-link" href={group.apply_link} target="_blank" rel="noopener noreferrer">
                  Apply on MySOURCE
                  <ExternalIcon />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </p>
            )}
          </section>

          <section className="card" aria-labelledby="officers-heading">
            <h2 className="card-title" id="officers-heading">
              Officers
            </h2>
            <OfficerTable officers={officers} headingId="officers-heading" />
          </section>
        </>
      )}

      {!isOwnExec && <JoinRequestForm key={group.group_id} group={group} />}
    </div>
  );
}
