import { useStore } from '../state/store.jsx';

// Stub of the existing MIS Hub home. Only the Get Involved card is new (CAP-10);
// the other cards stand in for existing Hub resources.
const RESOURCES = [
  { title: 'Resume Portal', text: 'Upload your resume for employer review.', tag: 'career', href: '#/hub/resume-portal' },
  { title: 'Attendance', text: 'Check in to meetings and see your attendance.', tag: 'attendance', href: '#/hub/attendance' },
  {
    title: 'Get Involved',
    text: "Groups and student jobs in the MIS program. You don't need to know anyone to join.",
    tag: 'new',
    href: '#/get-involved',
    isNew: true,
  },
];

export default function HubHome() {
  const { user } = useStore();
  const first = user.name.split(' ')[0];
  return (
    <div className="wrap">
      <h1 className="page-title" tabIndex={-1} data-page-title>
        Welcome back, {first}
      </h1>
      <h2 className="section-title">Your Resources</h2>
      <div className="grid">
        {RESOURCES.map((r) => (
          <a key={r.title} className={`card card-link resource-card${r.isNew ? ' resource-new' : ''}`} href={r.href}>
            <h3 className="card-title">{r.title}</h3>
            <p className="who">{r.text}</p>
            <div className="pills">
              <span className="pill pill-category">{r.tag}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
