import { describe, expect, it } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { go, renderAt, savedState } from './test-utils.jsx';
import { STORAGE_KEY } from '../state/store.jsx';

const NOT_FOUND = "We couldn't find that page";
const LIVE_CADENCE = 'Tuesdays · 6:30 PM · Fall and Spring semesters';
const NEW_CADENCE = 'Every Thursday · 6:00 PM · Alston 10';
const RETURN_NOTE = "Omar's title should be Events Chair.";

const SAMPLE_OFFICERS = [
  { name: 'Aaliyah Brooks', exec_title: 'President', ua_email: 'abrooks2@crimson.ua.edu', is_primary_contact: true },
  { name: 'Devin Cole', exec_title: 'Vice President', ua_email: 'dcole2@crimson.ua.edu', is_primary_contact: false },
  { name: 'Lena Park', exec_title: 'Treasurer', ua_email: 'lpark@crimson.ua.edu', is_primary_contact: false },
  { name: 'Omar Carter', exec_title: 'Events', ua_email: 'ocarter3@crimson.ua.edu', is_primary_contact: false },
  { name: 'Tess Nguyen', exec_title: 'Marketing Chair', ua_email: 'tnguyen9@crimson.ua.edu', is_primary_contact: false },
];

// The real AIMS roster with the top two officers swapped, one officer added,
// and the advisor dropped: two Changed, one Added, one Removed.
const MIXED_OFFICERS = [
  { name: 'Dorsa Taheri', exec_title: 'President', ua_email: 'dtaheri@crimson.ua.edu', is_primary_contact: true },
  { name: 'Jadyn Watkins', exec_title: 'Vice President', ua_email: 'jswatkins4@crimson.ua.edu', is_primary_contact: false },
  { name: 'Hannah Dillon', exec_title: 'Treasurer', ua_email: 'hdillon@crimson.ua.edu', is_primary_contact: false },
  { name: 'Taylor Muraski', exec_title: 'Secretary', ua_email: 'tlmuraski@crimson.ua.edu', is_primary_contact: false },
  { name: 'Devin Cole', exec_title: 'Events Chair', ua_email: 'dcole2@crimson.ua.edu', is_primary_contact: false },
];

// The live AIMS roster typed back in; the advisor's long title is fixed by hand.
const LIVE_ROSTER_PASTE = [
  'President Jadyn Watkins jswatkins4@crimson.ua.edu',
  'Vice President Dorsa Taheri dtaheri@crimson.ua.edu',
  'Treasurer Hannah Dillon hdillon@crimson.ua.edu',
  'Secretary Taylor Muraski tlmuraski@crimson.ua.edu',
  'Jeff Lucas jslucas@ua.edu',
].join('\n');

function submission(overrides = {}) {
  return {
    submission_id: 'us-aims',
    group_id: 'aims',
    source: 'Roster update (AI)',
    proposed_changes: { fields: {}, roster: { officers: SAMPLE_OFFICERS, added: [], removed: [], changed: [] } },
    pasted_roster_text: 'sample',
    ai_parsed_roster: [],
    submitted_by: 'Aaliyah Brooks',
    submitted_at: '2026-11-24',
    status: 'Pending',
    return_note: null,
    reviewed_by: null,
    reviewed_at: null,
    published_at: null,
    base_revision: 0,
    ...overrides,
  };
}

const cadenceSub = () =>
  submission({
    submission_id: 'us-cadence',
    source: 'Manual edit',
    proposed_changes: { fields: { meeting_cadence: NEW_CADENCE }, roster: null },
  });

function approvalCard(name = 'AIMS') {
  return screen.getByRole('article', { name });
}

async function switchRole(user, label) {
  await user.click(screen.getByRole('button', { name: /Viewing as:/ }));
  await user.click(screen.getByRole('button', { name: label }));
}

function officerNames() {
  return within(screen.getByRole('table', { name: 'Officers' }))
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0].textContent);
}

