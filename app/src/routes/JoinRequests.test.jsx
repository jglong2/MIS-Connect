import { describe, expect, it } from 'vitest';
import { act, cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { go, renderAt, savedState } from './test-utils.jsx';

function rowFor(name) {
  return screen.getByRole('heading', { level: 3, name }).closest('li');
}

describe('Join requests (CAP-6)', () => {
  it('inbox waiting: header shows Join Requests (3) and the 9-day-old row has a Waiting pill', () => {
    renderAt('#/groups/aims', { role: 'exec' });
    const button = screen.getByRole('link', { name: 'Join Requests (3)' });
    expect(button).toHaveAttribute('href', '#/groups/aims/requests');
    go('#/groups/aims/requests');

    expect(screen.getByRole('heading', { level: 1, name: 'Join requests' })).toBeInTheDocument();
    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(crumbs).getByRole('link', { name: 'AIMS' })).toHaveAttribute('href', '#/groups/aims');
    expect(within(crumbs).getByText('Requests')).toHaveAttribute('aria-current', 'page');

    expect(screen.getAllByRole('listitem').filter((li) => li.classList.contains('request-row'))).toHaveLength(3);
    const jamal = rowFor('Jamal Wright');
    expect(within(jamal).getByText('Waiting 9 days')).toHaveClass('pill-stale');
    expect(within(jamal).getByRole('link', { name: 'jwright9@crimson.ua.edu' })).toHaveAttribute(
      'href',
      'mailto:jwright9@crimson.ua.edu',
    );
    expect(within(jamal).getByText('Requested Nov 16, 2026')).toBeInTheDocument();
    expect(within(rowFor('Priya Shah')).queryByText(/Waiting/)).not.toBeInTheDocument();
  });

  it('mark added: row moves to Done as "Added to channel" and the count drops', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/requests', { role: 'exec' });
    await user.click(within(rowFor('Jamal Wright')).getByRole('button', { name: /^Mark added/ }));

    expect(screen.getByRole('heading', { name: 'New (2)' })).toHaveFocus();
    const done = screen.getByRole('heading', { name: 'Done' }).closest('section');
    expect(within(done).getByText('Jamal Wright')).toBeInTheDocument();
    expect(within(done).getByText('Added to channel')).toBeInTheDocument();
    expect(within(done).queryByRole('button')).not.toBeInTheDocument();

    const saved = savedState().joinRequests.find((r) => r.request_id === 'jr-seed-1');
    expect(saved).toMatchObject({ status: 'Added to channel', reviewed_by: 'Molly Waldron', reviewed_at: '2026-11-25' });

    go('#/groups/aims');
    expect(screen.getByRole('link', { name: 'Join Requests (2)' })).toBeInTheDocument();
  });

  it('empty inbox: marking all three reads "No requests right now."', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/requests', { role: 'exec' });
    for (const name of ['Jamal Wright', 'Priya Shah', 'Ben Ortiz']) {
      await user.click(within(rowFor(name)).getByRole('button', { name: /^Mark added/ }));
    }
    expect(screen.getByText('No requests right now.')).toBeInTheDocument();
    go('#/groups/aims');
    expect(screen.getByRole('link', { name: 'Join Requests' })).toBeInTheDocument();
  });

  it('decline: confirm sets Declined and the row leaves the inbox (not in Done)', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/requests', { role: 'exec' });
    await user.click(within(rowFor('Ben Ortiz')).getByRole('button', { name: /^Decline/ }));
    const dialog = screen.getByRole('dialog', {
      name: "Decline Ben Ortiz's request? They won't be notified in the mockup.",
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    await user.click(within(dialog).getByRole('button', { name: 'Decline' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Ben Ortiz' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Done' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'New (2)' })).toHaveFocus();
    const saved = savedState().joinRequests.find((r) => r.request_id === 'jr-seed-3');
    expect(saved.status).toBe('Declined'); // the record is kept
  });

  it('decline dialog: focus starts on Cancel, is trapped, and Esc or Cancel returns it to Decline with no change', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/requests', { role: 'exec' });
    const declineBtn = within(rowFor('Priya Shah')).getByRole('button', { name: /^Decline/ });

    await user.click(declineBtn);
    let dialog = screen.getByRole('dialog');
    const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
    const confirm = within(dialog).getByRole('button', { name: 'Decline' });
    expect(cancel).toHaveFocus();
    await user.tab();
    expect(confirm).toHaveFocus();
    await user.tab();
    expect(cancel).toHaveFocus();
    await user.tab({ shift: true });
    expect(confirm).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(declineBtn).toHaveFocus();

    await user.keyboard('{Enter}');
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(declineBtn).toHaveFocus();

    expect(rowFor('Priya Shah')).toBeInTheDocument();
    expect(savedState().joinRequests.every((r) => r.status === 'New')).toBe(true);
  });

  it('decline dialog: clicking the backdrop or focusing the page keeps focus inside; Tab and Esc still work', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims/requests', { role: 'exec' });
    const declineBtn = within(rowFor('Jamal Wright')).getByRole('button', { name: /^Decline/ });
    await user.click(declineBtn);
    const dialog = screen.getByRole('dialog');
    const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
    const confirm = within(dialog).getByRole('button', { name: 'Decline' });

    await user.click(screen.getByTestId('dialog-backdrop'));
    expect(cancel).toHaveFocus();

    act(() => screen.getByRole('link', { name: 'Get Involved', current: 'page' }).focus());
    expect(cancel).toHaveFocus();

    await user.tab();
    expect(confirm).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(declineBtn).toHaveFocus();
  });

  it('a declined student can request again (deferred from slice 1)', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/cmiss', {
      role: 'student',
      session: {
        joinRequests: [
          {
            request_id: 'jr-old',
            group_id: 'cmiss',
            student_name: 'Griffin Long',
            ua_email: 'jglong2@crimson.ua.edu',
            interest_note: '',
            submitted_at: '2026-11-01',
            status: 'Declined',
            reviewed_by: 'Jykia Miller',
            reviewed_at: '2026-11-02',
          },
        ],
      },
    });
    expect(screen.queryByText('Request sent')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Request to join' }));
    expect(screen.getByText('Request sent')).toBeInTheDocument();
    const mine = savedState().joinRequests.filter((r) => r.group_id === 'cmiss');
    expect(mine.map((r) => r.status)).toEqual(['Declined', 'New']);
  });

  it('Coordinator can open any group inbox; Students and other-group Execs cannot', () => {
    renderAt('#/groups/cmiss', { role: 'coordinator' });
    expect(screen.getByRole('link', { name: 'Join Requests' })).toHaveAttribute('href', '#/groups/cmiss/requests');
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '#/groups/cmiss/edit');
    go('#/groups/cmiss/requests');
    expect(screen.getByText('No requests right now.')).toBeInTheDocument();
    go('#/groups/aims/requests');
    expect(screen.getByRole('heading', { level: 3, name: 'Jamal Wright' })).toBeInTheDocument();
    cleanup();

    renderAt('#/groups/aims/requests', { role: 'student' });
    expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" })).toBeInTheDocument();
    cleanup();

    renderAt('#/groups/cmiss/requests', { role: 'exec' });
    expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" })).toBeInTheDocument();
  });
});
