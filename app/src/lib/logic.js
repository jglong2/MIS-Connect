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

// A staff role's lead TAs, in lead_person_ids order, skipping anyone who asked
// to be removed. `people` is the PERSON list or a Map keyed by person_id.
export function staffLeads(role, people) {
  const byId = people instanceof Map ? people : new Map((people || []).map((p) => [p.person_id, p]));
  return (role?.lead_person_ids || [])
    .map((id) => byId.get(id))
    .filter((p) => p && !p.removal_requested);
}

// ---------- Exec side (slice 2) ----------

// Whole days from `from` to `to` ('YYYY-MM-DD'), computed in UTC so time
// zones and DST never add or drop a day. Null if either date is missing.
export function daysBetween(from, to) {
  const a = parseYmd(from);
  const b = parseYmd(to);
  if (!a || !b) return null;
  const ms = Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day);
  return Math.round(ms / 86400000);
}

// Requests older than 7 days get a "Waiting {n} days" pill.
export const WAITING_AFTER_DAYS = 7;

export function waitingDays(request, today) {
  const n = daysBetween(request.submitted_at, today);
  return n !== null && n > WAITING_AFTER_DAYS ? n : null;
}

// Role scope. An Exec acts only on their own group; the Coordinator may
// handle join requests and edit any group (canEditGroup, below).
export function isOwnExec(role, groupId) {
  return Boolean(role) && role.id === 'exec' && role.group_id === groupId;
}

export function canHandleRequests(role, groupId) {
  return isOwnExec(role, groupId) || (Boolean(role) && role.id === 'coordinator');
}

export function newRequestsFor(groupId, joinRequests) {
  return joinRequests.filter((r) => r.group_id === groupId && r.status === 'New');
}

// A group has at most one open submission (Pending or Returned).
export const OPEN_STATUSES = ['Pending', 'Returned'];

export function openSubmissionFor(groupId, submissions) {
  return (submissions || []).find((s) => s.group_id === groupId && OPEN_STATUSES.includes(s.status)) || null;
}

// Fields on the Edit group form, in form order. Required: name, description,
// how to join (data-model.md).
export const GROUP_FIELDS = [
  { key: 'name', label: 'Group name', required: true },
  { key: 'description', label: 'Description', required: true, multiline: true },
  { key: 'who_its_for', label: "Who it's for", multiline: true },
  { key: 'meeting_cadence', label: 'Meeting cadence' },
  { key: 'how_to_join', label: 'How to join', required: true, multiline: true },
  { key: 'apply_link', label: 'Apply link' },
  { key: 'channel_access_note', label: 'Channel access note', multiline: true },
];

// Only the fields whose trimmed value differs from the live group.
export function groupDiff(group, proposed) {
  const changes = [];
  for (const f of GROUP_FIELDS) {
    const current = (group[f.key] ?? '').toString();
    const next = (proposed[f.key] ?? '').toString().trim();
    if (current.trim() !== next) changes.push({ field: f.key, label: f.label, current, proposed: next });
  }
  return changes;
}

// Officer diff: matches by email first, then by name (case-insensitive).
// `current` is officersFor(...) output; `proposed` rows are
// { name, exec_title, ua_email, is_primary_contact }.
export function officerDiff(current, proposed) {
  const norm = (v) => (v || '').trim().toLowerCase();
  const remaining = current.map((o) => ({
    name: o.person.name,
    exec_title: o.exec_title,
    ua_email: o.person.ua_email,
    is_primary_contact: Boolean(o.is_primary_contact),
  }));
  const added = [];
  const changed = [];
  const unchanged = [];
  for (const row of proposed) {
    let i = remaining.findIndex((c) => norm(c.ua_email) && norm(c.ua_email) === norm(row.ua_email));
    if (i < 0) i = remaining.findIndex((c) => norm(c.name) && norm(c.name) === norm(row.name));
    if (i < 0) {
      added.push(row);
      continue;
    }
    const [before] = remaining.splice(i, 1);
    const fields = ['name', 'exec_title', 'ua_email', 'is_primary_contact'].filter((k) =>
      k === 'is_primary_contact' ? before[k] !== Boolean(row[k]) : norm(before[k]) !== norm(row[k]),
    );
    if (fields.length) changed.push({ before, after: row, fields });
    else unchanged.push(row);
  }
  return { added, removed: remaining, changed, unchanged };
}

