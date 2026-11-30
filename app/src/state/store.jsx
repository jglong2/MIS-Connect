import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSeed, DEMO_TODAY, DEMO_USERS, ROLES } from '../data/seed.js';
import {
  applyPublished,
  applyRefreshSends,
  closeRefreshedRequests,
  emptyPublished,
  groupDiff,
  normalizePublished,
  officerDiff,
  officersFor,
  openSubmissionFor,
  publishGroupChange,
  publishStaffChange,
  revisionOf,
  stepsFromText,
} from '../lib/logic.js';

// Session-only persistence. Nothing leaves the browser.
export const STORAGE_KEY = 'mis-connect:v1';
export const TOAST_MS = 5000;

function readSession() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSession(value) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked (private mode, quota): the demo still works in memory.
  }
}

// Live data = seed + published overlay, plus the session's records.
function buildData(seed, published, joinRequests, updateSubmissions, refreshRequests) {
  return { ...applyPublished(seed, published), joinRequests, updateSubmissions, refreshRequests };
}

function seedState(role, seed) {
  const published = emptyPublished();
  return {
    role,
    seed,
    published,
    refreshSelection: [],
    data: buildData(seed, published, seed.joinRequests, seed.updateSubmissions, seed.refreshRequests),
  };
}

function initialState() {
  const seed = createSeed();
  const saved = readSession();
  if (!saved) return seedState('student', seed);
  // Fresh seed overlaid with only what the session owns (role, join requests,
  // update submissions, refresh requests, published changes), so edits to
  // seed.js show up without a Reset.
  const published = normalizePublished(saved.published);
  return {
    role: ROLES.some((r) => r.id === saved.role) ? saved.role : 'student',
    seed,
    published,
    refreshSelection: Array.isArray(saved.refreshSelection) ? saved.refreshSelection : [],
    data: buildData(
      seed,
      published,
      Array.isArray(saved.joinRequests) ? saved.joinRequests : seed.joinRequests,
      Array.isArray(saved.updateSubmissions) ? saved.updateSubmissions : seed.updateSubmissions,
      Array.isArray(saved.refreshRequests) ? saved.refreshRequests : seed.refreshRequests,
    ),
  };
}

// Applies a new overlay and/or submission list and rebuilds live data. A
// publish turns its entry Fresh, which closes that entry's open refresh
// request (CAP-9).
function withPublished(s, published, updateSubmissions = s.data.updateSubmissions) {
  const data = buildData(s.seed, published, s.data.joinRequests, updateSubmissions, s.data.refreshRequests);
  return { ...s, published, data: { ...data, refreshRequests: closeRefreshedRequests(data.refreshRequests, data, DEMO_TODAY) } };
}

const StoreContext = createContext(null);

let requestCounter = 0;
let submissionCounter = 0;
let refreshCounter = 0;

// Creates the group's open submission, or replaces it (Submission rules):
// `patch` gets the open one (or null) and returns the parts to change.
// `base_revision` records the live entry's revision when the submission was
// created (kept on resubmit, since carried-over parts predate later
// publishes) so the approval card can say the live entry changed afterwards.
function upsertSubmission(s, groupId, submittedBy, patch) {
  const data = s.data;
  const open = openSubmissionFor(groupId, data.updateSubmissions);
  const base = open || {
    submission_id: `us-${Date.now().toString(36)}-${(submissionCounter += 1)}`,
    group_id: groupId,
    source: 'Manual edit',
    proposed_changes: { fields: {}, roster: null },
    pasted_roster_text: null,
    ai_parsed_roster: null,
  };
  const next = {
    ...base,
    ...patch(open),
    submitted_by: submittedBy,
    submitted_at: DEMO_TODAY,
    status: 'Pending',
    return_note: null,
    reviewed_by: null,
    reviewed_at: null,
    published_at: null,
    base_revision: open ? (open.base_revision ?? 0) : revisionOf(s.published, groupId),
  };
  const others = data.updateSubmissions.filter((x) => x.submission_id !== base.submission_id);
  return { ...data, updateSubmissions: [...others, next] };
}

const cleanOfficers = (officers) =>
  officers.map((o) => ({
    name: o.name.trim(),
    exec_title: o.exec_title.trim(),
    ua_email: o.ua_email.trim().toLowerCase(),
    is_primary_contact: Boolean(o.is_primary_contact),
  }));

