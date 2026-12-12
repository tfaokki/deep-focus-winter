import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import './ToastNotification.css';

export default function ToastNotification({ notification, onDismiss, onAction }) {
  if (!notification) return null;

  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <div className="toast-banner__body">
        <CheckCircle2 size={18} className="toast-banner__icon" />
        <div className="toast-banner__text">
          <div className="toast-banner__title font-serif">{notification.title}</div>
          <p className="toast-banner__subtitle">{notification.message}</p>
        </div>
      </div>

      <div className="toast-banner__actions">
        {notification.actionLabel && onAction && (
          <button
            type="button"
            className="btn btn-primary toast-banner__action"
            onClick={onAction}
          >
            <span>{notification.actionLabel}</span>
            <ArrowRight size={14} />
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