// ---------- Roster read ("Read by AI") ----------
// A deterministic local parser. Nothing leaves the browser. It reads one
// officer per email address: the text before each email is split into a
// title and a name. Lines with no email are returned as unparsed.

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;

const TITLE_WORDS = new Set([
  'president', 'pres', 'co-president', 'vice', 'vp', 'treasurer', 'secretary', 'chair', 'co-chair',
  'chairperson', 'advisor', 'events', 'event', 'marketing', 'director', 'officer', 'lead', 'coordinator',
  'membership', 'outreach', 'social', 'media', 'public', 'relations', 'pr', 'historian', 'webmaster',
  'technology', 'tech', 'communications', 'finance', 'head', 'external', 'internal', 'corporate',
  'professional', 'development', 'mentorship', 'recruitment', 'philanthropy', 'of', 'and', '&',
]);

const TITLE_ALIASES = { pres: 'President', vp: 'Vice President', 'vice pres': 'Vice President' };

function titleCase(text) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w === 'of' || w === 'and' ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

function normalizeTitle(raw) {
  const t = raw.replace(/\s+/g, ' ').trim();
  const alias = TITLE_ALIASES[t.toLowerCase()];
  if (alias) return alias;
  if (/^vp\b/i.test(t)) return `VP${t.slice(2)}`.replace(/\s+/g, ' ');
  return titleCase(t.toLowerCase()).replace(/^Vp\b/, 'VP');
}

function normalizeName(raw) {
  const n = raw.replace(/\s+/g, ' ').trim();
  // Fix all-lowercase or all-uppercase names; leave mixed case alone.
  return n === n.toLowerCase() || n === n.toUpperCase() ? titleCase(n.toLowerCase()) : n;
}

const isTitleWord = (w) => TITLE_WORDS.has(w.toLowerCase().replace(/[^a-z&-]/g, ''));

// "Pres - Aaliyah Brooks", "VP: Devin Cole", "Treasurer Lena Park",
// "Tess Nguyen, Marketing chair" -> { title, name }
function splitTitleAndName(text) {
  const parts = text
    .split(/\s[-–—|]\s|[:|,()<>\[\]•]|\s[-–—]$|^[-–—]\s/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const titleIdx = parts.findIndex((p) => p.split(/\s+/).every(isTitleWord));
    if (titleIdx >= 0) {
      const name = parts.filter((_, i) => i !== titleIdx).join(' ');
      return { title: parts[titleIdx], name };
    }
  }
  const words = parts.join(' ').split(/\s+/).filter(Boolean);
  let head = 0;
  while (head < words.length && isTitleWord(words[head])) head += 1;
  if (head > 0 && head < words.length) {
    return { title: words.slice(0, head).join(' '), name: words.slice(head).join(' ') };
  }
  let tail = words.length;
  while (tail > 0 && isTitleWord(words[tail - 1])) tail -= 1;
  if (tail < words.length && tail > 0) {
    return { title: words.slice(tail).join(' '), name: words.slice(0, tail).join(' ') };
  }
  return { title: '', name: words.join(' ') };
}

const hasWords = (text) => /[A-Za-z]{2,}/.test(text);
const cleanEdge = (text) => text.replace(/^[\s,;.!-]+|[\s,;]+$/g, '').trim();