export function StoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    writeSession({
      role: state.role,
      joinRequests: state.data.joinRequests,
      updateSubmissions: state.data.updateSubmissions,
      published: state.published,
      refreshRequests: state.data.refreshRequests,
      refreshSelection: state.refreshSelection,
    });
  }, [state]);

  // Toasts queue and show one at a time. A toast with a `kind` replaces any
  // queued or showing toast of the same kind, so rapid role switches never
  // leave an outdated "Viewing as ..." on screen.
  const showToast = useCallback((text, kind = null) => {
    toastId.current += 1;
    const toast = { id: toastId.current, text, kind };
    setToasts((q) => [...(kind ? q.filter((t) => t.kind !== kind) : q), toast]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((q) => q.filter((t) => t.id !== id));
  }, []);

  const setRole = useCallback(
    (roleId) => {
      const role = ROLES.find((r) => r.id === roleId);
      if (!role) return;
      setState((s) => ({ ...s, role: roleId }));
      showToast(`Viewing as ${role.label}.`, 'role');
    },
    [showToast],
  );

  const addJoinRequest = useCallback(({ group_id, student_name, ua_email, interest_note }) => {
    requestCounter += 1;
    const request = {
      request_id: `jr-${Date.now().toString(36)}-${requestCounter}`,
      group_id,
      student_name,
      ua_email,
      interest_note: (interest_note || '').trim(),
      submitted_at: DEMO_TODAY,
      status: 'New',
      reviewed_by: null,
      reviewed_at: null,
    };
    setState((s) => ({
      ...s,
      data: { ...s.data, joinRequests: [...s.data.joinRequests, request] },
    }));
    return request;
  }, []);

  // Join-request inbox (CAP-6). Declined records are kept, hidden from the inbox.
  const reviewJoinRequest = useCallback((requestId, status) => {
    setState((s) => ({
      ...s,
      data: {
        ...s.data,
        joinRequests: s.data.joinRequests.map((r) =>
          r.request_id === requestId
            ? { ...r, status, reviewed_by: DEMO_USERS[s.role].name, reviewed_at: DEMO_TODAY }
            : r,
        ),
      },
    }));
  }, []);

  const markAdded = useCallback((id) => reviewJoinRequest(id, 'Added to channel'), [reviewJoinRequest]);
  const declineRequest = useCallback((id) => reviewJoinRequest(id, 'Declined'), [reviewJoinRequest]);

  // Exec manual edit (CAP-7). Never touches live group data: it only writes
  // the group's open submission, keeping any roster part already in it.
  const submitEdit = useCallback((groupId, values) => {
    setState((s) => {
      const group = s.data.groups.find((g) => g.group_id === groupId);
      if (!group) return s;
      const fields = Object.fromEntries(groupDiff(group, values).map((c) => [c.field, c.proposed]));
      const data = upsertSubmission(s, groupId, DEMO_USERS[s.role].name, (open) => ({
        source: open?.proposed_changes?.roster ? 'Roster update (AI)' : 'Manual edit',
        proposed_changes: { fields, roster: open?.proposed_changes?.roster || null },
      }));
      return { ...s, data };
    });
  }, []);

  // Exec AI roster update (CAP-8). Replaces the officers part of the open
  // submission, keeping any field edits already in it.
  const submitRoster = useCallback((groupId, { officers, pastedText, parsed }) => {
    setState((s) => {
      const current = officersFor(groupId, s.data.groupRoster, s.data.people);
      const clean = cleanOfficers(officers);
      const { added, removed, changed } = officerDiff(current, clean);
      const data = upsertSubmission(s, groupId, DEMO_USERS[s.role].name, (open) => ({
        source: 'Roster update (AI)',
        proposed_changes: {
          fields: open?.proposed_changes?.fields || {},
          roster: { officers: clean, added, removed, changed },
        },
        pasted_roster_text: pastedText,
        ai_parsed_roster: parsed,
      }));
      return { ...s, data };
    });
  }, []);

  // ---------- Coordinator (slice 3a) ----------
  // Publishing is the only way live data changes: Approve, or the
  // Coordinator's own Save / Publish roster.

  const reviewer = (s) => DEMO_USERS[s.role]?.name || DEMO_USERS.coordinator.name;

  // CAP-12 Approve: publishes the submission's fields and roster, refreshes
  // last_updated, and marks it Approved.
  const approveSubmission = useCallback((submissionId) => {
    setState((s) => {
      const sub = s.data.updateSubmissions.find((x) => x.submission_id === submissionId);
      if (!sub || sub.status !== 'Pending') return s;
      const published = publishGroupChange(
        s.published,
        s.data,
        sub.group_id,
        { fields: sub.proposed_changes?.fields || {}, officers: sub.proposed_changes?.roster?.officers || null },
        DEMO_TODAY,
      );
      const subs = s.data.updateSubmissions.map((x) =>
        x.submission_id === submissionId
          ? { ...x, status: 'Approved', reviewed_by: reviewer(s), reviewed_at: DEMO_TODAY, published_at: DEMO_TODAY }
          : x,
      );
      return withPublished(s, published, subs);
    });
  }, []);

  // CAP-12 Return: sends it back with a required note; live entry unchanged.
  const returnSubmission = useCallback((submissionId, note) => {
    const text = (note || '').trim();
    if (!text) return;
    setState((s) => {
      const sub = s.data.updateSubmissions.find((x) => x.submission_id === submissionId);
      if (!sub || sub.status !== 'Pending') return s;
      const subs = s.data.updateSubmissions.map((x) =>
        x.submission_id === submissionId
          ? { ...x, status: 'Returned', return_note: text, reviewed_by: reviewer(s), reviewed_at: DEMO_TODAY }
          : x,
      );
      return { ...s, data: { ...s.data, updateSubmissions: subs } };
    });
  }, []);

  // CAP-7 Coordinator Save: publishes the changed fields immediately.
  const publishGroupEdit = useCallback((groupId, values) => {
    setState((s) => {
      const group = s.data.groups.find((g) => g.group_id === groupId);
      if (!group) return s;
      const fields = Object.fromEntries(groupDiff(group, values).map((c) => [c.field, c.proposed]));
      return withPublished(s, publishGroupChange(s.published, s.data, groupId, { fields }, DEMO_TODAY));
    });
  }, []);

  // CAP-8 Coordinator Publish roster: replaces the officers immediately.
  const publishRoster = useCallback((groupId, officers) => {
    setState((s) =>
      withPublished(s, publishGroupChange(s.published, s.data, groupId, { officers: cleanOfficers(officers) }, DEMO_TODAY)),
    );
  }, []);

  // CAP-7 Coordinator staff role Save. `values.selection_process` is text,
  // one step per line.
  const publishStaffEdit = useCallback((roleId, values) => {
    setState((s) => {
      const fields = {
        selection_process: stepsFromText(values.selection_process),
        how_to_apply: (values.how_to_apply || '').trim(),
        interest_link: (values.interest_link || '').trim(),
      };
      return withPublished(s, publishStaffChange(s.published, s.data, roleId, fields, DEMO_TODAY));
    });
  }, []);

  // ---------- Content Health (slice 3b) ----------

  // Which Content Health rows "Draft refresh requests" drafts for (entry keys).
  const setRefreshSelection = useCallback((keys) => {
    setState((s) => ({ ...s, refreshSelection: [...keys] }));
  }, []);

  // CAP-9 "Send N requests" (simulated: nothing leaves the browser).
  const sendRefreshRequests = useCallback((items) => {
    setState((s) => ({
      ...s,
      refreshSelection: [],
      data: {
        ...s.data,
        refreshRequests: applyRefreshSends(s.data.refreshRequests, items, DEMO_TODAY, () => {
          refreshCounter += 1;
          return `rr-${Date.now().toString(36)}-${refreshCounter}`;
        }),
      },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState((s) => seedState(s.role, createSeed()));
    showToast('Demo data reset.');
  }, [showToast]);

  const value = useMemo(() => {
    const role = ROLES.find((r) => r.id === state.role);
    return {
      today: DEMO_TODAY,
      role,
      user: DEMO_USERS[state.role],
      data: state.data,
      published: state.published,
      setRole,
      addJoinRequest,
      markAdded,
      declineRequest,
      submitEdit,
      submitRoster,
      approveSubmission,
      returnSubmission,
      publishGroupEdit,
      publishRoster,
      publishStaffEdit,
      refreshSelection: state.refreshSelection,
      setRefreshSelection,
      sendRefreshRequests,
      resetDemo,
      toasts,
      showToast,
      dismissToast,
    };
  }, [
    state,
    toasts,
    setRole,
    addJoinRequest,
    markAdded,
    declineRequest,
    submitEdit,
    submitRoster,
    approveSubmission,
    returnSubmission,
    publishGroupEdit,
    publishRoster,
    publishStaffEdit,
    setRefreshSelection,
    sendRefreshRequests,
    resetDemo,
    showToast,
    dismissToast,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
