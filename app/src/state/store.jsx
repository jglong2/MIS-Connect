import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSeed, DEMO_TODAY, DEMO_USERS, ROLES } from '../data/seed.js';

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
  // Fresh seed overlaid with only what the session owns (role, join requests),
  // so edits to seed.js show up without a Reset.
  return {
    role: ROLES.some((r) => r.id === saved.role) ? saved.role : 'student',
    data: { ...seed, joinRequests: Array.isArray(saved.joinRequests) ? saved.joinRequests : seed.joinRequests },
  };
}

const StoreContext = createContext(null);

let requestCounter = 0;

export function StoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    writeSession({ role: state.role, joinRequests: state.data.joinRequests });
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
      resetDemo,
      toasts,
      showToast,
      dismissToast,
    };
  }, [state, toasts, setRole, addJoinRequest, resetDemo, showToast, dismissToast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