describe('Role guards', () => {
  it('only the Coordinator sees Manage; every Manage and staff-edit route is Not found for other roles', () => {
    for (const role of ['student', 'exec']) {
      for (const hash of ['#/manage', '#/manage/approvals', '#/manage/approvals/aims', '#/staff/mis-200-ta/edit']) {
        renderAt(hash, { role });
        expect(screen.getByRole('heading', { level: 1, name: NOT_FOUND }), `${hash} ${role}`).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Manage' })).not.toBeInTheDocument();
        cleanup();
      }
    }
    renderAt('#/get-involved', { role: 'coordinator' });
    expect(screen.getByRole('link', { name: 'Manage' })).toHaveAttribute('href', '#/manage');
  });

  it('Students and Execs see no staff Edit control', () => {
    for (const role of ['student', 'exec']) {
      renderAt('#/staff/mis-200-ta', { role });
      expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
      cleanup();
    }
  });
});

describe('Manage → Approvals (CAP-12)', () => {
  it('queue count: one AIMS Pending submission shows "Approvals (1)" with one card; Manage is current', () => {
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission()] } });
    expect(screen.getByRole('heading', { level: 1, name: 'Manage' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manage', current: 'page' })).toBeInTheDocument();
    const tabs = screen.getByRole('navigation', { name: 'Manage sections' });
    const tab = within(tabs).getByRole('link', { name: 'Approvals (1)' });
    expect(tab).toHaveAttribute('aria-current', 'page');
    // Content Health is the first (default) tab; Approvals is second.
    expect(within(tabs).getAllByRole('link').map((l) => l.textContent)).toEqual(['Content Health', 'Approvals (1)']);
    expect(screen.getAllByRole('article')).toHaveLength(1);

    const card = approvalCard();
    expect(within(card).getByText('Roster update (AI)')).toHaveClass('pill-category');
    expect(within(card).getByText(/Submitted by Aaliyah Brooks · Nov 24, 2026/)).toBeInTheDocument();
  });

  it('roster card lists only Changed / Added / Removed officers, each value labeled Current / Proposed', () => {
    const mixed = submission({ proposed_changes: { fields: {}, roster: { officers: MIXED_OFFICERS } } });
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [mixed] } });
    const card = approvalCard();
    const rows = within(within(card).getByRole('list', { name: 'Changes to AIMS' })).getAllByRole('listitem');
    const labels = rows.map((r) => r.querySelector('.change-label').textContent);
    expect(labels).toEqual(['Changed', 'Changed', 'Added', 'Removed']);
    for (const r of rows) {
      expect(r).toHaveTextContent(/Current: .*Proposed: /);
    }
    const removed = rows[3];
    expect(removed).toHaveTextContent('Current: Jeff Lucas · Advisor, MIS Undergraduate Coordinator · jslucas@ua.edu');
    expect(removed).toHaveTextContent('Proposed: —');
    const devin = rows.find((r) => r.textContent.includes('Devin Cole'));
    expect(devin).toHaveTextContent('Current: —');
    expect(devin).toHaveTextContent('Proposed: Devin Cole · Events Chair · dcole2@crimson.ua.edu');
    expect(rows[0]).toHaveTextContent('Current: Dorsa Taheri · Vice President');
    expect(rows[0]).toHaveTextContent('Proposed: Dorsa Taheri · President · primary contact');
    expect(rows[1]).toHaveTextContent('Current: Jadyn Watkins · President · primary contact');
    expect(rows[1]).toHaveTextContent('Proposed: Jadyn Watkins · Vice President');
    // Every email shown ends in ua.edu.
    const emails = card.textContent.match(/[\w.+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*?\.(edu|com|org|net)/g);
    expect(emails.length).toBeGreaterThan(0);
    for (const m of emails) expect(m).toMatch(/ua\.edu$/);
  });

  it('sample roster card: every sample officer is Added and every real AIMS officer Removed', () => {
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission()] } });
    const rows = within(within(approvalCard()).getByRole('list', { name: 'Changes to AIMS' })).getAllByRole('listitem');
    expect(rows.map((r) => r.querySelector('.change-label').textContent)).toEqual([
      ...Array(5).fill('Added'),
      ...Array(5).fill('Removed'),
    ]);
    expect(rows[5]).toHaveTextContent('Current: Jadyn Watkins · President · jswatkins4@crimson.ua.edu · primary contact');
  });

  it('approve roster: officers replaced, AIMS fresh for every role, toast, queue empty', async () => {
    const user = userEvent.setup();
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission()] } });
    await user.click(within(approvalCard()).getByRole('button', { name: 'Approve' }));

    expect(screen.getByRole('status')).toHaveTextContent('Published. AIMS now shows Updated Nov 2026.');
    expect(screen.getByRole('link', { name: 'Approvals', current: 'page' })).toBeInTheDocument();
    const empty = screen.getByText('Nothing waiting for approval.');
    expect(empty).toHaveFocus();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();

    const sub = savedState().updateSubmissions[0];
    expect(sub).toMatchObject({ status: 'Approved', reviewed_by: 'Dana Ellis', reviewed_at: '2026-11-25', published_at: '2026-11-25' });

    for (const role of ['Coordinator', 'Group Exec (AIMS)', 'Student']) {
      if (role !== 'Coordinator') await switchRole(user, role);
      go('#/groups/aims');
      expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
      expect(officerNames()).toEqual(['Aaliyah Brooks', 'Devin Cole', 'Lena Park', 'Omar Carter', 'Tess Nguyen']);
      expect(screen.queryByText('Jadyn Watkins')).not.toBeInTheDocument();
      expect(screen.queryByRole('region', { name: /Your update|Update status/ })).not.toBeInTheDocument();
      go('#/get-involved');
      expect(screen.getByRole('link', { name: 'AIMS, Updated Nov 2026' })).toBeInTheDocument();
    }
  });

  it('approve fields: live cadence updated, pill refreshed, submission Approved', async () => {
    const user = userEvent.setup();
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [cadenceSub()] } });
    const card = approvalCard();
    expect(within(card).getByText('Manual edit')).toBeInTheDocument();
    const [row] = within(card).getAllByRole('listitem');
    expect(row).toHaveTextContent('Meeting cadence');
    expect(row).toHaveTextContent(`Current: ${LIVE_CADENCE}`);
    expect(row).toHaveTextContent(`Proposed: ${NEW_CADENCE}`);
    await user.click(within(card).getByRole('button', { name: 'Approve' }));

    go('#/groups/aims');
    expect(screen.getByText(NEW_CADENCE)).toBeInTheDocument();
    expect(screen.queryByText(LIVE_CADENCE)).not.toBeInTheDocument();
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(savedState().updateSubmissions[0].status).toBe('Approved');
  });

  it('return: empty note blocks Send back; Cancel collapses with no change', async () => {
    const user = userEvent.setup();
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission()] } });
    const card = approvalCard();
    await user.click(within(card).getByRole('button', { name: 'Return' }));
    const note = within(card).getByLabelText('Note to AIMS (required)');
    expect(note).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(card).queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();

    await user.click(within(card).getByRole('button', { name: 'Send back' }));
    expect(note).toHaveFocus();
    expect(note).toHaveAttribute('aria-invalid', 'true');
    expect(note).toHaveAccessibleDescription('Add a note so the Exec knows what to fix.');
    expect(savedState().updateSubmissions[0].status).toBe('Pending');

    await user.type(note, 'draft');
    await user.click(within(card).getByRole('button', { name: 'Cancel' }));
    expect(within(card).queryByLabelText('Note to AIMS (required)')).not.toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Return' })).toHaveFocus();
    expect(savedState().updateSubmissions[0]).toMatchObject({ status: 'Pending', return_note: null });
  });

  it('return round trip: Returned with note, live unchanged, Exec banner, resubmit is Pending again', async () => {
    const user = userEvent.setup();
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission()] } });
    const card = approvalCard();
    await user.click(within(card).getByRole('button', { name: 'Return' }));
    await user.type(within(card).getByLabelText('Note to AIMS (required)'), RETURN_NOTE);
    await user.click(within(card).getByRole('button', { name: 'Send back' }));

    expect(screen.getByRole('status')).toHaveTextContent('Sent back to AIMS.');
    expect(screen.getByText('Nothing waiting for approval.')).toBeInTheDocument();
    expect(savedState().updateSubmissions[0]).toMatchObject({
      status: 'Returned',
      return_note: RETURN_NOTE,
      reviewed_by: 'Dana Ellis',
      published_at: null,
    });

    await switchRole(user, 'Student');
    go('#/groups/aims');
    expect(officerNames()[0]).toBe('Jadyn Watkins');
    expect(screen.getByText('Needs review · Updated Mar 2026')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Your update|Update status/ })).not.toBeInTheDocument();

    await switchRole(user, 'Group Exec (AIMS)');
    expect(screen.getByText(`Returned by Coordinator: “${RETURN_NOTE}”`)).toBeInTheDocument();
    go('#/groups/aims/edit');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });
    expect(savedState().updateSubmissions[0]).toMatchObject({ status: 'Pending', return_note: null });

    await switchRole(user, 'Coordinator');
    go('#/manage');
    expect(screen.getByRole('link', { name: 'Approvals (1)' })).toBeInTheDocument();
  });

  it('Review link: Coordinator banner on AIMS opens Approvals focused on the AIMS card', async () => {
    renderAt('#/groups/aims', {
      role: 'coordinator',
      session: {
        updateSubmissions: [
          submission({ submission_id: 'us-cmiss', group_id: 'cmiss', submitted_at: '2026-11-20', proposed_changes: { fields: { meeting_cadence: 'Mondays' }, roster: null }, source: 'Manual edit' }),
          submission(),
        ],
      },
    });
    const banner = screen.getByRole('region', { name: 'Update status' });
    expect(banner).toHaveTextContent('AIMS has an update waiting.');
    const review = within(banner).getByRole('link', { name: 'Review' });
    expect(review).toHaveAttribute('href', '#/manage/approvals/aims');

    go('#/manage/approvals/aims');
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 2, name: 'AIMS' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Approvals (2)', current: 'page' })).toBeInTheDocument();
  });

  it('Review link also focuses the card on a direct load', () => {
    renderAt('#/manage/approvals/aims', { role: 'coordinator', session: { updateSubmissions: [submission()] } });
    expect(screen.getByRole('heading', { level: 2, name: 'AIMS' })).toHaveFocus();
  });

  it('live changed: a direct Coordinator save while pending flags the card', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'coordinator', session: { updateSubmissions: [cadenceSub()] } });
    const join = screen.getByLabelText(/How to join/);
    await user.type(join, ' Bring a friend.');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    go('#/manage/approvals');
    expect(within(approvalCard()).getByText('The live entry changed after this was submitted.')).toBeInTheDocument();
  });

  it('live changed is measured from when the submission was created, and resubmits keep it', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'coordinator' });
    await user.type(screen.getByLabelText(/How to join/), ' Bring a friend.');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    await switchRole(user, 'Group Exec (AIMS)');
    go('#/groups/aims/edit');
    const cadence = screen.getByLabelText(/Meeting cadence/);
    await user.clear(cadence);
    await user.type(cadence, NEW_CADENCE);
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    await switchRole(user, 'Coordinator');
    go('#/manage/approvals');
    expect(screen.queryByText('The live entry changed after this was submitted.')).not.toBeInTheDocument();

    go('#/groups/aims/edit');
    await user.type(screen.getByLabelText(/Apply link/), '/join');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });
    go('#/manage/approvals');
    expect(within(approvalCard()).getByText('The live entry changed after this was submitted.')).toBeInTheDocument();

    // The Exec resubmitting keeps the original base, so the note stays.
    await switchRole(user, 'Group Exec (AIMS)');
    go('#/groups/aims/edit');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });
    await switchRole(user, 'Coordinator');
    go('#/manage/approvals');
    expect(within(approvalCard()).getByText('The live entry changed after this was submitted.')).toBeInTheDocument();
  });

  it('after approving one of two cards, focus moves to the remaining card heading', async () => {
    const user = userEvent.setup();
    const cmissSub = submission({
      submission_id: 'us-cmiss',
      group_id: 'cmiss',
      submitted_at: '2026-11-20',
      source: 'Manual edit',
      proposed_changes: { fields: { meeting_cadence: 'Mondays' }, roster: null },
    });
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission(), cmissSub] } });
    const [first] = screen.getAllByRole('article');
    expect(first).toHaveAccessibleName('CMISS');
    await user.click(within(first).getByRole('button', { name: 'Approve' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2, name: 'AIMS' })).toHaveFocus();
  });

  it('a card without later publishes shows no live-changed note', () => {
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [cadenceSub()] } });
    expect(screen.queryByText('The live entry changed after this was submitted.')).not.toBeInTheDocument();
  });

  it('keyboard: tab, then Return and Approve are reachable in reading order', async () => {
    const user = userEvent.setup();
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [cadenceSub()] } });
    screen.getByRole('heading', { level: 1, name: 'Manage' }).focus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Content Health' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Approvals (1)' })).toHaveFocus();
    await user.tab();
    const ret = screen.getByRole('button', { name: 'Return' });
    expect(ret).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Approve' })).toHaveFocus();
    await user.click(ret);
    expect(screen.getByLabelText('Note to AIMS (required)')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Send back' })).toHaveFocus();
  });
});

