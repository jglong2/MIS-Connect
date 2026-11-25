import { render } from '@testing-library/react';
import App from '../App.jsx';
import { StoreProvider, STORAGE_KEY } from '../state/store.jsx';

export function renderAt(hash, { role } = {}) {
  window.location.hash = hash;
  if (role) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ role }));
  return render(
    <StoreProvider>
      <App />
    </StoreProvider>,
  );
}

export function savedState() {
  return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY));
}
