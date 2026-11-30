import { describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt, savedState } from './test-utils.jsx';

function avatarButton() {
  return screen.getByRole('button', { name: /Viewing as:/ });
}

describe('Role switcher and nav', () => {
  it('switching role re-renders the page and shows a toast naming the role', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/aims');
    expect(screen.getByRole('button', { name: 'Request to join' })).toBeInTheDocument();

    await user.click(avatarButton());
    await user.click(screen.getByRole('button', { name: 'Group Exec (AIMS)' }));
    expect(screen.getByRole('status')).toHaveTextContent('Viewing as Group Exec (AIMS).');
    expect(screen.queryByRole('button', { name: 'Request to join' })).not.toBeInTheDocument();
    expect(avatarButton()).toHaveTextContent('Group Exec (AIMS)');

    await user.click(avatarButton());
    await user.click(screen.getByRole('button', { name: 'Coordinator' }));
    expect(screen.getByRole('status')).toHaveTextContent('Viewing as Coordinator.');
    expect(savedState().role).toBe('coordinator');
  });

  it('toast region is polite and the toast dismisses itself after 5 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderAt('#/get-involved');
      await user.click(avatarButton());
      await user.click(screen.getByRole('button', { name: 'Coordinator' }));
      const region = screen.getByRole('status');
      expect(region).toHaveAttribute('aria-live', 'polite');
      expect(region).toHaveTextContent('Viewing as Coordinator.');
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(region).toHaveTextContent('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('Esc closes the avatar menu and returns focus to its button', async () => {
    const user = userEvent.setup();
    renderAt('#/get-involved');
    await user.click(avatarButton());
    expect(avatarButton()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Coordinator' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(avatarButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Coordinator' })).not.toBeInTheDocument();
    expect(avatarButton()).toHaveFocus();
  });

  it('avatar menu is keyboard operable in reading order', async () => {
    const user = userEvent.setup();
    renderAt('#/get-involved');
    avatarButton().focus();
    await user.keyboard('{Enter}');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Student' })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Coordinator' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Reset demo data' })).toHaveFocus();
  });

  it('Reset demo data clears session join requests', async () => {
    const user = userEvent.setup();
    renderAt('#/groups/cmiss');
    await user.click(screen.getByRole('button', { name: 'Request to join' }));
    expect(screen.getByText('Request sent')).toBeInTheDocument();
    await user.click(avatarButton());
    await user.click(screen.getByRole('button', { name: 'Reset demo data' }));
    expect(screen.getByRole('button', { name: 'Request to join' })).toBeInTheDocument();
    // Back to the seed: only the three AIMS requests the demo starts with.
    expect(savedState().joinRequests).toHaveLength(3);
    expect(savedState().joinRequests.every((r) => r.group_id === 'aims')).toBe(true);
  });

  it('marks Get Involved as current on detail pages and has a phone menu button', () => {
    renderAt('#/groups/aims');
    expect(screen.getByRole('link', { name: 'Get Involved', current: 'page' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-controls', 'main-nav-links');
  });
});
