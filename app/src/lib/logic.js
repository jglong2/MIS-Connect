// Pure helpers. No React, no storage, no clock: callers pass "today".

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Parse 'YYYY-MM' or 'YYYY-MM-DD' (optionally with a time part) without
// going through Date, so time zones never shift the month.
export function parseYmd(value) {
  if (!value || typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(value);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = m[3] ? Number(m[3]) : 1;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

// Spring = Jan–May, Summer = Jun–Jul, Fall = Aug–Dec.
export function semesterOf(value) {
  const d = parseYmd(value);
  if (!d) return null;
  let term;
  let order;
  if (d.month <= 5) {
    term = 'Spring';
    order = 0;
  } else if (d.month <= 7) {
    term = 'Summer';
    order = 1;
  } else {
    term = 'Fall';
    order = 2;
  }
  return { term, year: d.year, key: d.year * 10 + order, label: `${term} ${d.year}` };
}

export function formatMonthYear(value) {
  const d = parseYmd(value);
  return d ? `${MONTHS[d.month - 1]} ${d.year}` : '';
}

export function formatDate(value) {
  const d = parseYmd(value);
  return d ? `${MONTHS[d.month - 1]} ${d.day}, ${d.year}` : '';
}

export const FRESHNESS = { FRESH: 'fresh', STALE: 'stale', PENDING: 'pending' };

// Freshness is computed, never stored.
//   no content            -> Info pending
//   in today's semester   -> Fresh ("Updated Nov 2026")
//   any earlier semester  -> Needs review ("Needs review · Updated Sep 2025")
export function freshness({ lastUpdated, hasContent = true }, today) {
  const updated = semesterOf(lastUpdated);
  if (!hasContent || !updated) {
    return { state: FRESHNESS.PENDING, label: 'Info pending', month: '' };
  }
  const current = semesterOf(today);
  const month = formatMonthYear(lastUpdated);
  if (current && updated.key >= current.key) {
    return { state: FRESHNESS.FRESH, label: `Updated ${month}`, month };
  }
  return { state: FRESHNESS.STALE, label: `Needs review · Updated ${month}`, month };
}

export function groupHasContent(group) {
  return group.status !== 'Info Pending' && Boolean(group.description) && Boolean(group.last_updated);
}

export function staffRoleHasContent(role) {
  return Array.isArray(role.selection_process) && role.selection_process.length > 0 && Boolean(role.last_updated);
}

export function groupFreshness(group, today) {
  return freshness({ lastUpdated: group.last_updated, hasContent: groupHasContent(group) }, today);
}

export function staffRoleFreshness(role, today) {
  return freshness({ lastUpdated: role.last_updated, hasContent: staffRoleHasContent(role) }, today);
}

// UA-issued addresses only: the domain must be ua.edu or a subdomain of it
// (crimson.ua.edu). "fooua.edu" and "ua.edu.com" are rejected.
export function isUaEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@([a-z0-9-]+\.)*ua\.edu$/i.test(email.trim());
}

// Officers for a group, primary contact first, then in roster order.
export function officersFor(groupId, roster, people) {
  const byId = new Map(people.map((p) => [p.person_id, p]));
  return roster
    .filter((r) => r.group_id === groupId)
    .map((r, i) => ({ ...r, person: byId.get(r.person_id), _i: i }))
    .filter((r) => r.person && !r.person.removal_requested)
    .sort((a, b) => Number(b.is_primary_contact) - Number(a.is_primary_contact) || a._i - b._i)
    .map(({ _i, ...rest }) => rest);
}
