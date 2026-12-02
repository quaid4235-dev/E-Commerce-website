import { Link } from 'react-router-dom';
import { Home, ShoppingBag } from 'lucide-react';

const NotFound = ({
  title = 'Page Not Found',
  message = "The page you're looking for doesn't exist or may have been moved.",
}) => {
  return (
    <div className="container not-found-page">
      <div className="not-found-card">
        <span className="not-found-code">404</span>
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary">
            <Home size={17} />
            Go Home
          </Link>
          <Link to="/shop" className="btn btn-outline">
            <ShoppingBag size={17} />
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
