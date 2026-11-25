import { useEffect } from 'react';
import { TOAST_MS, useStore } from '../state/store.jsx';

// One at a time, bottom center, self-dismisses after 5 s. Text only.
export default function Toast() {
  const { toasts, dismissToast } = useStore();
  const current = toasts[0];

  useEffect(() => {
    if (!current) return undefined;
    const t = setTimeout(() => dismissToast(current.id), TOAST_MS);
    return () => clearTimeout(t);
  }, [current, dismissToast]);

  return (
    <div className="toast-region" aria-live="polite" role="status">
      {current && (
        <div className="toast" key={current.id}>
          {current.text}
        </div>
      )}
    </div>
  );
}
