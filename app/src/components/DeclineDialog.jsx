import { useEffect, useRef } from 'react';

// The only dialog in MIS Connect. Focus starts on Cancel, Tab and Shift+Tab
// stay inside, Esc or Cancel closes with no change. The caller returns focus.
// Clicking the backdrop does not move focus, and focus that escapes the dialog
// any other way is sent back to Cancel.
export default function DeclineDialog({ studentName, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  // Set while closing, so the caller can move focus back to the page.
  const closing = useRef(false);

  useEffect(() => {
    cancelRef.current?.focus();
    function onFocusIn(e) {
      if (closing.current || !dialogRef.current || dialogRef.current.contains(e.target)) return;
      cancelRef.current?.focus();
    }
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, []);

  function cancel() {
    closing.current = true;
    onCancel();
  }

  function confirm() {
    closing.current = true;
    onConfirm();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cancel();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = dialogRef.current.querySelectorAll('button');
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className="dialog-backdrop"
      data-testid="dialog-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="decline-dialog-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <h2 className="card-title" id="decline-dialog-title">
          Decline {studentName}&apos;s request? They won&apos;t be notified in the mockup.
        </h2>
        <div className="dialog-actions">
          <button type="button" className="btn btn-outline" ref={cancelRef} onClick={cancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={confirm}>
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
