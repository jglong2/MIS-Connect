import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSeed, DEMO_TODAY, DEMO_USERS, ROLES } from '../data/seed.js';
import { groupDiff, officerDiff, officersFor, openSubmissionFor } from '../lib/logic.js';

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

function initialState() {
  const seed = createSeed();
  const saved = readSession();
  if (!saved) return { role: 'student', data: seed };
  // Fresh seed overlaid with only what the session owns (role, join requests,
  // update submissions), so edits to seed.js show up without a Reset.
  return {
    role: ROLES.some((r) => r.id === saved.role) ? saved.role : 'student',
    data: {
      ...seed,
      joinRequests: Array.isArray(saved.joinRequests) ? saved.joinRequests : seed.joinRequests,
      updateSubmissions: Array.isArray(saved.updateSubmissions) ? saved.updateSubmissions : seed.updateSubmissions,
    },
  };
}

const StoreContext = createContext(null);

let requestCounter = 0;
let submissionCounter = 0;

// Creates the group's open submission, or replaces it (Submission rules):
// `patch` gets the open one (or null) and returns the parts to change.
function upsertSubmission(data, groupId, submittedBy, patch) {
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
  };
  const others = data.updateSubmissions.filter((s) => s.submission_id !== base.submission_id);
  return { ...data, updateSubmissions: [...others, next] };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    writeSession({
      role: state.role,
      joinRequests: state.data.joinRequests,
      updateSubmissions: state.data.updateSubmissions,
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
      const data = upsertSubmission(s.data, groupId, DEMO_USERS[s.role].name, (open) => ({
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
      const clean = officers.map((o) => ({
        name: o.name.trim(),
        exec_title: o.exec_title.trim(),
        ua_email: o.ua_email.trim().toLowerCase(),
        is_primary_contact: Boolean(o.is_primary_contact),
      }));
      const { added, removed, changed } = officerDiff(current, clean);
      const data = upsertSubmission(s.data, groupId, DEMO_USERS[s.role].name, (open) => ({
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

  const resetDemo = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState((s) => ({ role: s.role, data: createSeed() }));
    showToast('Demo data reset.');
  }, [showToast]);

  const value = useMemo(() => {
    const role = ROLES.find((r) => r.id === state.role);
    return {
      today: DEMO_TODAY,
      role,
      user: DEMO_USERS[state.role],
      data: state.data,
      setRole,
      addJoinRequest,
      markAdded,
      declineRequest,
      submitEdit,
      submitRoster,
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
