import { describe, expect, it } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { go, renderAt, savedState } from './test-utils.jsx';
import { STORAGE_KEY } from '../state/store.jsx';

const SENT = 'Sent for approval. Students still see the current info until the Coordinator approves.';
const PENDING_BANNER = 'Your update is waiting for Coordinator approval. Students still see the current info.';
const LIVE_CADENCE = 'Tuesdays · 6:30 PM · Fall and Spring semesters';
const NEW_CADENCE = 'Every Thursday · 6:00 PM · Alston 10';

async function submitCadenceEdit(user) {
  const cadence = screen.getByLabelText(/Meeting cadence/);
  await user.clear(cadence);
  await user.type(cadence, NEW_CADENCE);
  await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
  await screen.findByRole('heading', { level: 1, name: 'AIMS' });
}

function openSubs() {
  return savedState().updateSubmissions.filter((s) => ['Pending', 'Returned'].includes(s.status));
}

describe('Exec controls on group detail', () => {
  it('own-group Exec sees Edit, Paste roster update, and Requests (3) in reading order', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims', { role: 'exec' });
    const edit = screen.getByRole('link', { name: 'Edit' });
    const roster = screen.getByRole('link', { name: 'Paste roster update' });
    const requests = screen.getByRole('link', { name: 'Requests (3)' });
    expect(edit).toHaveAttribute('href', '#/groups/aims/edit');
    expect(roster).toHaveAttribute('href', '#/groups/aims/roster');

    screen.getByRole('heading', { level: 1, name: 'AIMS' }).focus();
    await user.tab();
    expect(edit).toHaveFocus();
    await user.tab();
    expect(roster).toHaveFocus();
    await user.tab();
    expect(requests).toHaveFocus();
  });

  it('Exec on a group other than AIMS sees no Exec controls', () => {
    renderAt('#/groups/cmiss', { role: 'exec' });
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Paste roster update' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Requests/ })).not.toBeInTheDocument();
    go('#/get-involved');
    expect(screen.getAllByRole('link', { name: /^Edit / })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Edit AIMS' })).toHaveAttribute('href', '#/groups/aims/edit');
  });

  it('Edit and Roster pages need an edit role (Student and other-group Exec get Not found)', () => {
    for (const [hash, role] of [
      ['#/groups/aims/edit', 'student'],
      ['#/groups/aims/roster', 'student'],
      ['#/groups/cmiss/edit', 'exec'],
      ['#/groups/cmiss/roster', 'exec'],
    ]) {
      renderAt(hash, { role });
      expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" }), `${hash} ${role}`).toBeInTheDocument();
      cleanup();
    }
  });
});

