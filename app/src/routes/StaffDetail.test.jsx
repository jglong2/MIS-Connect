import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderAt } from './test-utils.jsx';

describe('Staff role detail', () => {
  it('shows course, role, selection steps, how to show interest, and the lead UA email', () => {
    renderAt('#/staff/mis-200-ta');
    expect(screen.getByRole('heading', { level: 1, name: 'MIS 200 · Intro to MIS' })).toBeInTheDocument();
    expect(screen.getByText('Teaching Assistant')).toBeInTheDocument();
    expect(screen.getByText('Updated Nov 2026')).toHaveClass('pill-fresh');
    const selected = screen.getByRole('heading', { name: "How you're selected" }).closest('section');
    expect(within(selected).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('heading', { name: 'How to show interest' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open the interest form/ })).toBeInTheDocument();
    const leads = screen.getByRole('heading', { name: 'Lead TAs' }).closest('section');
    expect(within(leads).getAllByRole('listitem').map((li) => li.querySelector('.lead-name').textContent)).toEqual([
      'Liam Smith',
      'Caroline Randall',
    ]);
    expect(within(leads).getByRole('link', { name: 'lsmith12@crimson.ua.edu' })).toHaveAttribute(
      'href',
      'mailto:lsmith12@crimson.ua.edu',
    );
    expect(within(leads).getByRole('link', { name: 'crandall2@crimson.ua.edu' })).toHaveAttribute(
      'href',
      'mailto:crandall2@crimson.ua.edu',
    );
  });

  it('one lead shows a "Lead TA" card with their UA email', () => {
    renderAt('#/staff/mis-221-ta');
    expect(screen.queryByRole('heading', { name: 'Lead TAs' })).not.toBeInTheDocument();
    const lead = screen.getByRole('heading', { name: 'Lead TA' }).closest('section');
    expect(within(lead).getByText('Jessica Weaver')).toBeInTheDocument();
    expect(within(lead).getByRole('link', { name: 'jweaver3@crimson.ua.edu' })).toHaveAttribute(
      'href',
      'mailto:jweaver3@crimson.ua.edu',
    );
  });

  it('stale role warns that contacts may have changed and offers the Program Office', () => {
    renderAt('#/staff/mis-330-staff');
    expect(screen.getByText('Needs review · Updated Jan 2025')).toHaveClass('pill-stale');
    expect(screen.getByText(/This info is from Jan 2025\. Contacts may have changed\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'misprogramoffice@ua.edu' })).toBeInTheDocument();
  });

  it('pending role with no lead shows course and role only, plus the Program Office line', () => {
    renderAt('#/staff/mis-405-staff');
    expect(screen.getByText('Info pending')).toHaveClass('pill-pending');
    expect(screen.getByText(/Details for this role aren't posted yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'misprogramoffice@ua.edu' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: "How you're selected" })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /^Lead TA/ })).not.toBeInTheDocument();
  });

  it('pending role with leads also shows the lead TA contact card', () => {
    renderAt('#/staff/mis-430-staff');
    expect(screen.getByText('Info pending')).toHaveClass('pill-pending');
    expect(screen.getByText(/Details for this role aren't posted yet/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: "How you're selected" })).not.toBeInTheDocument();
    const leads = screen.getByRole('heading', { name: 'Lead TAs' }).closest('section');
    expect(within(leads).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      'mailto:jdmiller16@crimson.ua.edu',
      'mailto:egarcia7@crimson.ua.edu',
      'mailto:jnguyen9@crimson.ua.edu',
    ]);
  });

  it('unknown staff role shows not found', () => {
    renderAt('#/staff/nope');
    expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" })).toBeInTheDocument();
  });
});
