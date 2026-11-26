function ErrorMessage({ message, onRetry, onDismiss }) {
  if (!message) return null;

  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      <div className="alert-actions">
        {onRetry && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            className="alert-close"
            onClick={onDismiss}
            aria-label="Dismiss error"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}

export default ErrorMessage;
