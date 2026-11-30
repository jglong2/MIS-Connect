import { describe, expect, it } from 'vitest';
import {
  addDays,
  applyPublished,
  applyRefreshSends,
  closeRefreshedRequests,
  contentHealth,
  contentHealthSummary,
  draftRefreshMessage,
  emptyPublished,
  isUaEmail,
  publishGroupChange,
  publishStaffChange,
  refreshDueDate,
  refreshRequestState,
} from './logic.js';
import { createSeed, DEMO_TODAY } from '../data/seed.js';

const live = () => {
  const seed = createSeed();
  return { ...applyPublished(seed, emptyPublished()), refreshRequests: seed.refreshRequests };
};

const row = (health, key) => health.rows.find((r) => r.key === key);

describe('due dates', () => {
  it('addDays crosses months and years in UTC', () => {
    expect(addDays('2026-11-25', 14)).toBe('2026-12-09');
    expect(addDays('2026-12-25', 14)).toBe('2027-01-08');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays(null, 1)).toBeNull();
  });

  it('refresh requests are due demo today + 14 days', () => {
    expect(refreshDueDate(DEMO_TODAY)).toBe('2026-12-09');
  });
});

describe('refreshRequestState', () => {
  const req = (over) => ({ due_date: '2026-12-09', follow_up_count: 0, ...over });
  it('sent, overdue, and follow-ups used', () => {
    expect(refreshRequestState(null, DEMO_TODAY).state).toBeNull();
    expect(refreshRequestState(req(), DEMO_TODAY)).toMatchObject({ state: 'sent', label: 'Request sent · due Dec 9, 2026', pill: 'fresh' });
    // Due today is not overdue yet.
    expect(refreshRequestState(req({ due_date: DEMO_TODAY }), DEMO_TODAY).state).toBe('sent');
    expect(refreshRequestState(req({ due_date: '2026-11-20', follow_up_count: 1 }), DEMO_TODAY)).toMatchObject({
      state: 'overdue',
      label: 'Overdue',
      pill: 'stale',
    });
    expect(refreshRequestState(req({ due_date: '2026-11-20', follow_up_count: 2 }), DEMO_TODAY)).toMatchObject({
      state: 'maxed',
      label: 'Overdue · 2 of 2 follow-ups sent',
      pill: 'pending',
    });
  });
});

describe('contentHealth (seed, demo today 2026-11-25)', () => {
  const health = contentHealth(live(), live().refreshRequests, DEMO_TODAY);

  it('lists every group and staff role with correct counts and summary', () => {
    expect(health.rows).toHaveLength(10);
    expect(health.counts).toMatchObject({ fresh: 5, stale: 3, pending: 2, staleGroups: 2, staleStaff: 1, pendingGroups: 1, pendingStaff: 1 });
    expect(health.summary).toBe('2 groups and 1 staff role need review. 1 group and 1 staff role are info pending.');
    expect(health.allFresh).toBe(false);
  });

  it('primary contact for groups, lead for staff roles, none for an Info pending group with no officers', () => {
    expect(row(health, 'group:women-in-tech').contact).toMatchObject({ name: 'Rachel Collins', ua_email: 'rcollins8@crimson.ua.edu' });
    expect(row(health, 'staff:mis-340-staff').contact).toMatchObject({ name: 'Nicole Price', ua_email: 'nprice@ua.edu' });
    expect(row(health, 'staff:mis-340-staff').name).toBe('MIS 340 Student Staff');
    expect(row(health, 'group:colorstack').contact).toBeNull();
  });

  it('seeded requests: Women in Tech Overdue (selectable), MIS 330 at 2 of 2 (not selectable)', () => {
    const wit = row(health, 'group:women-in-tech');
    expect(wit.status.label).toBe('Overdue');
    expect(wit.selectable).toBe(true);
    const mis330 = row(health, 'staff:mis-330-staff');
    expect(mis330.status.label).toBe('Overdue · 2 of 2 follow-ups sent');
    expect(mis330.selectable).toBe(false);
  });

  it('stale and pending rows without requests are selectable; fresh rows are not', () => {
    const selectable = health.rows.filter((r) => r.selectable).map((r) => r.key);
    expect(selectable).toEqual(['group:aims', 'group:women-in-tech', 'group:colorstack', 'staff:mis-340-staff']);
  });

  it('every seeded refresh request email ends in ua.edu', () => {
    for (const r of live().refreshRequests) expect(isUaEmail(r.recipient_email)).toBe(true);
  });
});

describe('contentHealthSummary', () => {
  const c = (sg, ss, pg, ps) => ({ staleGroups: sg, staleStaff: ss, pendingGroups: pg, pendingStaff: ps });
  it('agrees in number and omits empty parts', () => {
    expect(contentHealthSummary(c(2, 1, 1, 0))).toBe('2 groups and 1 staff role need review. 1 group is info pending.');
    expect(contentHealthSummary(c(1, 0, 0, 0))).toBe('1 group needs review.');
    expect(contentHealthSummary(c(0, 2, 0, 0))).toBe('2 staff roles need review.');
    expect(contentHealthSummary(c(0, 0, 2, 1))).toBe('2 groups and 1 staff role are info pending.');
    expect(contentHealthSummary(c(0, 0, 0, 0))).toBe('Every group is up to date this semester.');
  });
});

