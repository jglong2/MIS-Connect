import { describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { go, pendingGroupSession, renderAt, savedState } from './test-utils.jsx';
import { STORAGE_KEY } from '../state/store.jsx';

const NOT_FOUND = "We couldn't find that page";
const SENT = 'Request sent · due Dec 9, 2026';
const EMAIL_ERROR = 'Use a UA email (ending in ua.edu).';

const table = () => screen.getByRole('table', { name: 'Every group and staff role' });
const healthRow = (name) => within(table()).getByRole('rowheader', { name }).closest('tr');
const draftButton = () => screen.getByRole('button', { name: 'Draft refresh requests' });
const draftCard = (name) => screen.getByRole('heading', { level: 2, name: new RegExp(`^${name} →`) }).closest('li');

// Rows checked by default (stale or pending, no request at the follow-up limit),
// in table order, and their draft card headings (entry → contact).
const SELECTED = [
  'AIMS',
  'Women in Technology',
  'MIS 321 Student Staff',
  'MIS 405 Student Staff',
  'MIS 430 Student Staff',
];
const ALL_CARDS = [
  'AIMS → Jadyn Watkins',
  'Women in Technology → Diya Patel',
  'MIS 321 Student Staff → Molly Waldron',
  'MIS 405 Student Staff → no contact on file',
  'MIS 430 Student Staff → Jykia Miller',
];

const cadenceSub = {
  submission_id: 'us-aims',
  group_id: 'aims',
  source: 'Manual edit',
  proposed_changes: { fields: { meeting_cadence: 'Every Thursday · 6:00 PM · Alston 10' }, roster: null },
  pasted_roster_text: null,
  ai_parsed_roster: null,
  submitted_by: 'Aaliyah Brooks',
  submitted_at: '2026-11-24',
  status: 'Pending',
  return_note: null,
  reviewed_by: null,
  reviewed_at: null,
  published_at: null,
  base_revision: 0,
};

describe('Role guards', () => {
  it('Content Health and refresh drafts are Not found for Students and Execs', () => {
    for (const role of ['student', 'exec']) {
      for (const hash of ['#/manage', '#/manage/content-health', '#/manage/refresh']) {
        renderAt(hash, { role });
        expect(screen.getByRole('heading', { level: 1, name: NOT_FOUND }), `${hash} ${role}`).toBeInTheDocument();
        expect(screen.queryByText(/Drafted by AI/)).not.toBeInTheDocument();
        cleanup();
      }
    }
  });
});

describe('Manage → Content Health (CAP-9)', () => {
  it('is the default tab; Approvals (n) is second', () => {
    renderAt('#/manage', { role: 'coordinator', session: { updateSubmissions: [cadenceSub] } });
    const tabs = within(screen.getByRole('navigation', { name: 'Manage sections' })).getAllByRole('link');
    expect(tabs.map((t) => t.textContent)).toEqual(['Content Health', 'Approvals (1)']);
    expect(tabs[0]).toHaveAttribute('aria-current', 'page');
    expect(tabs[1]).not.toHaveAttribute('aria-current');
    cleanup();
    renderAt('#/manage/content-health', { role: 'coordinator' });
    expect(screen.getByRole('link', { name: 'Content Health' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Approvals' })).toHaveAttribute('href', '#/manage/approvals');
  });

  it('summary tiles and line count up to date, needs review, and info pending entries', () => {
    renderAt('#/manage', { role: 'coordinator' });
    expect(
      screen.getByText('2 groups and 1 staff role need review. 3 staff roles are info pending.'),
    ).toBeInTheDocument();
    const tiles = within(screen.getByRole('list', { name: 'Summary' })).getAllByRole('listitem');
    expect(tiles.map((t) => t.textContent)).toEqual(['Up to date6', 'Needs review3', 'Info pending3']);
    // Every group and staff role, each with a freshness pill as text.
    expect(within(table()).getAllByRole('row')).toHaveLength(13); // header + 12 entries
    expect(within(healthRow('AIMS')).getByText('Needs review · Updated Mar 2026')).toHaveClass('pill-stale');
    expect(within(healthRow('ColorStack')).getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(within(healthRow('ColorStack')).getByText('Jaimee Douglas')).toBeInTheDocument();
    expect(within(healthRow('MIS 321 Student Staff')).getByText('Info pending')).toHaveClass('pill-pending');
    expect(within(healthRow('MIS 405 Student Staff')).getByText('No contact on file')).toBeInTheDocument();
    // A staff role's contact is its first lead TA.
    expect(within(healthRow('MIS 330 Student Staff')).getByText('Colin Bruyns')).toBeInTheDocument();
    expect(within(healthRow('MIS 430 Student Staff')).getByText('Jykia Miller')).toBeInTheDocument();
  });

  it('stale and pending rows start checked; fresh rows have no checkbox', () => {
    renderAt('#/manage', { role: 'coordinator' });
    expect(within(healthRow('MIS Ambassadors')).queryByRole('checkbox')).not.toBeInTheDocument();
    expect(within(healthRow('AIMS')).getByRole('checkbox', { name: 'Send a refresh request to AIMS' })).toBeChecked();
    expect(within(healthRow('ColorStack')).queryByRole('checkbox')).not.toBeInTheDocument();
    for (const name of ['MIS 321 Student Staff', 'MIS 405 Student Staff', 'MIS 430 Student Staff']) {
      expect(within(healthRow(name)).getByRole('checkbox'), name).toBeChecked();
    }
    expect(within(healthRow('MIS 200 Teaching Assistant')).queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('an Info pending group is counted, starts checked, and is asked for its details', async () => {
    // No seeded group is Info pending, so a session overlay makes ColorStack one.
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator', session: pendingGroupSession('colorstack') });
    expect(
      screen.getByText('2 groups and 1 staff role need review. 1 group and 3 staff roles are info pending.'),
    ).toBeInTheDocument();
    const tiles = within(screen.getByRole('list', { name: 'Summary' })).getAllByRole('listitem');
    expect(tiles.map((t) => t.textContent)).toEqual(['Up to date5', 'Needs review3', 'Info pending4']);
    const row = healthRow('ColorStack');
    expect(within(row).getByText('Info pending')).toHaveClass('pill-pending');
    expect(within(row).getByText('Jaimee Douglas')).toBeInTheDocument();
    expect(within(row).getByRole('checkbox', { name: 'Send a refresh request to ColorStack' })).toBeChecked();

    await openDrafts(user);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'AIMS → Jadyn Watkins',
      'Women in Technology → Diya Patel',
      'ColorStack → Jaimee Douglas',
      'MIS 321 Student Staff → Molly Waldron',
      'MIS 405 Student Staff → no contact on file',
      'MIS 430 Student Staff → Jykia Miller',
    ]);
    const card = draftCard('ColorStack');
    expect(within(card).getByLabelText('To, ColorStack')).toHaveValue('jodouglas@crimson.ua.edu');
    const msg = within(card).getByLabelText('Message, ColorStack').value;
    expect(msg).toMatch(/^Hi Jaimee,/);
    expect(msg).toContain("We don't have any details for ColorStack yet.");
  });

  it('Overdue: seeded Women in Technology row is selectable for a follow-up', () => {
    renderAt('#/manage', { role: 'coordinator' });
    const row = healthRow('Women in Technology');
    expect(within(row).getByText('Overdue')).toHaveClass('pill-stale');
    const cb = within(row).getByRole('checkbox', { name: 'Send a follow-up to Women in Technology' });
    expect(cb).toBeEnabled();
    expect(cb).toBeChecked();
  });

  it('Follow-ups used: MIS 330 reads "Overdue · 2 of 2 follow-ups sent" with a disabled checkbox', () => {
    renderAt('#/manage', { role: 'coordinator' });
    const row = healthRow('MIS 330 Student Staff');
    expect(within(row).getByText('Overdue · 2 of 2 follow-ups sent')).toHaveClass('pill-pending');
    const cb = within(row).getByRole('checkbox', { name: 'MIS 330 Student Staff: 2 of 2 follow-ups sent' });
    expect(cb).toBeDisabled();
    expect(cb).not.toBeChecked();
  });

  it('All fresh: says so and disables Draft refresh requests', () => {
    const now = '2026-11-25';
    renderAt('#/manage', {
      role: 'coordinator',
      session: {
        published: {
          groups: {
            aims: { last_updated: now },
            'women-in-tech': { last_updated: now },
            colorstack: { description: 'Community.', how_to_join: 'Send a request.', status: 'Published', last_updated: now },
          },
          staffRoles: {
            'mis-330-staff': { last_updated: now },
            'mis-321-staff': { selection_process: ['Ask the lead TA.'], last_updated: now },
            'mis-405-staff': { selection_process: ['Ask the instructor.'], last_updated: now },
            'mis-430-staff': { selection_process: ['Ask the lead TAs.'], last_updated: now },
          },
        },
      },
    });
    expect(screen.getByText('Every group is up to date this semester.')).toBeInTheDocument();
    expect(draftButton()).toBeDisabled();
    expect(within(table()).queryAllByRole('checkbox')).toHaveLength(0);
    expect(within(screen.getByRole('list', { name: 'Summary' })).getAllByRole('listitem')[0]).toHaveTextContent('Up to date12');
  });

  it('nothing checked disables Draft refresh requests', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    for (const cb of within(table()).getAllByRole('checkbox').filter((c) => !c.disabled)) await user.click(cb);
    expect(draftButton()).toBeDisabled();
  });
});

describe('Flow 5: semester refresh end to end', () => {
  it('draft → edit → uncheck → fix the missing contact → Send 3 requests → rows show Request sent', async () => {
    const user = userEvent.setup();
    renderAt('#/get-involved', { role: 'coordinator' });
    await user.click(screen.getByRole('link', { name: 'Manage' }));
    await user.click(await screen.findByRole('button', { name: 'Draft refresh requests' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Refresh requests' })).toBeInTheDocument();
    const cards = screen.getAllByRole('heading', { level: 2 });
    expect(cards.map((h) => h.textContent)).toEqual(ALL_CARDS);
    expect(screen.getAllByText('Drafted by AI · edit before sending')).toHaveLength(5);

    // To = primary contact (group) or first lead TA (staff role); message prefilled.
    const aims = draftCard('AIMS');
    expect(within(aims).getByLabelText('To, AIMS')).toHaveValue('jswatkins4@crimson.ua.edu');
    const aimsMsg = within(aims).getByLabelText('Message, AIMS');
    expect(aimsMsg.value).toContain('Tuesdays · 6:30 PM · Fall and Spring semesters');
    expect(aimsMsg.value).toContain('by Dec 9, 2026');
    expect(within(draftCard('MIS 321 Student Staff')).getByLabelText('To, MIS 321 Student Staff')).toHaveValue('mwaldron@crimson.ua.edu');
    expect(within(draftCard('MIS 430 Student Staff')).getByLabelText('To, MIS 430 Student Staff')).toHaveValue('jdmiller16@crimson.ua.edu');
    expect(within(draftCard('Women in Technology')).getByText(/Follow-up 2 of 2/)).toBeInTheDocument();
    // No contact: empty To.
    const mis405 = draftCard('MIS 405 Student Staff');
    expect(within(mis405).getByLabelText('To, MIS 405 Student Staff')).toHaveValue('');

    // Edit one greeting; uncheck two staff roles.
    await user.clear(aimsMsg);
    await user.type(aimsMsg, 'Hello Jadyn, please confirm the AIMS page by Dec 9.');
    for (const name of ['MIS 321 Student Staff', 'MIS 430 Student Staff']) {
      await user.click(within(draftCard(name)).getByRole('checkbox'));
    }
    const send = screen.getByRole('button', { name: 'Send 3 requests' });

    // The empty To blocks the send, with the error on that card.
    await user.click(send);
    const to = within(mis405).getByLabelText('To, MIS 405 Student Staff');
    expect(within(mis405).getByText(EMAIL_ERROR)).toBeInTheDocument();
    expect(to).toHaveAttribute('aria-invalid', 'true');
    expect(to).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1, name: 'Refresh requests' })).toBeInTheDocument();
    expect(savedState().refreshRequests).toHaveLength(2);

    await user.type(to, 'mis405.lead@gmail.com');
    await user.click(send);
    expect(within(mis405).getByText(EMAIL_ERROR)).toBeInTheDocument();
    await user.clear(to);
    await user.type(to, 'tmiles@crimson.ua.edu');
    await user.click(send);

    // Back on Content Health with a toast.
    expect(await screen.findByRole('heading', { level: 1, name: 'Manage' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Content Health' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('status')).toHaveTextContent("Sent 3 refresh requests. They're due Dec 9, 2026.");
    for (const name of ['AIMS', 'Women in Technology', 'MIS 405 Student Staff']) {
      const row = healthRow(name);
      expect(within(row).getByText(SENT), name).toHaveClass('pill-fresh');
      expect(within(row).getByRole('checkbox', { name: `${name}: ${SENT}` }), name).toBeDisabled();
    }
    for (const name of ['MIS 321 Student Staff', 'MIS 430 Student Staff']) {
      expect(within(healthRow(name)).queryByText(SENT), name).not.toBeInTheDocument();
      expect(within(healthRow(name)).getByRole('checkbox'), name).toBeChecked();
    }

    // REFRESH_REQUEST records in session storage.
    const saved = savedState().refreshRequests;
    expect(saved.find((r) => r.entry_id === 'aims')).toMatchObject({
      entry_type: 'group',
      recipient_name: 'Jadyn Watkins',
      recipient_email: 'jswatkins4@crimson.ua.edu',
      ai_draft_message: 'Hello Jadyn, please confirm the AIMS page by Dec 9.',
      due_date: '2026-12-09',
      follow_up_count: 0,
      status: 'Sent',
      semester: 'Fall 2026',
    });
    expect(saved.find((r) => r.entry_id === 'aims').prefilled_snapshot.meeting_cadence).toBe(
      'Tuesdays · 6:30 PM · Fall and Spring semesters',
    );
    expect(saved.find((r) => r.entry_id === 'women-in-tech')).toMatchObject({
      recipient_email: 'djpatel3@crimson.ua.edu',
      follow_up_count: 2,
      due_date: '2026-12-09',
    });
    expect(saved.find((r) => r.entry_id === 'mis-405-staff')).toMatchObject({
      entry_type: 'staff',
      recipient_email: 'tmiles@crimson.ua.edu',
    });
    expect(saved.find((r) => r.entry_id === 'mis-405-staff').prefilled_snapshot.leads).toEqual([]);
    for (const r of saved) expect(r.recipient_email).toMatch(/ua\.edu$/);

    // Persists across reload.
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    cleanup();
    window.sessionStorage.setItem(STORAGE_KEY, raw);
    renderAt('#/manage');
    expect(within(healthRow('AIMS')).getByText(SENT)).toBeInTheDocument();
    expect(within(healthRow('MIS 405 Student Staff')).getByText(SENT)).toBeInTheDocument();
  });

  it('a staff role with several lead TAs is drafted to the first lead', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await openDrafts(user);
    const card = draftCard('MIS 430 Student Staff');
    expect(within(card).getByLabelText('To, MIS 430 Student Staff')).toHaveValue('jdmiller16@crimson.ua.edu');
    expect(within(card).getByLabelText('Message, MIS 430 Student Staff').value).toMatch(/^Hi Jykia,/);
    for (const name of ['AIMS', 'Women in Technology', 'MIS 321 Student Staff', 'MIS 405 Student Staff']) {
      await user.click(within(draftCard(name)).getByRole('checkbox'));
    }
    await user.click(screen.getByRole('button', { name: 'Send 1 request' }));
    await screen.findByRole('heading', { level: 1, name: 'Manage' });
    expect(savedState().refreshRequests.find((r) => r.entry_id === 'mis-430-staff')).toMatchObject({
      recipient_name: 'Jykia Miller',
      recipient_email: 'jdmiller16@crimson.ua.edu',
    });
    expect(savedState().refreshRequests.find((r) => r.entry_id === 'mis-430-staff').prefilled_snapshot.leads).toEqual([
      { name: 'Jykia Miller', ua_email: 'jdmiller16@crimson.ua.edu' },
      { name: 'Emily Garcia', ua_email: 'egarcia7@crimson.ua.edu' },
      { name: 'James Nguyen', ua_email: 'jnguyen9@crimson.ua.edu' },
    ]);
  });

  it('nothing checked: the send button is disabled and reads "Send requests"', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await user.click(draftButton());
    await screen.findByRole('heading', { level: 1, name: 'Refresh requests' });
    for (const h of screen.getAllByRole('heading', { level: 2 })) await user.click(within(h).getByRole('checkbox'));
    expect(screen.getByRole('button', { name: 'Send requests' })).toBeDisabled();
  });

  it('a direct load with nothing selected points back to Content Health', () => {
    renderAt('#/manage/refresh', { role: 'coordinator' });
    expect(screen.getByText(/Nothing to draft/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Content Health' })).toHaveAttribute('href', '#/manage/content-health');
  });

  it('Cancel returns to Content Health without sending', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await user.click(draftButton());
    await user.click(await screen.findByRole('link', { name: 'Cancel' }));
    expect(await screen.findByRole('link', { name: 'Content Health' })).toHaveAttribute('aria-current', 'page');
    expect(savedState().refreshRequests).toHaveLength(2);
  });

  it('keyboard: tabs, table checkboxes, draft fields, and Send are reachable in order', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    screen.getByRole('heading', { level: 1, name: 'Manage' }).focus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Content Health' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Approvals' })).toHaveFocus();
    await user.tab();
    expect(draftButton()).toHaveFocus();
    for (const name of SELECTED) {
      await user.tab();
      expect(within(healthRow(name)).getByRole('checkbox'), name).toHaveFocus();
    }
    await user.keyboard(`{Shift>}${'{Tab}'.repeat(SELECTED.length)}{/Shift}`);
    expect(draftButton()).toHaveFocus();
    await user.keyboard('{Enter}');
    const title = await screen.findByRole('heading', { level: 1, name: 'Refresh requests' });
    act(() => title.focus());
    const order = [];
    for (let i = 0; i < ALL_CARDS.length * 3 + 2; i += 1) {
      await user.tab();
      const el = document.activeElement;
      order.push(el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent);
    }
    expect(order).toEqual([
      ...ALL_CARDS.flatMap((card, i) => [card, `To, ${SELECTED[i]}`, `Message, ${SELECTED[i]}`]),
      'Cancel',
      'Send 5 requests',
    ]);
  });
});

describe('Refreshed: a publish turns the row Fresh and closes its request', () => {
  it('approving the AIMS update (Flow 6) after a request was sent', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator', session: { updateSubmissions: [cadenceSub] } });
    await user.click(draftButton());
    await screen.findByRole('heading', { level: 1, name: 'Refresh requests' });
    for (const name of SELECTED.filter((n) => n !== 'AIMS')) {
      await user.click(within(draftCard(name)).getByRole('checkbox'));
    }
    await user.click(screen.getByRole('button', { name: 'Send 1 request' }));
    expect(within(await screen.findByRole('table', { name: 'Every group and staff role' })).getByText(SENT)).toBeInTheDocument();

    go('#/manage/approvals');
    await user.click(within(screen.getByRole('article', { name: 'AIMS' })).getByRole('button', { name: 'Approve' }));
    go('#/manage');
    const row = healthRow('AIMS');
    expect(within(row).getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(within(row).queryByText(SENT)).not.toBeInTheDocument();
    expect(within(row).queryByRole('checkbox')).not.toBeInTheDocument();
    expect(savedState().refreshRequests.find((r) => r.entry_id === 'aims')).toMatchObject({
      status: 'Published',
      closed_at: '2026-11-25',
    });
  });

  it('a Coordinator staff-role save closes the seeded MIS 330 request', async () => {
    const user = userEvent.setup();
    renderAt('#/staff/mis-330-staff/edit', { role: 'coordinator' });
    await user.type(screen.getByLabelText(/Interest form link/), 'https://forms.office.com/r/mis330');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText(/Saved\. MIS 330 now shows Updated Nov 2026\./);
    go('#/manage');
    const row = healthRow('MIS 330 Student Staff');
    expect(within(row).getByText('Updated Nov 2026')).toBeInTheDocument();
    expect(within(row).queryByText(/Overdue/)).not.toBeInTheDocument();
    expect(savedState().refreshRequests.find((r) => r.entry_id === 'mis-330-staff').status).toBe('Published');
  });
});

describe('Reset demo data', () => {
  it('restores the seeded refresh requests', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', {
      role: 'coordinator',
      session: { refreshRequests: [] },
    });
    expect(within(healthRow('Women in Technology')).queryByText('Overdue')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Viewing as:/ }));
    await user.click(screen.getByRole('button', { name: 'Reset demo data' }));
    expect(within(healthRow('Women in Technology')).getByText('Overdue')).toBeInTheDocument();
    expect(savedState().refreshRequests).toHaveLength(2);
  });
});

