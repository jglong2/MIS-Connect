import { useEffect, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { contentHealth, MAX_FOLLOW_UPS, semesterOf } from '../lib/logic.js';
import FreshnessPill from './FreshnessPill.jsx';
import { SparkleIcon } from './Icons.jsx';

// Manage → Content Health (CAP-9). Summary tiles, then every group and staff
// role with its freshness, open refresh request, primary contact, and a send
// checkbox. The checkboxes pick which entries "Draft refresh requests" drafts
// for: stale and pending rows start checked; fresh rows have none.
export default function ContentHealth() {
  const { data, today, refreshSelection, setRefreshSelection } = useStore();
  const health = contentHealth(data, data.refreshRequests, today);
  // Rows the Coordinator unchecked; everything else selectable is checked.
  // Coming back from the drafts page (Cancel, breadcrumb, browser Back), the
  // saved selection restores the checks; it is then cleared so a later direct
  // visit to the drafts page doesn't redraft a stale selection.
  const [unchecked, setUnchecked] = useState(() => {
    if (!refreshSelection?.length) return new Set();
    const keep = new Set(refreshSelection);
    return new Set(health.rows.filter((r) => r.selectable && !keep.has(r.key)).map((r) => r.key));
  });
  useEffect(() => {
    if (refreshSelection?.length) setRefreshSelection([]);
    // Only on arrival.
  }, []);
  const selected = health.rows.filter((r) => r.selectable && !unchecked.has(r.key));
  const term = semesterOf(today)?.label;

  function toggle(key, on) {
    setUnchecked((prev) => {
      const next = new Set(prev);
      if (on) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function draft() {
    setRefreshSelection(selected.map((r) => r.key));
    window.location.hash = '#/manage/refresh';
  }

  const tiles = [
    { label: 'Up to date', count: health.counts.fresh, tone: 'fresh' },
    { label: 'Needs review', count: health.counts.stale, tone: 'stale' },
    { label: 'Info pending', count: health.counts.pending, tone: 'pending' },
  ];

  return (
    <section className="tab-panel content-health" aria-label="Content Health">
      <div className="health-head">
        <p className="who health-summary">
          {term && <span className="health-term">{term} · </span>}
          <span>{health.summary}</span>
        </p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={draft}
          disabled={health.allFresh || selected.length === 0}
        >
          <SparkleIcon />
          Draft refresh requests
        </button>
      </div>

      <ul className="grid health-tiles" aria-label="Summary">
        {tiles.map((t) => (
          <li key={t.label} className="card health-tile">
            <p className="meta">{t.label}</p>
            <p className={`tile-count tile-${t.tone}`}>{t.count}</p>
          </li>
        ))}
      </ul>

      <div className="card health-card">
        {/* Explicit roles: the phone layout sets display:block on the table
            parts, which drops table semantics in some screen readers. */}
        <table className="health-table" role="table" aria-labelledby="health-caption">
          <caption className="visually-hidden" id="health-caption">
            Every group and staff role
          </caption>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Entry</th>
              <th scope="col" role="columnheader">Type</th>
              <th scope="col" role="columnheader">Status</th>
              <th scope="col" role="columnheader">Primary contact</th>
              <th scope="col" role="columnheader">Send request</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {health.rows.map((row) => {
              const fresh = row.freshness.state === 'fresh';
              const cbId = `send-${row.type}-${row.id}`;
              const followUp = row.status.state === 'overdue';
              return (
                <tr key={row.key} role="row">
                  <th scope="row" role="rowheader" data-label="Entry">
                    {row.name}
                  </th>
                  <td role="cell" data-label="Type" className="meta">
                    {row.typeLabel}
                  </td>
                  <td role="cell" data-label="Status">
                    <span className="status-pills">
                      <FreshnessPill freshness={row.freshness} />
                      {row.status.state && <span className={`pill pill-${row.status.pill}`}>{row.status.label}</span>}
                    </span>
                  </td>
                  <td role="cell" data-label="Primary contact" className="meta">
                    {row.contact ? (
                      row.contact.name
                    ) : (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className="visually-hidden">No contact on file</span>
                      </>
                    )}
                  </td>
                  <td role="cell" data-label="Send request" className="send-cell">
                    {!fresh && (
                      <label className="check-label" htmlFor={cbId}>
                        <input
                          id={cbId}
                          type="checkbox"
                          checked={row.selectable && !unchecked.has(row.key)}
                          disabled={!row.selectable}
                          onChange={(e) => toggle(row.key, e.target.checked)}
                        />
                        <span className="visually-hidden">
                          {!row.selectable
                            ? `${row.name}: ${row.status.state === 'maxed' ? `${MAX_FOLLOW_UPS} of ${MAX_FOLLOW_UPS} follow-ups sent` : row.status.label}`
                            : `${followUp ? 'Send a follow-up to' : 'Send a refresh request to'} ${row.name}`}
                        </span>
                        {row.selectable && (
                          <span className="check-text" aria-hidden="true">
                            {followUp ? 'Send follow-up' : 'Send request'}
                          </span>
                        )}
                      </label>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
