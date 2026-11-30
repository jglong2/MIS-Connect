import { describe, expect, it } from 'vitest';
import {
  canHandleRequests,
  daysBetween,
  groupDiff,
  isOwnExec,
  newRequestsFor,
  officerDiff,
  openSubmissionFor,
  parseRoster,
  SAMPLE_OFFICER_POST,
  waitingDays,
  formatDate,
  formatMonthYear,
  freshness,
  groupFreshness,
  isUaEmail,
  officersFor,
  semesterOf,
  staffLeads,
  staffRoleFreshness,
} from './logic.js';
import {
  DEMO_TODAY,
  groups,
  groupRoster,
  joinRequests,
  people,
  PROGRAM_OFFICE,
  DEMO_USERS,
  ROLES,
  staffRoles,
} from '../data/seed.js';

describe('semesterOf', () => {
  it.each([
    ['2026-01-01', 'Spring 2026'],
    ['2026-05-31', 'Spring 2026'],
    ['2026-06-01', 'Summer 2026'],
    ['2026-07-31', 'Summer 2026'],
    ['2026-08-01', 'Fall 2026'],
    ['2026-12-31', 'Fall 2026'],
    ['2026-11', 'Fall 2026'],
  ])('%s is %s', (date, label) => {
    expect(semesterOf(date).label).toBe(label);
  });

  it('orders semesters chronologically across years', () => {
    expect(semesterOf('2025-12-31').key).toBeLessThan(semesterOf('2026-01-01').key);
    expect(semesterOf('2026-05-31').key).toBeLessThan(semesterOf('2026-06-01').key);
    expect(semesterOf('2026-07-31').key).toBeLessThan(semesterOf('2026-08-01').key);
  });

  it('returns null for missing or malformed dates', () => {
    expect(semesterOf(null)).toBeNull();
    expect(semesterOf('')).toBeNull();
    expect(semesterOf('Nov 2026')).toBeNull();
    expect(semesterOf('2026-13-01')).toBeNull();
  });
});

describe('freshness', () => {
  it('fresh: updated in the current semester (2026-11, today 2026-11-25)', () => {
    expect(freshness({ lastUpdated: '2026-11' }, DEMO_TODAY)).toEqual({
      state: 'fresh',
      label: 'Updated Nov 2026',
      month: 'Nov 2026',
    });
  });

  it('fresh: first day of the current semester', () => {
    expect(freshness({ lastUpdated: '2026-08-01' }, DEMO_TODAY).state).toBe('fresh');
  });

  it('stale: last day of the previous semester', () => {
    const f = freshness({ lastUpdated: '2026-07-31' }, DEMO_TODAY);
    expect(f.state).toBe('stale');
    expect(f.label).toBe('Needs review · Updated Jul 2026');
  });

  it('stale: Women in Technology, updated Sep 2025', () => {
    const wit = groups.find((g) => g.group_id === 'women-in-tech');
    expect(groupFreshness(wit, DEMO_TODAY)).toEqual({
      state: 'stale',
      label: 'Needs review · Updated Sep 2025',
      month: 'Sep 2025',
    });
  });

  it('fresh: ColorStack, updated Nov 2026', () => {
    const cs = groups.find((g) => g.group_id === 'colorstack');
    expect(groupFreshness(cs, DEMO_TODAY)).toEqual({ state: 'fresh', label: 'Updated Nov 2026', month: 'Nov 2026' });
  });

  it('info pending: a group with status Info Pending and no description', () => {
    // The seed has no Info pending group, so build one from ColorStack.
    const cs = groups.find((g) => g.group_id === 'colorstack');
    const pending = { ...cs, status: 'Info Pending', description: '', last_updated: null };
    expect(groupFreshness(pending, DEMO_TODAY)).toMatchObject({ state: 'pending', label: 'Info pending' });
  });

  it('info pending: status Info Pending wins even with a description and a date', () => {
    const cs = groups.find((g) => g.group_id === 'colorstack');
    expect(groupFreshness({ ...cs, status: 'Info Pending' }, DEMO_TODAY).state).toBe('pending');
  });

  it('info pending: no content even if a date exists', () => {
    expect(freshness({ lastUpdated: '2026-11-01', hasContent: false }, DEMO_TODAY).state).toBe('pending');
  });

  it('info pending: no last_updated', () => {
    expect(freshness({ lastUpdated: null }, DEMO_TODAY).state).toBe('pending');
  });

  it('spring rollover makes a fall entry stale', () => {
    expect(freshness({ lastUpdated: '2026-11-12' }, '2027-01-15').state).toBe('stale');
  });

  it('staff roles: MIS 200 fresh, MIS 330 stale (Jan 2025), MIS 321/405/430 pending', () => {
    const byId = Object.fromEntries(staffRoles.map((r) => [r.staff_role_id, staffRoleFreshness(r, DEMO_TODAY)]));
    expect(byId['mis-200-ta'].label).toBe('Updated Nov 2026');
    expect(byId['mis-221-ta'].label).toBe('Updated Sep 2026');
    expect(byId['mis-330-staff'].label).toBe('Needs review · Updated Jan 2025');
    expect(byId['mis-321-staff'].state).toBe('pending');
    expect(byId['mis-405-staff'].state).toBe('pending');
    expect(byId['mis-430-staff'].state).toBe('pending');
  });
});

