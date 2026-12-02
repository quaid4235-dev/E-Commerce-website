import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/common/LoadingSpinner';

const GuestRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullPage text="Loading..." />;
  }

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || (isAdmin ? '/admin' : '/');
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default GuestRoute;
