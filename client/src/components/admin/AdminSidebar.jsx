import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ClipboardList,
  Users,
  ArrowLeft,
  X,
} from 'lucide-react';

const AdminSidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { to: '/admin/customers', label: 'Customers', icon: Users },
  ];

  return (
    <>
      {isOpen && <div className="admin-sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`admin-sidebar ${isOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__header">
          <Link to="/admin" className="admin-sidebar__brand" onClick={onClose}>
            <img
              className="navbar__logo"
              src="/images/shopora-logo.png"
              alt="SHOPORA Admin"
            />
          </Link>
          <button
            type="button"
            className="icon-btn admin-sidebar__close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`
                }
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/" className="admin-nav-link" onClick={onClose}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