export function parseRoster(text) {
  const rows = [];
  const unparsed = [];
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const matches = [...line.matchAll(EMAIL_RE)];
    if (matches.length === 0) {
      unparsed.push(line);
      continue;
    }
    let start = 0;
    for (const m of matches) {
      const before = cleanEdge(line.slice(start, m.index).replace(/^[\s)>\]]+/, ''));
      start = m.index + m[0].length;
      const { title, name } = splitTitleAndName(before);
      rows.push({
        name: normalizeName(name),
        exec_title: title ? normalizeTitle(title) : '',
        ua_email: m[0].toLowerCase(),
        is_primary_contact: false,
      });
    }
    const after = cleanEdge(line.slice(start).replace(/^[\s)>\]]+/, ''));
    if (hasWords(after)) unparsed.push(after);
  }
  if (rows.length) {
    const pres = rows.findIndex((r) => /^(co-)?president$/i.test(r.exec_title));
    rows[pres >= 0 ? pres : 0].is_primary_contact = true;
  }
  return { rows, unparsed };
}

// The demo's "Use sample officer post": a messy Teams post with the new AIMS
// officers and one chatter line the parser can't read.
export const SAMPLE_OFFICER_POST = [
  'Pres - Aaliyah Brooks abrooks2@crimson.ua.edu',
  'VP: Devin Cole (dcole2@crimson.ua.edu)',
  'treasurer lena park lpark@crimson.ua.edu',
  'Events: Omar Carter <ocarter3@crimson.ua.edu>',
  'Marketing chair - Tess Nguyen, tnguyen9@crimson.ua.edu',
  'congrats everyone!!',
].join('\n');

// ---------- Coordinator side (slice 3a) ----------

export function isCoordinator(role) {
  return Boolean(role) && role.id === 'coordinator';
}

// Edit and roster pages: the group's own Exec, or the Coordinator on any group.
export function canEditGroup(role, groupId) {
  return isOwnExec(role, groupId) || isCoordinator(role);
}

// The Approvals queue: every Pending Exec submission, oldest first.
export function pendingSubmissions(submissions) {
  return (submissions || [])
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.status === 'Pending')
    .sort((a, b) => (a.s.submitted_at || '').localeCompare(b.s.submitted_at || '') || a.i - b.i)
    .map(({ s }) => s);
}

export function stepsFromText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

// Only the staff fields that differ from the live role. `proposed` holds form
// text (selection_process as one step per line); results hold stored values.
export function staffDiff(role, proposed) {
  const changes = [];
  const current = (role.selection_process || []).map((s) => s.trim());
  const steps = stepsFromText(proposed.selection_process);
  if (current.join('\n') !== steps.join('\n')) {
    changes.push({ field: 'selection_process', current: role.selection_process || [], proposed: steps });
  }
  for (const key of ['how_to_apply', 'interest_link']) {
    const cur = (role[key] ?? '').toString();
    const next = (proposed[key] ?? '').toString().trim();
    if (cur.trim() !== next) changes.push({ field: key, current: cur, proposed: next });
  }
  return changes;
}

// Published overlay: only what has been published this session (Approve, or
// the Coordinator's own Save / Publish roster), laid over a fresh seed and
// never a full data snapshot, so seed.js edits still show. `revisions` counts
// publishes per group so an approval card can tell the live entry changed
// after the Exec submitted.
export function emptyPublished() {
  return { groups: {}, rosters: {}, people: {}, staffRoles: {}, revisions: {} };
}

const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

export function normalizePublished(value) {
  const p = emptyPublished();
  if (!isObj(value)) return p;
  for (const k of Object.keys(p)) if (isObj(value[k])) p[k] = value[k];
  return p;
}

export function applyPublished(seed, published) {
  const p = normalizePublished(published);
  const people = new Map(seed.people.map((x) => [x.person_id, x]));
  for (const [id, person] of Object.entries(p.people)) people.set(id, { ...people.get(id), ...person, person_id: id });
  const rostered = new Set(Object.keys(p.rosters));
  return {
    ...seed,
    people: [...people.values()],
    groups: seed.groups.map((g) => (p.groups[g.group_id] ? { ...g, ...p.groups[g.group_id] } : g)),
    groupRoster: [
      ...seed.groupRoster.filter((r) => !rostered.has(r.group_id)),
      ...Object.entries(p.rosters).flatMap(([gid, rows]) =>
        (Array.isArray(rows) ? rows : []).map((r) => ({ ...r, group_id: gid })),
      ),
    ],
    staffRoles: seed.staffRoles.map((r) =>
      p.staffRoles[r.staff_role_id] ? { ...r, ...p.staffRoles[r.staff_role_id] } : r,
    ),
  };
}