describe('draftRefreshMessage', () => {
  const health = contentHealth(live(), live().refreshRequests, DEMO_TODAY);
  const due = refreshDueDate(DEMO_TODAY);

  it('prefills a group draft with what is on file and the due date', () => {
    const msg = draftRefreshMessage(row(health, 'group:aims'), due, { today: DEMO_TODAY, signer: 'Dana Ellis' });
    expect(msg).toMatch(/^Hi Daniel,/);
    expect(msg).toContain('Fall 2026 refresh of AIMS\'s page');
    expect(msg).toContain('meets Every Wednesday · 5:30 PM · Alston 10');
    expect(msg).toContain('officers Daniel Kim (President), Aaliyah Brooks (Vice President), Omar Carter (Events Chair)');
    expect(msg).toContain('by Dec 9, 2026');
    expect(msg).toMatch(/Dana Ellis$/);
  });

  it('asks a pending group with no officers for its details', () => {
    const msg = draftRefreshMessage(row(health, 'group:colorstack'), due, { today: DEMO_TODAY });
    expect(msg).toMatch(/^Hi ColorStack officers,/);
    expect(msg).toContain("We don't have any details for ColorStack yet.");
  });

  it('follows up on an overdue request and uses the staff lead for staff roles', () => {
    expect(draftRefreshMessage(row(health, 'group:women-in-tech'), due, { today: DEMO_TODAY })).toContain(
      'Following up on my note from Nov 6, 2026',
    );
    expect(draftRefreshMessage(row(health, 'staff:mis-340-staff'), due, { today: DEMO_TODAY })).toMatch(/^Hi Nicole,/);
  });

  it('is deterministic', () => {
    const r = row(health, 'group:aims');
    expect(draftRefreshMessage(r, due, { today: DEMO_TODAY })).toBe(draftRefreshMessage(r, due, { today: DEMO_TODAY }));
  });
});

describe('applyRefreshSends and closeRefreshedRequests', () => {
  const item = (entry_type, entry_id, email = 'x@ua.edu') => ({
    entry_type,
    entry_id,
    recipient_name: 'X',
    recipient_email: email,
    message: 'Hi',
    snapshot: {},
  });
  let n = 0;
  const idFor = () => `rr-${(n += 1)}`;

  it('creates a Sent request due in 14 days, or a follow-up on an open one, never beyond 2', () => {
    const seed = live().refreshRequests;
    const next = applyRefreshSends(seed, [item('group', 'aims', 'DKIM14@crimson.ua.edu'), item('group', 'women-in-tech'), item('staff', 'mis-330-staff')], DEMO_TODAY, idFor);
    const aims = next.find((r) => r.entry_id === 'aims');
    expect(aims).toMatchObject({ status: 'Sent', due_date: '2026-12-09', follow_up_count: 0, sent_at: DEMO_TODAY, semester: 'Fall 2026', recipient_email: 'dkim14@crimson.ua.edu' });
    const wit = next.filter((r) => r.entry_id === 'women-in-tech');
    expect(wit).toHaveLength(1);
    expect(wit[0]).toMatchObject({ follow_up_count: 2, due_date: '2026-12-09' });
    // MIS 330 already used both follow-ups: unchanged.
    expect(next.find((r) => r.entry_id === 'mis-330-staff')).toEqual(seed.find((r) => r.entry_id === 'mis-330-staff'));
  });

  it('a publish (Approve or Coordinator save) turns the row Fresh and closes its request', () => {
    const data = live();
    const requests = applyRefreshSends(data.refreshRequests, [item('group', 'aims')], DEMO_TODAY, idFor);
    let published = publishGroupChange(emptyPublished(), data, 'aims', { fields: { meeting_cadence: 'Thursdays' } }, DEMO_TODAY);
    published = publishStaffChange(published, data, 'mis-330-staff', { how_to_apply: 'Email me.' }, DEMO_TODAY);
    const after = applyPublished(createSeed(), published);
    const closed = closeRefreshedRequests(requests, after, DEMO_TODAY);
    expect(closed.find((r) => r.entry_id === 'aims')).toMatchObject({ status: 'Published', closed_at: DEMO_TODAY });
    expect(closed.find((r) => r.entry_id === 'mis-330-staff').status).toBe('Published');
    expect(closed.find((r) => r.entry_id === 'women-in-tech').status).toBe('Sent');
    const health = contentHealth(after, closed, DEMO_TODAY);
    expect(row(health, 'group:aims')).toMatchObject({ freshness: { state: 'fresh' }, request: null, selectable: false });
  });

  it('returns the same array when nothing closes', () => {
    const reqs = live().refreshRequests;
    expect(closeRefreshedRequests(reqs, live(), DEMO_TODAY)).toBe(reqs);
  });
});

describe('seeded refresh requests', () => {
  it('each seeded message is what draftRefreshMessage writes for that follow-up', () => {
    const data = live();
    const health = contentHealth(data, [], DEMO_TODAY);
    for (const r of data.refreshRequests) {
      const base = row(health, `${r.entry_type}:${r.entry_id}`);
      const msg = draftRefreshMessage({ ...base, request: { sent_at: r.previous_sent_at } }, r.due_date, {
        today: r.sent_at,
        signer: 'Dana Ellis',
      });
      expect(r.ai_draft_message, r.request_id).toBe(msg);
      expect(addDays(r.sent_at, 14)).toBe(r.due_date);
    }
  });

  it('a follow-up records the send it follows up on', () => {
    const item = { entry_type: 'group', entry_id: 'women-in-tech', recipient_email: 'rcollins8@crimson.ua.edu', message: 'Hi' };
    const next = applyRefreshSends(live().refreshRequests, [item], DEMO_TODAY, () => 'x');
    expect(next.find((r) => r.entry_id === 'women-in-tech')).toMatchObject({ previous_sent_at: '2026-11-06', sent_at: DEMO_TODAY });
  });
});
