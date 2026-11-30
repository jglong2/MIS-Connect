import { useStore } from '../state/store.jsx';
import { canEditGroup, groupFreshness } from '../lib/logic.js';
import FreshnessPill from './FreshnessPill.jsx';
import { PencilIcon } from './Icons.jsx';
import { GROUP_LOGOS } from '../data/logos.js';

// The whole card is one link; its accessible name carries the freshness text.
// Edit roles (the group's own Exec, the Coordinator) also get a pencil link to Edit, placed beside the card
// link (not inside it) so links never nest.
export default function GroupCard({ group }) {
  const { today, role } = useStore();
  const fresh = groupFreshness(group, today);
  const whoId = `who-${group.group_id}`;
  const card = (
    <a
      className="card card-link group-card"
      href={`#/groups/${group.group_id}`}
      aria-label={`${group.name}, ${fresh.label}`}
      aria-describedby={whoId}
    >
      {GROUP_LOGOS[group.group_id] ? (
        <img className="group-logo" src={GROUP_LOGOS[group.group_id]} alt="" />
      ) : (
        <div className="group-icon" aria-hidden="true">
          {group.initials}
        </div>
      )}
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
  if (!canEditGroup(role, group.group_id)) return card;
  return (
    <div className="card-with-edit">
      {card}
      <a className="icon-action" href={`#/groups/${group.group_id}/edit`} aria-label={`Edit ${group.name}`}>
        <PencilIcon />
      </a>
    </div>
  );
}