describe('Flow 3 → Flow 6 end to end', () => {
  it('Exec submits the sample roster; the Student sees new officers and a green pill only after approval', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims', { role: 'exec' });
    go('#/groups/aims/roster');
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    const title = screen.getByLabelText('Title, row 4');
    await user.clear(title);
    await user.type(title, 'Events Chair');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    // Before approval the Student still sees the old roster and amber pill.
    await switchRole(user, 'Student');
    expect(officerNames()[0]).toBe('Jadyn Watkins');
    expect(screen.getByText('Needs review · Updated Mar 2026')).toHaveClass('pill-stale');

    await switchRole(user, 'Coordinator');
    expect(screen.getByRole('region', { name: 'Update status' })).toHaveTextContent('AIMS has an update waiting.');
    await user.click(screen.getByRole('link', { name: 'Manage' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Manage' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Approvals (1)' }));
    const card = await screen.findByRole('article', { name: 'AIMS' });
    // The sample post shares no one with the real roster, so Omar Carter is Added
    // with the title fixed before submitting.
    const omar = within(card)
      .getAllByRole('listitem')
      .find((r) => r.textContent.includes('Omar Carter'));
    expect(omar.querySelector('.change-label')).toHaveTextContent('Added');
    expect(omar).toHaveTextContent('Proposed: Omar Carter · Events Chair · ocarter3@crimson.ua.edu');
    await user.click(within(card).getByRole('button', { name: 'Approve' }));
    expect(screen.getByText('Nothing waiting for approval.')).toBeInTheDocument();

    await switchRole(user, 'Student');
    go('#/groups/aims');
    expect(officerNames()).toEqual(['Aaliyah Brooks', 'Devin Cole', 'Lena Park', 'Omar Carter', 'Tess Nguyen']);
    expect(screen.getByRole('link', { name: 'dcole2@crimson.ua.edu' })).toHaveAttribute('href', 'mailto:dcole2@crimson.ua.edu');
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(screen.queryByText(/This info is from/)).not.toBeInTheDocument();
  });
});