export function revisionOf(published, groupId) {
  return normalizePublished(published).revisions[groupId] || 0;
}

function personIdFor(email, taken) {
  const local = email.split('@')[0].replace(/[^a-z0-9]+/gi, '').toLowerCase() || 'person';
  let id = `p-${local}`;
  for (let n = 2; taken.has(id); n += 1) id = `p-${local}-${n}`;
  return id;
}

// Publishes group field changes and/or a full officer list into the overlay.
// `live` is the current live data (seed + overlay). Officer rows are
// { name, exec_title, ua_email, is_primary_contact }; unknown emails become
// new PERSON records. Refreshes last_updated to `today`.
export function publishGroupChange(published, live, groupId, { fields = {}, officers = null } = {}, today) {
  const p = normalizePublished(published);
  const group = live.groups.find((g) => g.group_id === groupId);
  if (!group) return p;
  const next = {
    ...p,
    groups: { ...p.groups },
    rosters: { ...p.rosters },
    people: { ...p.people },
    revisions: { ...p.revisions },
  };
  const merged = { ...group, ...fields };
  next.groups[groupId] = {
    ...p.groups[groupId],
    ...fields,
    last_updated: today,
    // Info pending groups become Published once they have their details.
    status: merged.description && merged.how_to_join ? 'Published' : group.status,
  };
  if (Array.isArray(officers)) {
    const term = semesterOf(today)?.label || '';
    const known = new Map(live.people.map((x) => [x.person_id, x]));
    next.rosters[groupId] = officers.map((o) => {
      const email = o.ua_email.trim().toLowerCase();
      const name = o.name.trim();
      let person = [...known.values()].find((x) => (x.ua_email || '').toLowerCase() === email);
      if (!person) {
        person = {
          person_id: personIdFor(email, new Set(known.keys())),
          name,
          ua_email: email,
          opt_in_date: null,
          removal_requested: false,
        };
        known.set(person.person_id, person);
        next.people[person.person_id] = person;
      } else if (person.name !== name) {
        person = { ...person, name };
        known.set(person.person_id, person);
        next.people[person.person_id] = person;
      }
      return {
        person_id: person.person_id,
        exec_title: o.exec_title.trim(),
        term_semester: term,
        is_primary_contact: Boolean(o.is_primary_contact),
      };
    });
  }
  next.revisions[groupId] = (p.revisions[groupId] || 0) + 1;
  return next;
}

// Publishes staff role changes ({ selection_process: [...], how_to_apply,
// interest_link }) into the overlay and refreshes last_updated.
export function publishStaffChange(published, live, roleId, fields, today) {
  const p = normalizePublished(published);
  const role = live.staffRoles.find((r) => r.staff_role_id === roleId);
  if (!role) return p;
  const patch = { ...p.staffRoles[roleId], ...fields, last_updated: today };
  // Keep the overview card's summary in step with the detail page: when the
  // steps change, the summary becomes the steps joined with spaces.
  const steps = fields.selection_process;
  if (Array.isArray(steps) && steps.join('\n') !== (role.selection_process || []).join('\n')) {
    patch.selection_summary = steps.join(' ');
  }
  return { ...p, staffRoles: { ...p.staffRoles, [roleId]: patch } };
}

// What an approval card shows: only the fields that still differ from the
// live entry, and the roster diff against the live officers.
export function submissionChanges(submission, live) {
  const group = live.groups.find((g) => g.group_id === submission.group_id);
  if (!group) return { fields: [], roster: null };
  const proposed = submission.proposed_changes?.fields || {};
  const fields = GROUP_FIELDS.filter((f) => f.key in proposed)
    .map((f) => ({
      field: f.key,
      label: f.label,
      current: (group[f.key] ?? '').toString(),
      proposed: String(proposed[f.key] ?? ''),
    }))
    .filter((c) => c.current.trim() !== c.proposed.trim());
  const officers = submission.proposed_changes?.roster?.officers;
  const roster = Array.isArray(officers)
    ? officerDiff(officersFor(group.group_id, live.groupRoster, live.people), officers)
    : null;
  return { fields, roster };
}