describe('isUaEmail', () => {
  it.each(['jreyes@crimson.ua.edu', 'bharper@ua.edu', 'MixedCase@Crimson.UA.EDU', ' padded@ua.edu '])(
    'accepts %s',
    (email) => expect(isUaEmail(email)).toBe(true),
  );

  it.each(['jreyes@gmail.com', 'x@fooua.edu', 'x@ua.edu.com', 'ua.edu', '@ua.edu', 'a b@ua.edu', '', null, undefined])(
    'rejects %s',
    (email) => expect(isUaEmail(email)).toBe(false),
  );

  it('every email in the sample data is a UA email', () => {
    const all = [
      ...people.map((p) => p.ua_email),
      PROGRAM_OFFICE.ua_email,
      ...Object.values(DEMO_USERS).map((u) => u.ua_email),
      ...joinRequests.map((r) => r.ua_email),
    ];
    for (const email of all) expect(isUaEmail(email), email).toBe(true);
  });
});

describe('formatting', () => {
  it('formats month-year and full dates without time-zone drift', () => {
    expect(formatMonthYear('2025-09-01')).toBe('Sep 2025');
    expect(formatDate('2026-11-25')).toBe('Nov 25, 2026');
    expect(formatDate('2026-01-01T00:00:00Z')).toBe('Jan 1, 2026');
  });
});

describe('officersFor and seed integrity', () => {
  it('lists the primary contact first even when the roster lists them later', () => {
    // Reverse the Women in Technology roster so the President is listed last.
    const reversed = groupRoster.filter((r) => r.group_id === 'women-in-tech').reverse();
    const wit = officersFor('women-in-tech', reversed, people);
    expect(wit[0].person.name).toBe('Diya Patel');
    expect(wit[0].is_primary_contact).toBe(true);
  });

  it('excludes people who requested removal', () => {
    const roster = [
      { group_id: 'g', person_id: 'a', exec_title: 'President', is_primary_contact: true },
      { group_id: 'g', person_id: 'b', exec_title: 'VP', is_primary_contact: false },
    ];
    const ppl = [
      { person_id: 'a', name: 'Kept', ua_email: 'kept@ua.edu', removal_requested: false },
      { person_id: 'b', name: 'Removed', ua_email: 'removed@ua.edu', removal_requested: true },
    ];
    const result = officersFor('g', roster, ppl);
    expect(result.map((o) => o.person.name)).toEqual(['Kept']);
  });

  it('has five groups and exactly one primary contact for every group with officers', () => {
    expect(groups).toHaveLength(5);
    for (const g of groups) {
      const officers = officersFor(g.group_id, groupRoster, people);
      if (officers.length) expect(officers.filter((o) => o.is_primary_contact), g.name).toHaveLength(1);
    }
  });

  it('has seven staff roles, including Program Support', () => {
    expect(staffRoles.map((r) => r.course_id)).toEqual(['mis-200', 'mis-221', 'mis-330', 'mis-321', 'mis-405', 'mis-430', 'mis-program']);
  });

  it('every staff lead is a known person', () => {
    const ids = new Set(people.map((p) => p.person_id));
    for (const r of staffRoles) for (const id of r.lead_person_ids) expect(ids.has(id), `${r.staff_role_id} ${id}`).toBe(true);
  });
});

