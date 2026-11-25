import { useStore } from '../state/store.jsx';
import { staffRoleFreshness } from '../lib/logic.js';
import FreshnessPill from './FreshnessPill.jsx';

export default function StaffRoleCard({ role, course }) {
  const { today } = useStore();
  const fresh = staffRoleFreshness(role, today);
  const title = `${course.code} · ${course.title}`;
  const summaryId = `sel-${role.staff_role_id}`;
  return (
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
}
