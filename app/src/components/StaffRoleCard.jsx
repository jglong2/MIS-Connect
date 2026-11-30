import { useStore } from '../state/store.jsx';
import { isCoordinator, staffRoleFreshness } from '../lib/logic.js';
import FreshnessPill from './FreshnessPill.jsx';
import { PencilIcon } from './Icons.jsx';

export default function StaffRoleCard({ role, course }) {
  const { today, role: viewer } = useStore();
  const fresh = staffRoleFreshness(role, today);
  const title = `${course.code} · ${course.title}`;
  const summaryId = `sel-${role.staff_role_id}`;
  const card = (
    <a
      className="card card-link staff-card"
      href={`#/staff/${role.staff_role_id}`}
      aria-label={`${title}, ${role.role_title}, ${fresh.label}`}
      aria-describedby={summaryId}
    >
      <h3 className="card-title">{title}</h3>
      <p className="who">{role.role_title}</p>
      <p className="meta" id={summaryId}>
        {role.selection_summary ? (
          <>
            <strong>How you&apos;re selected:</strong> {role.selection_summary}
          </>
        ) : (
          "Details for this role aren't posted yet."
        )}
      </p>
      <div className="pills">
        <FreshnessPill freshness={fresh} />
      </div>
    </a>
  );
  // The Coordinator also gets a pencil to Edit, beside the card link.
  if (!isCoordinator(viewer)) return card;
  return (
    <div className="card-with-edit">
      {card}
      <a className="icon-action" href={`#/staff/${role.staff_role_id}/edit`} aria-label={`Edit ${course.code}`}>
        <PencilIcon />
      </a>
    </div>
  );
}
