import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Notification({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast-banner ${isError ? 'error' : ''}`}>
        {isError ? (
          <AlertCircle size={18} aria-hidden="true" />
        ) : (
          <CheckCircle2 size={18} aria-hidden="true" />
        )}
        <span>{toast.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