// ---------- Content Health and refresh requests (slice 3b) ----------

// Refresh requests are due two weeks after they are sent. Each entry allows
// the first request plus at most 2 follow-ups (data-model.md REFRESH_REQUEST).
export const REFRESH_DUE_DAYS = 14;
export const MAX_FOLLOW_UPS = 2;

// 'YYYY-MM-DD' plus n days, computed in UTC so time zones never shift it.
export function addDays(value, n) {
  const d = parseYmd(value);
  if (!d) return null;
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + n));
  const pad = (x) => String(x).padStart(2, '0');
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export function refreshDueDate(today) {
  return addDays(today, REFRESH_DUE_DAYS);
}

export const entryKey = (type, id) => `${type}:${id}`;

// The entry's open request (stored status 'Sent'). Overdue is derived from
// the due date; a publish closes the request (status 'Published').
export function openRefreshRequestFor(type, id, requests) {
  return (requests || []).find((r) => r.entry_type === type && r.entry_id === id && r.status === 'Sent') || null;
}

export function isOverdue(request, today) {
  const n = daysBetween(request?.due_date, today);
  return n !== null && n > 0;
}

// Request status for a Content Health row. Fresh entries never show one.
//   null       no open request: stale and pending rows are selectable
//   'sent'     "Request sent · due {date}", not selectable until it is overdue
//   'overdue'  "Overdue", selectable for a follow-up
//   'maxed'    "Overdue · 2 of 2 follow-ups sent", not selectable
export function refreshRequestState(request, today) {
  if (!request) return { state: null, label: '', pill: null };
  if (!isOverdue(request, today)) {
    return { state: 'sent', label: `Request sent · due ${formatDate(request.due_date)}`, pill: 'fresh' };
  }
  const used = request.follow_up_count || 0;
  if (used >= MAX_FOLLOW_UPS) {
    return { state: 'maxed', label: `Overdue · ${used} of ${MAX_FOLLOW_UPS} follow-ups sent`, pill: 'pending' };
  }
  return { state: 'overdue', label: 'Overdue', pill: 'stale' };
}

function nounCount(n, singular) {
  return `${n} ${singular}${n === 1 ? '' : 's'}`;
}

function groupsAndRoles(groups, roles) {
  return [groups && nounCount(groups, 'group'), roles && nounCount(roles, 'staff role')].filter(Boolean).join(' and ');
}

// "2 groups and 1 staff role need review. 1 group is info pending."
export function contentHealthSummary(counts) {
  const stale = counts.staleGroups + counts.staleStaff;
  const pending = counts.pendingGroups + counts.pendingStaff;
  if (!stale && !pending) return 'Every group is up to date this semester.';
  const parts = [];
  if (stale) parts.push(`${groupsAndRoles(counts.staleGroups, counts.staleStaff)} ${stale === 1 ? 'needs' : 'need'} review.`);
  if (pending) parts.push(`${groupsAndRoles(counts.pendingGroups, counts.pendingStaff)} ${pending === 1 ? 'is' : 'are'} info pending.`);
  return parts.join(' ');
}

