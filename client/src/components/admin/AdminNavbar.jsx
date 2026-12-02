import { Menu, LogOut, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';

const AdminNavbar = ({ title, onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { resetLocalCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    resetLocalCart();
    toast.info('Logged out from admin panel');
    navigate('/login');
  };

  return (
    <header className="admin-navbar">
      <div className="admin-navbar__left">
        <button
          type="button"
          className="icon-btn admin-navbar__menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle admin menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="admin-navbar__title">{title || 'Admin Dashboard'}</h1>
      </div>

      <div className="admin-navbar__right">
        <div className="admin-navbar__user">
          <UserCircle size={20} aria-hidden="true" />
          <span>{user?.name || 'Admin'}</span>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;
