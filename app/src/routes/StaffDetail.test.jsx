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
    expect(screen.getByRole('link', { name: 'cmorales@ua.edu' })).toHaveAttribute('href', 'mailto:cmorales@ua.edu');
  });

  it('stale role warns that contacts may have changed and offers the Program Office', () => {
    renderAt('#/staff/mis-330-staff');
    expect(screen.getByText('Needs review · Updated Jan 2025')).toHaveClass('pill-stale');
    expect(screen.getByText(/This info is from Jan 2025\. Contacts may have changed\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'misprogramoffice@ua.edu' })).toBeInTheDocument();
  });

  it('pending role shows course and role only, plus the Program Office line', () => {
    renderAt('#/staff/mis-340-staff');
    expect(screen.getByText('Info pending')).toHaveClass('pill-pending');
    expect(screen.getByText(/Details for this role aren't posted yet/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: "How you're selected" })).not.toBeInTheDocument();
  });

  it('unknown staff role shows not found', () => {
    renderAt('#/staff/nope');
    expect(screen.getByRole('heading', { level: 1, name: "We couldn't find that page" })).toBeInTheDocument();
  });
});
