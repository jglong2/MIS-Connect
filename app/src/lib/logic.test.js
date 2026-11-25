import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatMonthYear,
  freshness,
  groupFreshness,
  isUaEmail,
  officersFor,
  semesterOf,
  staffRoleFreshness,
} from './logic.js';
import { DEMO_TODAY, groups, groupRoster, people, PROGRAM_OFFICE, DEMO_USERS, staffRoles } from '../data/seed.js';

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

  it('stale: Women in Tech, updated Sep 2025', () => {
    const wit = groups.find((g) => g.group_id === 'women-in-tech');
    expect(groupFreshness(wit, DEMO_TODAY)).toEqual({
      state: 'stale',
      label: 'Needs review · Updated Sep 2025',
      month: 'Sep 2025',
    });
  });

  it('info pending: ColorStack has status Info Pending', () => {
    const cs = groups.find((g) => g.group_id === 'colorstack');
    expect(groupFreshness(cs, DEMO_TODAY)).toMatchObject({ state: 'pending', label: 'Info pending' });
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

  it('staff roles: MIS 200 fresh, MIS 330 stale (Jan 2025), MIS 340 pending', () => {
    const byId = Object.fromEntries(staffRoles.map((r) => [r.staff_role_id, staffRoleFreshness(r, DEMO_TODAY)]));
    expect(byId['mis-200-ta'].label).toBe('Updated Nov 2026');
    expect(byId['mis-330-staff'].label).toBe('Needs review · Updated Jan 2025');
    expect(byId['mis-340-staff'].state).toBe('pending');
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
    const wit = officersFor('women-in-tech', groupRoster, people);
    expect(wit[0].person.name).toBe('Rachel Collins');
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

  it('has six groups and exactly one primary contact for every group with officers', () => {
    expect(groups).toHaveLength(6);
    for (const g of groups) {
      const officers = officersFor(g.group_id, groupRoster, people);
      if (officers.length) expect(officers.filter((o) => o.is_primary_contact), g.name).toHaveLength(1);
    }
  });

  it('has four staff roles', () => {
    expect(staffRoles).toHaveLength(4);
  });
});
