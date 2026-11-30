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
