import { act, render } from '@testing-library/react';
import App from '../App.jsx';
import { StoreProvider, STORAGE_KEY } from '../state/store.jsx';

// `session` adds saved session state (joinRequests, updateSubmissions) as if
// the demo had already been used in this browser tab.
export function renderAt(hash, { role, session } = {}) {
  window.location.hash = hash;
  if (role || session) {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ role: role || 'student', ...session }));
  }
  return render(
    <StoreProvider>
      <App />
    </StoreProvider>,
  );
}

// The seed has no Info pending group. This session overlay (the same
// `published` overlay a publish writes) makes one: status Info Pending, no
// description, how to join, or last_updated.
export function pendingGroupSession(groupId) {
  return {
    published: {
      groups: { [groupId]: { status: 'Info Pending', description: '', how_to_join: '', channel_access_note: '', apply_link: '', last_updated: null } },
    },
  };
}

export function savedState() {
  return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY));
}

// Navigate after mount, the way a link click or a submit does.
export function go(hash) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
