import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorState = ({
  title = 'Something went wrong',
  message = 'We could not load this content. Please try again.',
  onRetry = null,
}) => {
  return (
    <div className="state-box state-box--error" role="alert">
      <div className="state-box__icon state-box__icon--danger">
        <AlertCircle size={34} aria-hidden="true" />
      </div>
      <h3 className="state-box__title">{title}</h3>
      <p className="state-box__description">{message}</p>
      {onRetry && (
        <div className="state-box__action">
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};

export default ErrorState;