describe('staffLeads', () => {
  const role = (id) => staffRoles.find((r) => r.staff_role_id === id);
  const names = (id, ppl = people) => staffLeads(role(id), ppl).map((p) => p.name);

  it('lists lead TAs in order; MIS 405 has none', () => {
    expect(names('mis-200-ta')).toEqual(['Liam Smith', 'Caroline Randall']);
    expect(names('mis-221-ta')).toEqual(['Jessica Weaver']);
    expect(names('mis-321-staff')).toEqual(['Molly Waldron']);
    expect(names('mis-330-staff')).toEqual(['Colin Bruyns']);
    expect(names('mis-430-staff')).toEqual(['Jykia Miller', 'Emily Garcia', 'James Nguyen']);
    expect(names('mis-405-staff')).toEqual([]);
    expect(names('mis-program-support')).toEqual(['Morgan Hayes']);
    for (const r of staffRoles) {
      if (r.lead_person_ids.length && r.course_id !== 'mis-program') expect(r.lead_title).toBe('Lead TA');
    }
  });

  it('skips people who requested removal and accepts a Map', () => {
    const ppl = people.map((p) => (p.person_id === 'p-lsmith' ? { ...p, removal_requested: true } : p));
    expect(names('mis-200-ta', ppl)).toEqual(['Caroline Randall']);
    expect(names('mis-200-ta', new Map(people.map((p) => [p.person_id, p])))).toEqual(['Liam Smith', 'Caroline Randall']);
    expect(staffLeads({}, people)).toEqual([]);
  });
});

describe('daysBetween and Waiting days', () => {
  it('counts whole days, across months and years', () => {
    expect(daysBetween('2026-11-16', '2026-11-25')).toBe(9);
    expect(daysBetween('2026-11-25', '2026-11-25')).toBe(0);
    expect(daysBetween('2026-10-31', '2026-11-01')).toBe(1);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2); // US DST change
    expect(daysBetween(null, '2026-11-25')).toBeNull();
  });

  it('flags only requests older than 7 days', () => {
    expect(waitingDays({ submitted_at: '2026-11-16' }, DEMO_TODAY)).toBe(9);
    expect(waitingDays({ submitted_at: '2026-11-17' }, DEMO_TODAY)).toBe(8);
    expect(waitingDays({ submitted_at: '2026-11-18' }, DEMO_TODAY)).toBeNull(); // exactly 7
    expect(waitingDays({ submitted_at: DEMO_TODAY }, DEMO_TODAY)).toBeNull();
  });

  it('seed: AIMS starts with 3 New requests, one waiting 9 days, and is Needs review', () => {
    const aims = newRequestsFor('aims', joinRequests);
    expect(aims).toHaveLength(3);
    expect(aims.map((r) => waitingDays(r, DEMO_TODAY)).filter(Boolean)).toEqual([9]);
    expect(groupFreshness(groups.find((g) => g.group_id === 'aims'), DEMO_TODAY).label).toBe(
      'Needs review · Updated Mar 2026',
    );
  });
});

describe('role scope', () => {
  const [student, exec, coordinator] = ROLES;
  it('Exec acts only on AIMS; Coordinator handles requests on any group', () => {
    expect(isOwnExec(exec, 'aims')).toBe(true);
    expect(isOwnExec(exec, 'cmiss')).toBe(false);
    expect(isOwnExec(coordinator, 'aims')).toBe(false);
    expect(isOwnExec(student, 'aims')).toBe(false);
    expect(canHandleRequests(exec, 'aims')).toBe(true);
    expect(canHandleRequests(exec, 'cmiss')).toBe(false);
    expect(canHandleRequests(coordinator, 'cmiss')).toBe(true);
    expect(canHandleRequests(student, 'aims')).toBe(false);
  });

  it('openSubmissionFor finds only Pending or Returned', () => {
    const subs = [
      { group_id: 'aims', status: 'Approved' },
      { group_id: 'aims', status: 'Returned', submission_id: 'r' },
      { group_id: 'cmiss', status: 'Pending' },
    ];
    expect(openSubmissionFor('aims', subs).submission_id).toBe('r');
    expect(openSubmissionFor('women-in-tech', subs)).toBeNull();
    expect(openSubmissionFor('aims', undefined)).toBeNull();
  });
});

