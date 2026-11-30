import { describe, expect, it } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pendingGroupSession, renderAt, savedState } from './test-utils.jsx';
import { STORAGE_KEY } from '../state/store.jsx';

describe('Group detail', () => {
  it('shows description, who, cadence, how to join, apply link, and officers with primary first', () => {
    renderAt('#/groups/cmiss');
    expect(screen.getByRole('heading', { level: 1, name: 'CMISS' })).toBeInTheDocument();
    expect(screen.getByText('Updated Oct 2026')).toHaveClass('pill-fresh');
    expect(screen.getByText(/Capstone Minority Information Systems Society/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: "Who it's for" })).toBeInTheDocument();
    expect(screen.getByText('Meeting day and time TBA')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'How to join' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Apply on MySOURCE/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:/),
    );

    const table = screen.getByRole('table', { name: 'Officers' });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Jykia Miller');
    expect(rows[0]).toHaveTextContent('primary contact');
    for (const link of within(table).getAllByRole('link')) {
      expect(link.getAttribute('href')).toMatch(/^mailto:.+ua\.edu$/);
    }
    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(crumbs).getByRole('link', { name: 'Get Involved' })).toHaveAttribute('href', '#/get-involved');
  });

  it('stale group shows the amber pill and the warning line', () => {
    renderAt('#/groups/women-in-tech');
    expect(screen.getByText('Needs review · Updated Sep 2025')).toHaveClass('pill-stale');
    expect(screen.getByText('This info is from Sep 2025. Contacts may have changed.')).toBeInTheDocument();
  });

  it('ColorStack is published: description, how to join, apply link, and officers', () => {
    renderAt('#/groups/colorstack');
    expect(screen.getByRole('heading', { level: 1, name: 'ColorStack' })).toBeInTheDocument();
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    expect(screen.getByText(/chapter of the national ColorStack community/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'How to join' })).toBeInTheDocument();
    expect(screen.queryByText(/This group hasn't sent its details yet/)).not.toBeInTheDocument();
    const rows = within(screen.getByRole('table', { name: 'Officers' })).getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Jaimee Douglas');
    expect(rows[0]).toHaveTextContent('primary contact');
  });

  it('info pending group shows name, category, Program Office fallback, and still the join form', () => {
    // No seeded group is Info pending, so a session overlay makes ColorStack one.
    renderAt('#/groups/colorstack', { session: pendingGroupSession('colorstack') });
    expect(screen.getByRole('heading', { level: 1, name: 'ColorStack' })).toBeInTheDocument();
    expect(screen.getByText('Info pending')).toHaveClass('pill-pending');
    expect(screen.getByText('Community')).toHaveClass('pill-category');
    expect(screen.getByText(/This group hasn't sent its details yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'misprogramoffice@ua.edu' })).toHaveAttribute(
      'href',
      'mailto:misprogramoffice@ua.edu',
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Request to join' })).toBeInTheDocument();
  });

  it('join request: submit replaces the form, saves a New request, and survives reload', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/cmiss');
    expect(screen.getByLabelText('Name')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Name')).toHaveValue('Griffin Long');
    expect(screen.getByLabelText('UA email')).toHaveAttribute('readonly');
    await user.type(screen.getByLabelText(/What are you interested in/), 'Interested in mentoring, no experience yet');
    await user.click(screen.getByRole('button', { name: 'Request to join' }));

    expect(screen.queryByRole('button', { name: 'Request to join' })).not.toBeInTheDocument();
    expect(screen.getByText('Request sent')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: "A CMISS officer will add you to the group's Teams channel.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Most requests are answered within a week/)).toBeInTheDocument();

    const [req] = savedState().joinRequests.filter((r) => r.ua_email === 'jglong2@crimson.ua.edu');
    expect(req).toMatchObject({
      group_id: 'cmiss',
      student_name: 'Griffin Long',
      ua_email: 'jglong2@crimson.ua.edu',
      interest_note: 'Interested in mentoring, no experience yet',
      status: 'New',
      reviewed_by: null,
      reviewed_at: null,
      submitted_at: '2026-11-25',
    });
    expect(req.request_id).toBeTruthy();

    // "Reload": unmount and mount a fresh tree from sessionStorage.
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    cleanup();
    window.sessionStorage.setItem(STORAGE_KEY, saved);
    renderAt('#/groups/cmiss');
    expect(screen.getByText(/You requested to join on Nov 25, 2026\./)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Request to join' })).not.toBeInTheDocument();
  });

  it('allows an empty interest note', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims');
    await user.click(screen.getByRole('button', { name: 'Request to join' }));
    expect(screen.getByText('Request sent')).toBeInTheDocument();
    const mine = savedState().joinRequests.find((r) => r.ua_email === 'jglong2@crimson.ua.edu');
    expect(mine.interest_note).toBe('');
  });

  it("hides the join form from the group's own Exec only", () => {
    renderAt('#/groups/aims', { role: 'exec' });
    expect(screen.getByRole('heading', { level: 1, name: 'AIMS' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Request to join' })).not.toBeInTheDocument();
    cleanup();
    renderAt('#/groups/cmiss', { role: 'exec' });
    expect(screen.getByRole('button', { name: 'Request to join' })).toBeInTheDocument();
  });

  it('unknown group shows not found with a link to the overview', () => {
    renderAt('#/groups/nope');
    expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Involved overview/ })).toHaveAttribute('href', '#/get-involved');
  });

  it('unknown route shows not found', () => {
    renderAt('#/nothing/here');
    expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" })).toBeInTheDocument();
  });
});