// Every group and staff role with its freshness, contact, and request state.
export function contentHealth(data, refreshRequests, today) {
  const people = new Map(data.people.map((p) => [p.person_id, p]));
  const courses = new Map((data.courses || []).map((c) => [c.course_id, c]));
  const groupRows = data.groups.map((g) => {
    const officers = officersFor(g.group_id, data.groupRoster, data.people);
    const primary = officers.find((o) => o.is_primary_contact) || null;
    return {
      key: entryKey('group', g.group_id),
      type: 'group',
      id: g.group_id,
      name: g.name,
      typeLabel: 'Group',
      entry: g,
      officers,
      freshness: groupFreshness(g, today),
      contact: primary ? { name: primary.person.name, ua_email: primary.person.ua_email, title: primary.exec_title } : null,
    };
  });
  const staffRows = data.staffRoles.map((r) => {
    const course = courses.get(r.course_id);
    const leads = staffLeads(r, people);
    const lead = leads[0];
    return {
      key: entryKey('staff', r.staff_role_id),
      type: 'staff',
      id: r.staff_role_id,
      name: `${course ? course.code : r.course_id} ${r.role_title}`,
      typeLabel: 'Staff role',
      entry: r,
      course,
      freshness: staffRoleFreshness(r, today),
      leads,
      // The first lead TA is the contact for refresh requests.
      contact: lead ? { name: lead.name, ua_email: lead.ua_email, title: r.lead_title } : null,
    };
  });
  const rows = [...groupRows, ...staffRows].map((row) => {
    const fresh = row.freshness.state === FRESHNESS.FRESH;
    const request = fresh ? null : openRefreshRequestFor(row.type, row.id, refreshRequests);
    const status = refreshRequestState(request, today);
    const selectable = !fresh && (status.state === null || status.state === 'overdue');
    return { ...row, request, status, selectable };
  });
  const count = (type, state) => rows.filter((r) => r.type === type && r.freshness.state === state).length;
  const counts = {
    fresh: rows.filter((r) => r.freshness.state === FRESHNESS.FRESH).length,
    stale: rows.filter((r) => r.freshness.state === FRESHNESS.STALE).length,
    pending: rows.filter((r) => r.freshness.state === FRESHNESS.PENDING).length,
    staleGroups: count('group', FRESHNESS.STALE),
    staleStaff: count('staff', FRESHNESS.STALE),
    pendingGroups: count('group', FRESHNESS.PENDING),
    pendingStaff: count('staff', FRESHNESS.PENDING),
  };
  return { rows, counts, allFresh: counts.fresh === rows.length, summary: contentHealthSummary(counts) };
}

// "Here's what we have on file: a; b." Items lose their own final period so
// the line never reads "considered.; how to apply" or "interested..".
const onFileLine = (items) => `Here's what we have on file: ${items.map((t) => t.replace(/\.$/, '')).join('; ')}.`;

function greetingName(contact) {
  if (!contact?.name) return '';
  const words = contact.name.trim().split(/\s+/);
  if (/^dr\.?$/i.test(words[0]) && words.length > 1) return `Dr. ${words[words.length - 1]}`;
  return words[0];
}

// What is on file now, kept on REFRESH_REQUEST.prefilled_snapshot.
export function refreshSnapshot(row) {
  const e = row.entry;
  if (row.type === 'group') {
    return {
      name: e.name,
      description: e.description || '',
      who_its_for: e.who_its_for || '',
      meeting_cadence: e.meeting_cadence || '',
      how_to_join: e.how_to_join || '',
      officers: (row.officers || []).map((o) => ({ name: o.person.name, exec_title: o.exec_title, ua_email: o.person.ua_email })),
      last_updated: e.last_updated || null,
    };
  }
  return {
    name: row.name,
    selection_process: [...(e.selection_process || [])],
    how_to_apply: e.how_to_apply || '',
    interest_link: e.interest_link || '',
    leads: (row.leads || []).map((p) => ({ name: p.name, ua_email: p.ua_email })),
    last_updated: e.last_updated || null,
  };
}

