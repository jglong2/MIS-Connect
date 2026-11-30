import { describe, expect, it } from 'vitest';
import { act, screen, within } from '@testing-library/react';
import { pendingGroupSession, renderAt } from './test-utils.jsx';
import { parseRoute } from '../App.jsx';

describe('Hub home and overview', () => {
  it('Hub home has a Get Involved card and nav item that open the overview', () => {
    renderAt('#/');
    expect(screen.getByRole('heading', { name: 'Your Resources' })).toBeInTheDocument();
    const card = screen.getAllByRole('link', { name: /Get Involved/ }).find((a) => a.closest('main'));
    expect(card).toHaveAttribute('href', '#/get-involved');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Get Involved' })).toHaveAttribute('href', '#/get-involved');
  });

  it('every group card is one link whose accessible name includes its freshness', () => {
    renderAt('#/get-involved');
    expect(screen.getByRole('heading', { level: 1, name: 'Get Involved' })).toBeInTheDocument();
    const expected = {
      AIMS: 'AIMS, Needs review · Updated Mar 2026',
      'Women in Technology': 'Women in Technology, Needs review · Updated Sep 2025',
      CMISS: 'CMISS, Updated Oct 2026',
      'MIS Ambassadors': 'MIS Ambassadors, Updated Nov 2026',
      ColorStack: 'ColorStack, Updated Nov 2026',
    };
    expect(screen.getAllByRole('link', { name: /^(AIMS|Women in Technology|CMISS|MIS Ambassadors|ColorStack), / })).toHaveLength(5);
    for (const [name, label] of Object.entries(expected)) {
      const link = screen.getByRole('link', { name: label });
      expect(link.getAttribute('href')).toMatch(/^#\/groups\//);
      expect(within(link).getByRole('heading', { name })).toBeInTheDocument();
      // exactly one freshness pill per card, plus the category pill
      expect(link.querySelectorAll('.pill-fresh, .pill-stale, .pill-pending')).toHaveLength(1);
      expect(link.querySelectorAll('.pill-category')).toHaveLength(1);
      expect(link.querySelector('.who').textContent.length).toBeGreaterThan(0);
    }
  });

  it('an Info pending group card says Info pending', () => {
    renderAt('#/get-involved', { session: pendingGroupSession('colorstack') });
    const link = screen.getByRole('link', { name: 'ColorStack, Info pending' });
    expect(link).toHaveAttribute('href', '#/groups/colorstack');
    expect(link.querySelectorAll('.pill-pending')).toHaveLength(1);
  });

  it('lists six student staff roles with freshness pills', () => {
    renderAt('#/get-involved');
    expect(screen.getByText(/MIS 221 is a prerequisite for all major courses\./)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'MIS 200 · Intro to MIS, Teaching Assistant, Updated Nov 2026' }),
    ).toHaveAttribute('href', '#/staff/mis-200-ta');
    expect(screen.getByRole('link', { name: /MIS 221.*Updated Sep 2026/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /MIS 330.*Needs review · Updated Jan 2025/ })).toBeInTheDocument();
    for (const code of ['321', '405', '430']) {
      expect(screen.getByRole('link', { name: new RegExp(`MIS ${code}.*Info pending`) })).toBeInTheDocument();
    }
    expect(screen.getAllByRole('link', { name: /^MIS \d{3}/ })).toHaveLength(6);
  });

  it('navigating after mount renders the new page and focuses its title', () => {
    renderAt('#/get-involved');
    act(() => {
      window.location.hash = '#/groups/aims';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    const h1 = screen.getByRole('heading', { level: 1, name: 'AIMS' });
    expect(h1).toBeInTheDocument();
    expect(h1).toHaveFocus();
  });

  it.each([
    ['#/hub/resume-portal', 'Resume Portal'],
    ['#/hub/attendance', 'Attendance'],
  ])('%s renders the Hub stub and marks its nav link current', (hash, page) => {
    renderAt(hash);
    expect(screen.getByRole('heading', { level: 1, name: page })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: page })).toHaveAttribute('aria-current', 'page');
  });

  it('parses hash routes', () => {
    expect(parseRoute('')).toMatchObject({ name: 'home' });
    expect(parseRoute('#/')).toMatchObject({ name: 'home' });
    expect(parseRoute('#/get-involved/')).toMatchObject({ name: 'overview' });
    expect(parseRoute('#/groups/aims')).toMatchObject({ name: 'group', id: 'aims' });
    expect(parseRoute('#/staff/mis-200-ta')).toMatchObject({ name: 'staff', id: 'mis-200-ta' });
    expect(parseRoute('#/whatever')).toMatchObject({ name: 'notfound' });
  });
});
