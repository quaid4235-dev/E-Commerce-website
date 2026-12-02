import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ size = 28, text = '', fullPage = false }) => {
  return (
    <div className={`loading-spinner-wrap ${fullPage ? 'loading-spinner-wrap--full' : ''}`}>
      <Loader2 size={size} className="spin-icon" aria-hidden="true" />
      {text && <span className="loading-spinner-text">{text}</span>}
    </div>
  );
};

export default LoadingSpinner;
