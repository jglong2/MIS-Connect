import { useStore } from '../state/store.jsx';
import { groupFreshness } from '../lib/logic.js';
import FreshnessPill from './FreshnessPill.jsx';

// The whole card is one link; its accessible name carries the freshness text.
export default function GroupCard({ group }) {
  const { today } = useStore();
  const fresh = groupFreshness(group, today);
  const whoId = `who-${group.group_id}`;
  return (
    <a
      className="card card-link group-card"
      href={`#/groups/${group.group_id}`}
      aria-label={`${group.name}, ${fresh.label}`}
      aria-describedby={whoId}
    >
      <div className="group-icon" aria-hidden="true">
        {group.initials}
      </div>
      <h3 className="card-title">{group.name}</h3>
      <p className="who" id={whoId}>
        {group.who_its_for}
      </p>
      <div className="pills">
        <span className="pill pill-category">{group.category}</span>
        <FreshnessPill freshness={fresh} />
      </div>
    </a>
  );
}
