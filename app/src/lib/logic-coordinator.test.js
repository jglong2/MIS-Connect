import { describe, expect, it } from 'vitest';
import {
  applyPublished,
  canEditGroup,
  emptyPublished,
  groupFreshness,
  normalizePublished,
  officersFor,
  pendingSubmissions,
  publishGroupChange,
  publishStaffChange,
  revisionOf,
  staffDiff,
  staffRoleFreshness,
  stepsFromText,
  submissionChanges,
} from './logic.js';
import { createSeed, DEMO_TODAY, ROLES } from '../data/seed.js';

const [student, exec, coordinator] = ROLES;

describe('Coordinator helpers (slice 3a)', () => {
  it('canEditGroup: own Exec or the Coordinator only', () => {
    expect(canEditGroup(exec, 'aims')).toBe(true);
    expect(canEditGroup(exec, 'cmiss')).toBe(false);
    expect(canEditGroup(coordinator, 'cmiss')).toBe(true);
    expect(canEditGroup(student, 'aims')).toBe(false);
    expect(canEditGroup(null, 'aims')).toBe(false);
  });

  it('pendingSubmissions: Pending only, oldest first', () => {
    const subs = [
      { submission_id: 'b', status: 'Pending', submitted_at: '2026-11-24' },
      { submission_id: 'a', status: 'Pending', submitted_at: '2026-11-20' },
      { submission_id: 'r', status: 'Returned', submitted_at: '2026-11-19' },
      { submission_id: 'x', status: 'Approved', submitted_at: '2026-11-18' },
    ];
    expect(pendingSubmissions(subs).map((s) => s.submission_id)).toEqual(['a', 'b']);
    expect(pendingSubmissions(undefined)).toEqual([]);
  });

  it('stepsFromText and staffDiff: one step per line, blanks dropped', () => {
    expect(stepsFromText(' One \n\n Two\r\n')).toEqual(['One', 'Two']);
    const role = createSeed().staffRoles[0];
    const same = { selection_process: role.selection_process.join('\n'), how_to_apply: role.how_to_apply, interest_link: role.interest_link };
    expect(staffDiff(role, same)).toEqual([]);
    expect(staffDiff(role, { ...same, interest_link: ' https://x.ua.edu ' }).map((c) => c.field)).toEqual(['interest_link']);
    expect(staffDiff(role, { ...same, selection_process: 'Only step' })[0].proposed).toEqual(['Only step']);
  });

  it('normalizePublished tolerates junk from storage', () => {
    expect(normalizePublished(null)).toEqual(emptyPublished());
    expect(normalizePublished({ groups: [], rosters: 'x', revisions: { aims: 2 } })).toEqual({ ...emptyPublished(), revisions: { aims: 2 } });
  });

  it('publishGroupChange: fields refresh last_updated and the pill; overlay holds only changes', () => {
    const seed = createSeed();
    const p = publishGroupChange(emptyPublished(), seed, 'aims', { fields: { meeting_cadence: 'Thursdays' } }, DEMO_TODAY);
    expect(p.groups).toEqual({ aims: { meeting_cadence: 'Thursdays', last_updated: DEMO_TODAY, status: 'Published' } });
    expect(p.rosters).toEqual({});
    expect(revisionOf(p, 'aims')).toBe(1);
    const live = applyPublished(seed, p);
    const aims = live.groups.find((g) => g.group_id === 'aims');
    expect(aims.meeting_cadence).toBe('Thursdays');
    expect(aims.description).toBe(seed.groups[0].description);
    expect(groupFreshness(aims, DEMO_TODAY).label).toBe('Updated Nov 2026');
  });

  it('publishGroupChange: roster replaces officers, reuses people by email, adds new UA people', () => {
    const seed = createSeed();
    const officers = [
      { name: 'Jadyn Watkins', exec_title: 'President', ua_email: 'JSWatkins4@crimson.ua.edu', is_primary_contact: true },
      { name: 'Devin Cole', exec_title: 'Vice President', ua_email: 'dcole2@crimson.ua.edu', is_primary_contact: false },
    ];
    const p = publishGroupChange(emptyPublished(), seed, 'aims', { officers }, DEMO_TODAY);
    expect(Object.keys(p.people)).toEqual(['p-dcole2']);
    expect(p.rosters.aims).toEqual([
      { person_id: 'p-jwatkins', exec_title: 'President', term_semester: 'Fall 2026', is_primary_contact: true },
      { person_id: 'p-dcole2', exec_title: 'Vice President', term_semester: 'Fall 2026', is_primary_contact: false },
    ]);
    const live = applyPublished(seed, p);
    const names = officersFor('aims', live.groupRoster, live.people).map((o) => o.person.name);
    expect(names).toEqual(['Jadyn Watkins', 'Devin Cole']);
    // Other groups keep their seed roster.
    expect(officersFor('cmiss', live.groupRoster, live.people)).toHaveLength(5);
    for (const person of live.people) expect(person.ua_email).toMatch(/ua\.edu$/);
  });

  it('applyPublished lays the overlay over a fresh seed, so seed edits still show', () => {
    const p = publishGroupChange(emptyPublished(), createSeed(), 'aims', { fields: { meeting_cadence: 'Thursdays' } }, DEMO_TODAY);
    const edited = createSeed();
    edited.groups[0].description = 'Edited in seed.js';
    const aims = applyPublished(edited, p).groups[0];
    expect(aims.description).toBe('Edited in seed.js');
    expect(aims.meeting_cadence).toBe('Thursdays');
  });

  it('publishStaffChange refreshes last_updated; an Info pending role becomes Fresh', () => {
    const seed = createSeed();
    const fields = { selection_process: ['Step one.'], how_to_apply: 'Email the instructor.', interest_link: '' };
    const p = publishStaffChange(emptyPublished(), seed, 'mis-405-staff', fields, DEMO_TODAY);
    const role = applyPublished(seed, p).staffRoles.find((r) => r.staff_role_id === 'mis-405-staff');
    expect(role.last_updated).toBe(DEMO_TODAY);
    expect(role.selection_summary).toBe('Step one.');
    expect(staffRoleFreshness(role, DEMO_TODAY).label).toBe('Updated Nov 2026');
  });

  it('submissionChanges: only fields that still differ, roster diffed against live', () => {
    const seed = createSeed();
    const sub = {
      group_id: 'aims',
      proposed_changes: {
        fields: { meeting_cadence: 'Thursdays', name: 'AIMS' },
        roster: { officers: [{ name: 'Jadyn Watkins', exec_title: 'President', ua_email: 'jswatkins4@crimson.ua.edu', is_primary_contact: true }] },
      },
    };
    const { fields, roster } = submissionChanges(sub, seed);
    expect(fields.map((f) => f.field)).toEqual(['meeting_cadence']);
    expect(roster.removed.map((o) => o.name)).toEqual(['Dorsa Taheri', 'Hannah Dillon', 'Taylor Muraski', 'Jeff Lucas']);
    expect(roster.unchanged.map((o) => o.name)).toEqual(['Jadyn Watkins']);
    expect(submissionChanges({ ...sub, proposed_changes: { fields: {}, roster: null } }, seed)).toEqual({ fields: [], roster: null });
  });

  it('publishing description and how to join makes an Info pending group Published and Fresh', () => {
    const seed = createSeed();
    const fields = { description: 'A community for technologists.', how_to_join: 'Send a join request.' };
    const p = publishGroupChange(emptyPublished(), seed, 'colorstack', { fields }, DEMO_TODAY);
    const group = applyPublished(seed, p).groups.find((g) => g.group_id === 'colorstack');
    expect(group.status).toBe('Published');
    expect(groupFreshness(group, DEMO_TODAY).label).toBe('Updated Nov 2026');
  });

  it('publishing a known email under a new name updates the name officersFor shows', () => {
    const seed = createSeed();
    const officers = [{ name: 'Jay Watkins', exec_title: 'President', ua_email: 'jswatkins4@crimson.ua.edu', is_primary_contact: true }];
    const p = publishGroupChange(emptyPublished(), seed, 'aims', { officers }, DEMO_TODAY);
    expect(Object.keys(p.people)).toEqual(['p-jwatkins']);
    const live = applyPublished(seed, p);
    expect(officersFor('aims', live.groupRoster, live.people).map((o) => o.person.name)).toEqual(['Jay Watkins']);
  });

  it('editing steps on a role that already has a summary regenerates the summary', () => {
    const seed = createSeed();
    const fields = { selection_process: ['Finish MIS 200 with an A.', 'Interview.'], how_to_apply: 'x', interest_link: '' };
    const p = publishStaffChange(emptyPublished(), seed, 'mis-200-ta', fields, DEMO_TODAY);
    expect(p.staffRoles['mis-200-ta'].selection_summary).toBe('Finish MIS 200 with an A. Interview.');
    // Unchanged steps leave the existing summary alone.
    const same = { ...fields, selection_process: seed.staffRoles[0].selection_process };
    const kept = publishStaffChange(emptyPublished(), seed, 'mis-200-ta', same, DEMO_TODAY).staffRoles['mis-200-ta'];
    expect(kept).not.toHaveProperty('selection_summary');
    // A staff edit never touches the lead TAs.
    expect(p.staffRoles['mis-200-ta']).not.toHaveProperty('lead_person_ids');
    const role = applyPublished(seed, p).staffRoles.find((r) => r.staff_role_id === 'mis-200-ta');
    expect(role.lead_person_ids).toEqual(['p-lsmith', 'p-crandall']);
  });
});
