import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store.jsx';
import { formatMonthYear, pendingSubmissions, revisionOf, submissionChanges } from '../lib/logic.js';
import Tabs from '../components/Tabs.jsx';
import ApprovalCard from '../components/ApprovalCard.jsx';
import ContentHealth from '../components/ContentHealth.jsx';

// Manage (Coordinator only): Content Health (default tab) and Approvals. The
// title and tabs stay in place on both tabs; Approvals keeps the single-column
// width below the tabs.
export default function Manage({ tab = 'content-health', focusGroup }) {
  const { data, published, today, approveSubmission, returnSubmission, showToast } = useStore();
  const queue = pendingSubmissions(data.updateSubmissions).filter((s) =>
    data.groups.some((g) => g.group_id === s.group_id),
  );
  const headingRefs = useRef({});
  const emptyRef = useRef(null);
  const [focusNext, setFocusNext] = useState(null);

  // "Review" on a group's banner lands on that group's card. App moves focus
  // there on navigation; this covers a direct load or reload of the link.
  useEffect(() => {
    if (!focusGroup) return;
    const sub = queue.find((s) => s.group_id === focusGroup);
    const el = sub && headingRefs.current[sub.submission_id];
    if (el) {
      el.focus();
      el.scrollIntoView?.({ block: 'start' });
    }
    // Only on arrival, not on every queue change.
  }, [focusGroup]);

  // After Approve or Send back the card leaves; focus moves to the next card,
  // or to the empty-queue message.
  useEffect(() => {
    if (!focusNext) return;
    const el = focusNext === 'empty' ? emptyRef.current : headingRefs.current[focusNext];
    el?.focus();
    setFocusNext(null);
  }, [focusNext]);

  function nextAfter(sub) {
    const i = queue.indexOf(sub);
    const next = queue[i + 1] || queue[i - 1];
    return next ? next.submission_id : 'empty';
  }

  function approve(sub, group) {
    const name = (sub.proposed_changes?.fields?.name || group.name).trim();
    approveSubmission(sub.submission_id);
    showToast(`Published. ${name} now shows Updated ${formatMonthYear(today)}.`);
    setFocusNext(nextAfter(sub));
  }

  function sendBack(sub, group, note) {
    returnSubmission(sub.submission_id, note);
    showToast(`Sent back to ${group.name}. Students still see the current info.`);
    setFocusNext(nextAfter(sub));
  }

  const count = queue.length;

  return (
    <div className="wrap">
      <div className="page-head">
        <h1 className="page-title" tabIndex={-1} data-page-title>
          Manage
        </h1>
      </div>
      <Tabs
        label="Manage sections"
        active={tab}
        tabs={[
          { id: 'content-health', label: 'Content Health', href: '#/manage/content-health' },
          { id: 'approvals', label: count > 0 ? `Approvals (${count})` : 'Approvals', href: '#/manage/approvals' },
        ]}
      />

      {tab === 'approvals' ? (
        <section className="tab-panel narrow" aria-label="Approvals">
          {count === 0 ? (
            <div className="card empty-card">
              <p className="empty-line" tabIndex={-1} ref={emptyRef}>
                Nothing waiting for approval.
              </p>
            </div>
          ) : (
            queue.map((sub) => {
              const group = data.groups.find((g) => g.group_id === sub.group_id);
              return (
                <ApprovalCard
                  key={sub.submission_id}
                  submission={sub}
                  group={group}
                  changes={submissionChanges(sub, data)}
                  liveChanged={revisionOf(published, sub.group_id) > (sub.base_revision ?? 0)}
                  routeFocus={focusGroup === sub.group_id}
                  headingRef={(el) => {
                    headingRefs.current[sub.submission_id] = el;
                  }}
                  onApprove={() => approve(sub, group)}
                  onReturn={(note) => sendBack(sub, group, note)}
                />
              );
            })
          )}
        </section>
      ) : (
        <ContentHealth />
      )}
    </div>
  );
}