// The "AI" draft: a deterministic local template filled with the entry's
// current info. Nothing is generated remotely and nothing is sent.
// `row` is a Content Health row; a row with an open (overdue) request gets
// follow-up wording.
export function draftRefreshMessage(row, dueDate, { today, signer = 'MIS Program Coordinator' } = {}) {
  const name = greetingName(row.contact);
  const hi = name ? `Hi ${name},` : `Hi ${row.name} officers,`;
  const term = semesterOf(today)?.label || 'semester';
  const due = formatDate(dueDate);
  const pending = row.freshness?.state === FRESHNESS.PENDING;
  const page = row.type === 'group' ? `${row.name}'s page` : `the ${row.name} page`;
  const lead = row.request
    ? `Following up on my note from ${formatDate(row.request.sent_at)}: we still need the ${term} refresh of ${page} in Get Involved on the MIS Hub.`
    : `It's time for the ${term} refresh of ${page} in Get Involved on the MIS Hub.`;
  const e = row.entry;
  let body;
  if (row.type === 'group') {
    if (pending) {
      body =
        `We don't have any details for ${row.name} yet. Could you send a short description, who it's for, ` +
        `when and where you meet, how students join, and your current officers with their UA emails by ${due}?`;
    } else {
      const onFile = [];
      if (e.meeting_cadence) onFile.push(`meets ${e.meeting_cadence}`);
      const officers = (row.officers || []).map((o) => `${o.person.name} (${o.exec_title})`);
      onFile.push(officers.length ? `officers ${officers.join(', ')}` : 'no officers listed');
      body =
        `${onFileLine(onFile)} Could you confirm or correct this by ${due}? ` +
        'Replying with your current officer list is enough.';
    }
  } else if (pending) {
    body =
      `We don't have details for ${row.name} yet. Could you send how students are selected and how they ` +
      `can show interest by ${due}?`;
  } else {
    const onFile = [`how students are selected: ${(e.selection_process || []).join(' ')}`];
    if (e.how_to_apply) onFile.push(`how to apply: ${e.how_to_apply}`);
    if (e.interest_link) onFile.push(`interest form: ${e.interest_link}`);
    body = `${onFileLine(onFile)} Could you confirm or correct this by ${due}?`;
  }
  return `${hi}\n\n${lead} ${body}\n\nThanks,\n${signer}`;
}

// A publish (Approve, or a Coordinator save) refreshes last_updated, so the
// entry turns Fresh; any request sent before that publish is then closed.
export function closeRefreshedRequests(requests, data, today) {
  let changed = false;
  const next = (requests || []).map((r) => {
    if (r.status !== 'Sent') return r;
    const entry =
      r.entry_type === 'group'
        ? data.groups.find((g) => g.group_id === r.entry_id)
        : data.staffRoles.find((s) => s.staff_role_id === r.entry_id);
    if (!entry) return r;
    const f = r.entry_type === 'group' ? groupFreshness(entry, today) : staffRoleFreshness(entry, today);
    const since = daysBetween(r.sent_at, entry.last_updated);
    if (f.state !== FRESHNESS.FRESH || since === null || since < 0) return r;
    changed = true;
    return { ...r, status: 'Published', closed_at: entry.last_updated };
  });
  return changed ? next : requests;
}

// Records sent from the drafts page. Each item: { entry_type, entry_id,
// recipient_name, recipient_email, message, snapshot }. An entry with an open
// request gets a follow-up (follow_up_count + 1, new due date) instead of a
// second record; one already at the follow-up limit is left alone.
export function applyRefreshSends(requests, items, today, idFor) {
  let next = [...(requests || [])];
  const due = refreshDueDate(today);
  const term = semesterOf(today)?.label || '';
  for (const item of items) {
    const base = {
      semester: term,
      recipient_name: item.recipient_name || '',
      recipient_email: item.recipient_email.trim().toLowerCase(),
      ai_draft_message: item.message,
      prefilled_snapshot: item.snapshot || null,
      sent_at: today,
      due_date: due,
      status: 'Sent',
      closed_at: null,
    };
    const open = openRefreshRequestFor(item.entry_type, item.entry_id, next);
    if (open) {
      if ((open.follow_up_count || 0) >= MAX_FOLLOW_UPS) continue;
      next = next.map((r) =>
        r === open
          ? { ...r, ...base, previous_sent_at: open.sent_at, follow_up_count: (open.follow_up_count || 0) + 1 }
          : r,
      );
    } else {
      next.push({
        request_id: idFor(item),
        entry_type: item.entry_type,
        entry_id: item.entry_id,
        first_sent_at: today,
        previous_sent_at: null,
        follow_up_count: 0,
        ...base,
      });
    }
  }
  return next;
}
