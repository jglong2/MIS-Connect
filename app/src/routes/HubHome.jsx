import { useStore } from '../state/store.jsx';
import Hero from '../components/Hero.jsx';
import { AttendanceIcon, DonationIcon, GroupsIcon, LinkOutIcon } from '../components/Icons.jsx';

// Stub of the existing MIS Hub home, matching the real Hub: a welcome hero and
// the "Your Resources" grid. Only the Get Involved card is new (CAP-10); the
// other cards stand in for existing Hub resources.
const RESOURCES = [
  { title: 'Attendance', tag: 'attendance', href: '#/hub/attendance', Icon: AttendanceIcon },
  { title: 'Alumni Donations', tag: 'donations', href: '#/hub/alumni-donations', Icon: DonationIcon },
  { title: 'AIMS Dues & Merch', tag: 'aims dues & merch', href: '#/hub/aims-dues-merch', Icon: LinkOutIcon },
  { title: 'Get Involved', tag: 'groups & student jobs', href: '#/get-involved', Icon: GroupsIcon, isNew: true },
];

export default function HubHome() {
  const { user } = useStore();
  const first = user.name.split(' ')[0];
  return (
    <>
      <Hero title={`Welcome, ${first}`} subtitle="University of Alabama MIS Program Hub" tone="crimson" />
      <div className="wrap">
        <h2 className="section-title">Your Resources</h2>
        <div className="grid">
          {RESOURCES.map(({ title, tag, href, Icon, isNew }) => (
            <a key={title} className={`card card-link resource-card${isNew ? ' resource-new' : ''}`} href={href}>
              <span className="resource-icon" aria-hidden="true">
                <Icon />
              </span>
              <h3 className="card-title">{title}</h3>
              <div className="pills">
                <span className="pill pill-category">{tag}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