describe('Edit group (CAP-7, Exec path)', () => {
  it('submit for approval: toast, pending banner, live entry unchanged', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    expect(screen.getByRole('heading', { level: 1, name: 'Edit AIMS' })).toBeInTheDocument();
    for (const label of [/Group name/, /Description/, /Who it's for/, /Meeting cadence/, /How to join/, /Apply link/, /Channel access note/]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    await submitCadenceEdit(user);

    expect(screen.getByRole('status')).toHaveTextContent(SENT);
    expect(screen.getByText(PENDING_BANNER)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View submission' })).toHaveAttribute('href', '#/groups/aims/edit');
    expect(screen.getByText(LIVE_CADENCE)).toBeInTheDocument();
    expect(screen.queryByText(NEW_CADENCE)).not.toBeInTheDocument();
    expect(screen.getByText('Needs review · Updated Mar 2026')).toBeInTheDocument();

    const [sub] = savedState().updateSubmissions;
    expect(sub).toMatchObject({
      group_id: 'aims',
      source: 'Manual edit',
      status: 'Pending',
      submitted_by: 'Aaliyah Brooks',
      submitted_at: '2026-11-25',
      proposed_changes: { fields: { meeting_cadence: NEW_CADENCE }, roster: null },
    });
  });

  it('validation: missing required fields show inline errors and nothing is saved', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    await user.clear(screen.getByLabelText(/Group name/));
    await user.clear(screen.getByLabelText(/^Description/));
    await user.clear(screen.getByLabelText(/How to join/));
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));

    const name = screen.getByLabelText(/Group name/);
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Add the group name.');
    expect(screen.getByLabelText(/^Description/)).toHaveAccessibleDescription('Add a description.');
    expect(screen.getByLabelText(/How to join/)).toHaveAccessibleDescription('Add how to join.');
    expect(screen.getByRole('heading', { level: 1, name: 'Edit AIMS' })).toBeInTheDocument();
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('no changes: blocks the submit with "No changes to submit." and saves nothing', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    expect(screen.getByRole('alert')).toHaveTextContent('No changes to submit.');
    expect(screen.getByRole('heading', { level: 1, name: 'Edit AIMS' })).toBeInTheDocument();
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('Cancel discards changes and returns to the detail page', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    await user.type(screen.getByLabelText(/Meeting cadence/), ' (changed)');
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '#/groups/aims');
    go('#/groups/aims');
    expect(screen.queryByText(PENDING_BANNER)).not.toBeInTheDocument();
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('edit while pending: the form shows the pending version and resubmitting replaces it', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    await submitCadenceEdit(user);
    const firstId = savedState().updateSubmissions[0].submission_id;

    go('#/groups/aims/edit');
    expect(screen.getByLabelText(/Meeting cadence/)).toHaveValue(NEW_CADENCE);
    const join = screen.getByLabelText(/How to join/);
    await user.type(join, ' Bring a friend.');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    const subs = savedState().updateSubmissions;
    expect(subs).toHaveLength(1);
    expect(subs[0].submission_id).toBe(firstId);
    expect(Object.keys(subs[0].proposed_changes.fields).sort()).toEqual(['how_to_join', 'meeting_cadence']);
  });
});

describe('Roster update (CAP-8, Exec path)', () => {
  it('empty paste disables Read roster; the sample post fills the box', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    expect(screen.getByRole('heading', { level: 1, name: 'Roster update' })).toBeInTheDocument();
    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(crumbs).getByText('Roster update')).toHaveAttribute('aria-current', 'page');
    const read = screen.getByRole('button', { name: 'Read roster' });
    expect(read).toBeDisabled();
    await user.type(screen.getByLabelText('Officer list'), '   ');
    expect(read).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    expect(screen.getByLabelText('Officer list').value).toMatch(/congrats everyone!!/);
    expect(read).toBeEnabled();
  });

  it('parse: editable table with primary radio, chatter line listed as unreadable', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));

    expect(screen.getByText(/Here's what we read from your paste\. Check it before you submit\./)).toBeInTheDocument();
    expect(screen.getByText('Read by AI')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Parsed officers (5)' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Parsed officers (5)' });
    expect(within(table).getAllByRole('row')).toHaveLength(6);
    expect(screen.getByLabelText('Name, row 1')).toHaveValue('Aaliyah Brooks');
    expect(screen.getByLabelText('Title, row 4')).toHaveValue('Events');
    expect(screen.getByLabelText('UA email, row 2')).toHaveValue('dcole2@crimson.ua.edu');
    expect(screen.getByRole('radio', { name: 'Primary contact, row 1' })).toBeChecked();
    expect(screen.getAllByRole('radio').filter((r) => r.checked)).toHaveLength(1);
    expect(screen.getByText("We couldn't read these lines. Add them by hand or skip them.")).toBeInTheDocument();
    expect(screen.getByText('“congrats everyone!!”')).toBeInTheDocument();
  });

  it('zero rows: says so, shows an empty table, and officers can be added by hand', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.type(screen.getByLabelText('Officer list'), 'congrats everyone!!');
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    expect(
      screen.getByText("We couldn't find any officers in that text. Check the paste or add officers by hand."),
    ).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Add officer' }));
    expect(screen.getByLabelText('Name, row 1')).toHaveFocus();
  });

  it('submit: fixes a title, sends source "Roster update (AI)", keeps live officers, shows banner', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    const title = screen.getByLabelText('Title, row 4');
    await user.clear(title);
    await user.type(title, 'Events Chair');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    expect(screen.getByRole('status')).toHaveTextContent(SENT);
    expect(screen.getByText(PENDING_BANNER)).toBeInTheDocument();
    // Live roster is unchanged: Jadyn Watkins is still the primary contact.
    const rows = within(screen.getByRole('table', { name: 'Officers' })).getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Jadyn Watkins');
    expect(rows[0]).toHaveTextContent('primary contact');
    expect(screen.queryByText('Devin Cole')).not.toBeInTheDocument();

    const [sub] = savedState().updateSubmissions;
    expect(sub.source).toBe('Roster update (AI)');
    expect(sub.status).toBe('Pending');
    expect(sub.pasted_roster_text).toMatch(/congrats everyone!!/);
    expect(sub.ai_parsed_roster).toHaveLength(5);
    expect(sub.ai_parsed_roster[3].exec_title).toBe('Events');
    const { officers, added, removed, changed } = sub.proposed_changes.roster;
    expect(officers[3]).toMatchObject({ name: 'Omar Carter', exec_title: 'Events Chair' });
    // The sample post shares no one with the real AIMS roster.
    expect(added.map((o) => o.name)).toEqual(['Aaliyah Brooks', 'Devin Cole', 'Lena Park', 'Omar Carter', 'Tess Nguyen']);
    expect(removed.map((o) => o.name)).toEqual(['Jadyn Watkins', 'Dorsa Taheri', 'Hannah Dillon', 'Taylor Muraski', 'Jeff Lucas']);
    expect(changed).toEqual([]);
  });

  it('roster replaces only the officers part of an open edit submission', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    await submitCadenceEdit(user);
    go('#/groups/aims/roster');
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    const subs = savedState().updateSubmissions;
    expect(subs).toHaveLength(1);
    expect(subs[0].source).toBe('Roster update (AI)');
    expect(subs[0].proposed_changes.fields).toEqual({ meeting_cadence: NEW_CADENCE });
    expect(subs[0].proposed_changes.roster.officers).toHaveLength(5);
  });

  it('validation: a non-UA email and a missing primary contact block the submit', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    const email = screen.getByLabelText('UA email, row 3');
    await user.clear(email);
    await user.type(email, 'lena.park@gmail.com');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));

    expect(email).toHaveFocus();
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription("Use the officer's UA email (ending in ua.edu).");
    expect(savedState().updateSubmissions).toEqual([]);

    await user.clear(email);
    await user.type(email, 'lpark@crimson.ua.edu');
    await user.click(screen.getByRole('button', { name: 'Remove row 1' })); // the primary contact
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a primary contact.');
    const group = screen.getByRole('radiogroup', { name: 'Primary contact' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Choose a primary contact.');
    expect(savedState().updateSubmissions).toEqual([]);

    await user.click(screen.getByRole('radio', { name: 'Primary contact, row 1' }));
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });
    expect(savedState().updateSubmissions).toHaveLength(1);
  });

  it('no changes: the live roster pasted back blocks the submit with "No changes to submit."', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.click(screen.getByLabelText('Officer list'));
    await user.paste(
      [
        'President Jadyn Watkins jswatkins4@crimson.ua.edu',
        'Vice President Dorsa Taheri dtaheri@crimson.ua.edu',
        'Treasurer Hannah Dillon hdillon@crimson.ua.edu',
        'Secretary Taylor Muraski tlmuraski@crimson.ua.edu',
        'Jeff Lucas jslucas@ua.edu',
      ].join('\n'),
    );
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    expect(screen.getByRole('heading', { name: 'Parsed officers (5)' })).toBeInTheDocument();
    // The advisor's long title is typed in by hand.
    const title = screen.getByLabelText('Title, row 5');
    await user.clear(title);
    await user.click(title);
    await user.paste('Advisor, MIS Undergraduate Coordinator');
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    expect(screen.getByRole('alert')).toHaveTextContent('No changes to submit.');
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('validation: a blank officer name blocks the submit', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.click(screen.getByRole('button', { name: 'Use sample officer post' }));
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    const name = screen.getByLabelText('Name, row 2');
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription("Add the officer's name.");
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('validation: zero officers blocks the submit, tied to the primary-contact group', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.type(screen.getByLabelText('Officer list'), 'congrats everyone!!');
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Add at least one officer.');
    const group = screen.getByRole('radiogroup', { name: 'Primary contact' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Add at least one officer.');
    expect(savedState().updateSubmissions).toEqual([]);
  });

  it('Back returns to step 1 with the paste kept', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/roster', { role: 'exec' });
    await user.type(screen.getByLabelText('Officer list'), 'VP: Devin Cole dcole2@crimson.ua.edu');
    await user.click(screen.getByRole('button', { name: 'Read roster' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Officer list')).toHaveValue('VP: Devin Cole dcole2@crimson.ua.edu');
  });
});

describe('Returned submission and student view', () => {
  const returned = {
    submission_id: 'us-test',
    group_id: 'aims',
    source: 'Roster update (AI)',
    proposed_changes: {
      fields: { meeting_cadence: NEW_CADENCE },
      roster: {
        officers: [{ name: 'Omar Carter', exec_title: 'Events', ua_email: 'ocarter3@crimson.ua.edu', is_primary_contact: true }],
        added: [],
        removed: [],
        changed: [],
      },
    },
    pasted_roster_text: 'Events: Omar Carter ocarter3@crimson.ua.edu',
    ai_parsed_roster: [],
    submitted_by: 'Aaliyah Brooks',
    submitted_at: '2026-11-24',
    status: 'Returned',
    return_note: "Omar's title should be Events Chair.",
    reviewed_by: 'Dana Ellis',
    reviewed_at: '2026-11-25',
    published_at: null,
  };

  it('Exec sees the Returned banner with Edit and resubmit; resubmitting makes it Pending', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims', { role: 'exec', session: { updateSubmissions: [returned] } });
    expect(screen.getByText('Returned by Coordinator: “Omar\'s title should be Events Chair.”')).toBeInTheDocument();
    expect(screen.queryByText(PENDING_BANNER)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit and resubmit' })).toHaveAttribute('href', '#/groups/aims/edit');

    go('#/groups/aims/edit');
    expect(screen.getByLabelText(/Meeting cadence/)).toHaveValue(NEW_CADENCE);
    expect(screen.getByText(/also includes your roster update \(1 officers\)/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Submit for approval' }));
    await screen.findByRole('heading', { level: 1, name: 'AIMS' });

    expect(screen.getByText(PENDING_BANNER)).toBeInTheDocument();
    const subs = savedState().updateSubmissions;
    expect(subs).toHaveLength(1);
    expect(subs[0]).toMatchObject({ submission_id: 'us-test', status: 'Pending', return_note: null, source: 'Roster update (AI)' });
    expect(subs[0].proposed_changes.roster.officers).toHaveLength(1);
  });

  it('Student viewing AIMS after an Exec submission sees the last approved content with no banner, buttons, or pencil', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/edit', { role: 'exec' });
    await submitCadenceEdit(user);
    expect(screen.getByText(PENDING_BANNER)).toBeInTheDocument();

    // Switch to Student on the same page.
    await user.click(screen.getByRole('button', { name: /Viewing as:/ }));
    await user.click(screen.getByRole('button', { name: 'Student' }));
    expect(screen.queryByText(PENDING_BANNER)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Your update' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Paste roster update' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Requests/ })).not.toBeInTheDocument();
    expect(screen.getByText(LIVE_CADENCE)).toBeInTheDocument();
    expect(screen.queryByText(NEW_CADENCE)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Request to join' })).toBeInTheDocument();

    go('#/get-involved');
    expect(screen.queryByRole('link', { name: /^Edit / })).not.toBeInTheDocument();

    // Also after a reload with the submission still in the session.
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    cleanup();
    window.sessionStorage.setItem(STORAGE_KEY, saved);
    renderAt('#/groups/aims');
    expect(screen.queryByRole('region', { name: 'Your update' })).not.toBeInTheDocument();
    expect(screen.getByText(LIVE_CADENCE)).toBeInTheDocument();
  });

  it("Coordinator never sees the Exec's own banner; a Returned submission shows its note without Exec links", () => {
    renderAt('#/groups/aims', { role: 'coordinator', session: { updateSubmissions: [returned] } });
    expect(screen.queryByRole('region', { name: 'Your update' })).not.toBeInTheDocument();
    const banner = screen.getByRole('region', { name: 'Update status' });
    expect(banner).toHaveTextContent(`Returned to AIMS: waiting on the Exec. “${returned.return_note}”`);
    expect(within(banner).queryByRole('link')).not.toBeInTheDocument();
  });
});