describe('parseRoster', () => {
  it('reads the sample officer post: 5 officers, the chatter line unparsed, President primary', () => {
    const { rows, unparsed } = parseRoster(SAMPLE_OFFICER_POST);
    expect(rows).toEqual([
      { name: 'Molly Waldron', exec_title: 'President', ua_email: 'mwaldron@crimson.ua.edu', is_primary_contact: true },
      { name: 'Devin Cole', exec_title: 'Vice President', ua_email: 'dcole2@crimson.ua.edu', is_primary_contact: false },
      { name: 'Lena Park', exec_title: 'Treasurer', ua_email: 'lpark@crimson.ua.edu', is_primary_contact: false },
      { name: 'Omar Carter', exec_title: 'Events', ua_email: 'ocarter3@crimson.ua.edu', is_primary_contact: false },
      { name: 'Tess Nguyen', exec_title: 'Marketing Chair', ua_email: 'tnguyen9@crimson.ua.edu', is_primary_contact: false },
    ]);
    expect(unparsed).toEqual(['congrats everyone!!']);
  });

  it('reads several officers on one line and trailing chatter after the last email', () => {
    const { rows, unparsed } = parseRoster(
      'Pres - Ana Ruiz aruiz@crimson.ua.edu, VP: Devin Cole dcole2@crimson.ua.edu congrats everyone!!',
    );
    expect(rows.map((r) => [r.name, r.exec_title])).toEqual([
      ['Ana Ruiz', 'President'],
      ['Devin Cole', 'Vice President'],
    ]);
    expect(unparsed).toEqual(['congrats everyone!!']);
  });

  it('handles "Name, Title, email", mixed-case emails, and blank lines', () => {
    const { rows } = parseRoster('\n  Tess Nguyen, Marketing Chair, TNguyen9@Crimson.UA.edu  \n\n');
    expect(rows).toEqual([
      { name: 'Tess Nguyen', exec_title: 'Marketing Chair', ua_email: 'tnguyen9@crimson.ua.edu', is_primary_contact: true },
    ]);
  });

  it('keeps non-UA emails as rows so the review step can flag them', () => {
    const { rows } = parseRoster('Treasurer Lena Park lena.park@gmail.com');
    expect(rows[0].ua_email).toBe('lena.park@gmail.com');
    expect(isUaEmail(rows[0].ua_email)).toBe(false);
  });

  it('makes the first row primary when no one is President', () => {
    const { rows } = parseRoster('VP: A One a1@ua.edu\nTreasurer B Two b2@ua.edu');
    expect(rows.map((r) => r.is_primary_contact)).toEqual([true, false]);
  });

  it('returns zero rows for empty text or chatter only', () => {
    expect(parseRoster('')).toEqual({ rows: [], unparsed: [] });
    expect(parseRoster(null)).toEqual({ rows: [], unparsed: [] });
    expect(parseRoster('congrats everyone!!\nsee you wednesday')).toEqual({
      rows: [],
      unparsed: ['congrats everyone!!', 'see you wednesday'],
    });
  });
});

describe('diffs', () => {
  it('groupDiff lists only changed fields', () => {
    const aims = groups.find((g) => g.group_id === 'aims');
    const changes = groupDiff(aims, { ...aims, meeting_cadence: 'Every Thursday · 6:00 PM · Alston 10 ' });
    expect(changes).toEqual([
      {
        field: 'meeting_cadence',
        label: 'Meeting cadence',
        current: aims.meeting_cadence,
        proposed: 'Every Thursday · 6:00 PM · Alston 10',
      },
    ]);
    expect(groupDiff(aims, aims)).toEqual([]);
  });

  it('officerDiff: sample post against the AIMS roster', () => {
    const current = officersFor('aims', groupRoster, people);
    const { added, removed, changed, unchanged } = officerDiff(current, parseRoster(SAMPLE_OFFICER_POST).rows);
    // Molly Waldron moves from Vice President to President (and primary), Omar
    // Carter's title is shortened, Daniel Kim leaves, and three officers are new.
    expect(added.map((o) => o.name)).toEqual(['Devin Cole', 'Lena Park', 'Tess Nguyen']);
    expect(removed.map((o) => o.name)).toEqual(['Daniel Kim']);
    expect(changed.map((c) => [c.after.name, c.fields])).toEqual([
      ['Molly Waldron', ['exec_title', 'is_primary_contact']],
      ['Omar Carter', ['exec_title']],
    ]);
    expect(changed[0].before).toMatchObject({ exec_title: 'Vice President', is_primary_contact: false });
    expect(changed[1].before.exec_title).toBe('Events Chair');
    expect(changed[1].after.exec_title).toBe('Events');
    expect(unchanged).toEqual([]);
  });

  it('officerDiff: a changed title and primary flag on a matched officer', () => {
    const current = officersFor('aims', groupRoster, people);
    const proposed = current.map((o) => ({
      name: o.person.name,
      exec_title: o.exec_title,
      ua_email: o.person.ua_email,
      is_primary_contact: o.is_primary_contact,
    }));
    proposed[0] = { ...proposed[0], is_primary_contact: false };
    proposed[1] = { ...proposed[1], exec_title: 'President', is_primary_contact: true };
    const { added, removed, changed, unchanged } = officerDiff(current, proposed);
    expect(added).toEqual([]);
    expect(removed).toEqual([]);
    expect(changed.map((c) => [c.after.name, c.fields])).toEqual([
      ['Daniel Kim', ['is_primary_contact']],
      ['Molly Waldron', ['exec_title', 'is_primary_contact']],
    ]);
    expect(unchanged).toHaveLength(1);
  });
});