describe('Coordinator direct edits (CAP-7, CAP-8)', () => {
  it('Coordinator sees Edit, Paste roster update, and pencils on every group', () => {
    renderAt('#/groups/cmiss', { role: 'coordinator' });
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '#/groups/cmiss/edit');
    expect(screen.getByRole('link', { name: 'Paste roster update' })).toHaveAttribute('href', '#/groups/cmiss/roster');
    go('#/get-involved');
    expect(screen.getByRole('link', { name: 'Edit AIMS' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit CMISS' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit MIS 200' })).toHaveAttribute('href', '#/staff/mis-200-ta/edit');
  });

  it('group Save publishes immediately with a fresh pill and no submission', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/women-in-tech/edit', { role: 'coordinator' });
    expect(screen.queryByText(/until the Coordinator approves/)).not.toBeInTheDocument();
    const cadence = screen.getByLabelText(/Meeting cadence/);
    await user.clear(cadence);
    await user.type(cadence, 'First Monday · 6 PM · Alston 20');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('heading', { level: 1, name: /Women/ });

    const name = screen.getByRole('heading', { level: 1 }).textContent;
    expect(screen.getByRole('status')).toHaveTextContent(`Saved. ${name} now shows Updated Nov 2026.`);
    expect(screen.getByText('First Monday · 6 PM · Alston 20')).toBeInTheDocument();
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(savedState().updateSubmissions).toEqual([]);
    expect(savedState().published.groups['women-in-tech']).toMatchObject({ last_updated: '2026-11-25' });
  });

  it('group Save validates required fields and blocks no-change saves', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'coordinator' });
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('alert')).toHaveTextContent('No changes to save.');
    await user.clear(screen.getByLabelText(/^Description/));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByLabelText(/^Description/)).toHaveAccessibleDescription('Add a description.');
    expect(savedState().published.groups).toEqual({});
  });

  it('Exec with a pending edit switches to Coordinator on the edit page: the form shows the live value', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec', session: { updateSubmissions: [cadenceSub()] } });
    expect(screen.getByLabelText(/Meeting cadence/)).toHaveValue(NEW_CADENCE);
    await switchRole(user, 'Coordinator');
    expect(screen.getByLabelText(/Meeting cadence/)).toHaveValue(LIVE_CADENCE);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('Coordinator edit opens the live entry, not a pending Exec version', () => {
    renderAt('#/groups/aims/edit', { role: 'coordinator', session: { updateSubmissions: [cadenceSub()] } });
    expect(screen.getByLabelText(/Meeting cadence/)).toHaveValue(LIVE_CADENCE);
  });

  it('roster Publish roster publishes directly with no submission', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'coordinator' });
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    await user.click(screen.getByRole('button', { name: 'Publish roster' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    expect(screen.getByRole('status')).toHaveTextContent('Published. AIMS now shows Updated Nov 2026.');
    expect(officerNames()).toEqual(['Aaliyah Brooks', 'Devin Cole', 'Lena Park', 'Omar Carter', 'Tess Nguyen']);
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('roster publish keeps slice 2 validation (UA email, no changes)', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'coordinator' });
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    const email = screen.getByLabelText('UA email, row 3');
    await user.clear(email);
    await user.type(email, 'lena.park@gmail.com');
    await user.click(screen.getByRole('button', { name: 'Publish roster' }));
    expect(email).toHaveAccessibleDescription("Use the officer's UA email (ending in ua.edu).");
    expect(savedState().published.rosters).toEqual({});
    cleanup();
    window.sessionStorage.clear();

    renderAt('#/groups/aims/roster', { role: 'coordinator', session: { updateSubmissions: [cadenceSub()] } });
    await user.click(screen.getByLabelText('Officer list'));
    await user.paste(LIVE_ROSTER_PASTE);
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    const title = screen.getByLabelText('Title, row 5');
    await user.clear(title);
    await user.click(title);
    await user.paste('Advisor, MIS Undergraduate Coordinator');
    await user.click(screen.getByRole('button', { name: 'Publish roster' }));
    expect(screen.getByRole('alert')).toHaveTextContent('No changes to save.');
  });

  it('staff edit: Coordinator updates the MIS 200 interest link and Save publishes', async () => {
    const user = userEvent.setup();
    renderAt('#/staff/mis-200-ta', { role: 'coordinator' });
    const edit = screen.getByRole('link', { name: 'Edit' });
    expect(edit).toHaveAttribute('href', '#/staff/mis-200-ta/edit');
    go('#/staff/mis-200-ta/edit');
    expect(screen.getByRole('heading', { level: 1, name: 'Edit MIS 200' })).toBeInTheDocument();
    const steps = screen.getByLabelText(/How you're selected/);
    expect(steps.value.split('\n')).toHaveLength(3);
    const link = screen.getByLabelText(/Interest form link/);
    await user.clear(link);
    await user.type(link, 'https://forms.office.com/r/mis200-ta-2027');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('heading', { level: 1, name: /MIS 200/ });

    expect(screen.getByRole('status')).toHaveTextContent('Saved. MIS 200 now shows Updated Nov 2026.');
    expect(screen.getByRole('link', { name: /Open the interest form/ })).toHaveAttribute(
      'href',
      'https://forms.office.com/r/mis200-ta-2027',
    );
  });

  it('staff edit: selection steps one per line; required fields; no-change save blocked', async () => {
    const user = userEvent.setup();
    renderAt('#/staff/mis-330-staff/edit', { role: 'coordinator' });
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('alert')).toHaveTextContent('No changes to save.');

    const steps = screen.getByLabelText(/How you're selected/);
    const how = screen.getByLabelText(/How to show interest/);
    await user.clear(steps);
    await user.clear(how);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(steps).toHaveFocus();
    expect(steps).toHaveAttribute('aria-invalid', 'true');
    expect(how).toHaveAttribute('aria-invalid', 'true');
    expect(savedState().published.staffRoles).toEqual({});

    await user.type(steps, 'Do well in MIS 330.{Enter}{Enter}Interview with the Head of Student Staff.');
    await user.type(how, 'Email the instructor.');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('heading', { level: 1, name: /MIS 330/ });
    const list = screen.getByRole('heading', { name: "How you're selected" }).nextElementSibling;
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Do well in MIS 330.',
      'Interview with the Head of Student Staff.',
    ]);
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
  });
});

