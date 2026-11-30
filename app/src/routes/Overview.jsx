import { useStore } from '../state/store.jsx';
import Hero from '../components/Hero.jsx';
import GroupCard from '../components/GroupCard.jsx';
import StaffRoleCard from '../components/StaffRoleCard.jsx';

export default function Overview() {
  const { data } = useStore();
  const courseById = new Map(data.courses.map((c) => [c.course_id, c]));
  return (
    <>
      <Hero
        title="Get Involved"
        subtitle="Groups and student jobs in the MIS program. You don't need to know anyone to join."
      />
      <div className="wrap overview">
        <section aria-labelledby="groups-heading">
          <h2 className="section-title" id="groups-heading">
            Affinity Groups
          </h2>
          <div className="grid">
            {data.groups.map((g) => (
              <GroupCard key={g.group_id} group={g} />
            ))}
          </div>
        </section>
        <section aria-labelledby="staff-heading">
          <h2 className="section-title" id="staff-heading">
            Student Staff
          </h2>
          <p className="section-intro">
            Paid TA and student staff roles that support MIS courses. Each page explains how students are chosen. MIS 221 is a prerequisite for all major courses.
          </p>
          <div className="grid">
            {data.staffRoles.map((r) => (
              <StaffRoleCard key={r.staff_role_id} role={r} course={courseById.get(r.course_id)} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