async function openDrafts(user) {
  await user.click(draftButton());
  await screen.findByRole('heading', { level: 1, name: 'Refresh requests' });
}

describe('Review fixes', () => {
  it('table keeps explicit table roles for the stacked phone layout', () => {
    renderAt('#/manage', { role: 'coordinator' });
    const t = table();
    expect(t).toHaveAttribute('role', 'table');
    expect(within(t).getAllByRole('columnheader')).toHaveLength(5);
    expect(within(t).getAllByRole('rowheader')).toHaveLength(12);
    expect(within(healthRow('AIMS')).getAllByRole('cell')).toHaveLength(4);
  });

  it('a double click on Send records the batch once', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await openDrafts(user);
    for (const name of SELECTED.filter((n) => n !== 'AIMS')) {
      await user.click(within(draftCard(name)).getByRole('checkbox'));
    }
    const send = screen.getByRole('button', { name: 'Send 1 request' });
    fireEvent.click(send);
    fireEvent.click(send);
    const saved = savedState().refreshRequests;
    expect(saved.filter((r) => r.entry_id === 'aims')).toHaveLength(1);
    expect(saved.find((r) => r.entry_id === 'aims').follow_up_count).toBe(0);
    expect(await screen.findByRole('status')).toHaveTextContent("Sent 1 refresh request. It's due Dec 9, 2026.");
  });

  it('Cancel keeps the Content Health checks and clears the selection', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await user.click(within(healthRow('AIMS')).getByRole('checkbox'));
    await openDrafts(user);
    await user.click(screen.getByRole('link', { name: 'Cancel' }));
    await screen.findByRole('link', { name: 'Content Health', current: 'page' });
    expect(within(healthRow('AIMS')).getByRole('checkbox')).not.toBeChecked();
    expect(within(healthRow('MIS 321 Student Staff')).getByRole('checkbox')).toBeChecked();
    await waitFor(() => expect(savedState().refreshSelection).toEqual([]));
    // A later direct visit doesn't redraft the old selection.
    go('#/manage/refresh');
    expect(screen.getByText(/Nothing to draft/)).toBeInTheDocument();
  });

  it('the breadcrumb back also keeps the checks and clears the selection', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await user.click(within(healthRow('MIS 321 Student Staff')).getByRole('checkbox'));
    await openDrafts(user);
    await user.click(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Manage' }));
    await screen.findByRole('link', { name: 'Content Health', current: 'page' });
    expect(within(healthRow('MIS 321 Student Staff')).getByRole('checkbox')).not.toBeChecked();
    expect(within(healthRow('AIMS')).getByRole('checkbox')).toBeChecked();
    await waitFor(() => expect(savedState().refreshSelection).toEqual([]));
  });

  it('unchecking a Content Health row (MIS 405) keeps it off the drafts page', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await user.click(within(healthRow('MIS 405 Student Staff')).getByRole('checkbox'));
    await openDrafts(user);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(
      ALL_CARDS.filter((c) => !c.startsWith('MIS 405')),
    );
  });

  it('an empty message blocks Send with an error, focus, and nothing saved', async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await openDrafts(user);
    await user.click(within(draftCard('MIS 405 Student Staff')).getByRole('checkbox'));
    const msg = within(draftCard('AIMS')).getByLabelText('Message, AIMS');
    await user.clear(msg);
    await user.click(screen.getByRole('button', { name: 'Send 4 requests' }));
    expect(within(draftCard('AIMS')).getByText('Add a message before sending.')).toBeInTheDocument();
    expect(msg).toHaveAttribute('aria-invalid', 'true');
    expect(msg).toHaveFocus();
    expect(savedState().refreshRequests).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 1, name: 'Refresh requests' })).toBeInTheDocument();
  });

  it("unchecking a card clears that card's errors", async () => {
    const user = userEvent.setup();
    renderAt('#/manage', { role: 'coordinator' });
    await openDrafts(user);
    await user.click(screen.getByRole('button', { name: 'Send 5 requests' }));
    const mis405 = draftCard('MIS 405 Student Staff');
    const to = within(mis405).getByLabelText('To, MIS 405 Student Staff');
    expect(to).toHaveAttribute('aria-invalid', 'true');
    await user.click(within(mis405).getByRole('checkbox'));
    expect(within(mis405).queryByText(EMAIL_ERROR)).not.toBeInTheDocument();
    expect(to).not.toHaveAttribute('aria-invalid');
  });

  it("a staff role's draft includes its selection process and how to apply", async () => {
    const user = userEvent.setup();
    // No seeded requests, so MIS 330 (stale) is selectable.
    renderAt('#/manage', { role: 'coordinator', session: { refreshRequests: [] } });
    await openDrafts(user);
    const card = draftCard('MIS 330 Student Staff');
    expect(within(card).getByLabelText('To, MIS 330 Student Staff')).toHaveValue('cwbruyns@crimson.ua.edu');
    const msg = within(card).getByLabelText('Message, MIS 330 Student Staff').value;
    expect(msg).toMatch(/^Hi Colin,/);
    expect(msg).toContain('how students are selected: Do well in MIS 330.');
    expect(msg).toContain(
      'whether you would be considered; how to apply: Email the course instructor to say you are interested.',
    );
  });
});