describe('Persistence', () => {
  it('published changes and queue state survive a reload; Reset demo data restores the seed', async () => {
    const user = userEvent.setup();
    const cmissSub = submission({
      submission_id: 'us-cmiss',
      group_id: 'cmiss',
      source: 'Manual edit',
      proposed_changes: { fields: { meeting_cadence: 'Mondays' }, roster: null },
    });
    renderAt('#/manage/approvals', { role: 'coordinator', session: { updateSubmissions: [submission(), cmissSub] } });
    // Approve AIMS only; the CMISS submission stays in the queue.
    await user.click(within(approvalCard('AIMS')).getByRole('button', { name: 'Approve' }));

    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    expect(JSON.parse(saved).published.rosters.aims).toHaveLength(5);
    // The overlay holds only what was published, never a full data snapshot.
    expect(JSON.parse(saved).published.groups).toEqual({ aims: expect.any(Object) });
    expect(JSON.parse(saved)).not.toHaveProperty('groups');
    cleanup();
    window.sessionStorage.setItem(STORAGE_KEY, saved);
    renderAt('#/manage');
    expect(screen.getByRole('link', { name: 'Approvals (1)' })).toBeInTheDocument();
    go('#/groups/aims');
    expect(officerNames()[0]).toBe('Aaliyah Brooks');
    expect(screen.getByText('Updated Nov 2026')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Viewing as:/ }));
    await user.click(screen.getByRole('button', { name: 'Reset demo data' }));
    expect(officerNames()[0]).toBe('Jadyn Watkins');
    expect(screen.getByText('Needs review · Updated Mar 2026')).toBeInTheDocument();
    expect(savedState().published.rosters).toEqual({});
    expect(savedState().updateSubmissions).toEqual([]);
  });
});

describe('Coordinator join inbox (deferred from slice 2)', () => {
  it("Mark added and Decline by the Coordinator record reviewed_by 'Dana Ellis'", async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/requests', { role: 'coordinator' });
    const row = (name) => screen.getByRole('heading', { level: 3, name }).closest('li');
    await user.click(within(row('Jamal Wright')).getByRole('button', { name: /^Mark added/ }));
    await user.click(within(row('Ben Ortiz')).getByRole('button', { name: /^Decline/ }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Decline' }));

    const byId = Object.fromEntries(savedState().joinRequests.map((r) => [r.request_id, r]));
    expect(byId['jr-seed-1']).toMatchObject({ status: 'Added to channel', reviewed_by: 'Dana Ellis', reviewed_at: '2026-11-25' });
    expect(byId['jr-seed-3']).toMatchObject({ status: 'Declined', reviewed_by: 'Dana Ellis', reviewed_at: '2026-11-25' });
  });
});
