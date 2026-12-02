import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  User,
  Search,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Package,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';
import { getCategoriesApi } from '../../api/productApi';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, resetLocalCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const catRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    getCategoriesApi()
      .then((res) => {
        setCategories(res?.data?.categories || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (catRef.current && !catRef.current.contains(event.target)) {
        setCatDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const handleLogout = () => {
    logout();
    resetLocalCart();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);
    toast.info('You have been logged out');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <div className="navbar__left">
          <button
            type="button"
            className="navbar__mobile-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="navbar__brand" onClick={() => setMobileMenuOpen(false)}>
            <img
              className="navbar__logo"
              src="/images/shopora-logo.png"
              alt="SHOPORA — Shop Smart. Live Better."
            />
          </Link>
        </div>

        <nav className="navbar__links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Shop
          </NavLink>

          <div className="dropdown" ref={catRef}>
            <button
              type="button"
              className="nav-link dropdown__trigger"
              onClick={() => setCatDropdownOpen((prev) => !prev)}
              aria-expanded={catDropdownOpen}
            >
              Categories
              <ChevronDown size={15} />
            </button>

            {catDropdownOpen && (
              <div className="dropdown__menu">
                <Link
                  to="/shop"
                  className="dropdown__item"
                  onClick={() => setCatDropdownOpen(false)}
                >
                  All Categories
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    className="dropdown__item"
                    onClick={() => setCatDropdownOpen(false)}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <form className="navbar__search" onSubmit={handleSearchSubmit} role="search">
          <Search size={16} className="navbar__search-icon" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, gadgets, apparel..."
            aria-label="Search products"
            className="navbar__search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="navbar__search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </form>

        <div className="navbar__actions">
          <Link to="/cart" className="navbar__cart-btn" aria-label={`Shopping cart with ${itemCount} items`}>
            <ShoppingCart size={20} />
            {itemCount > 0 && <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="dropdown" ref={accountRef}>
              <button
                type="button"
                className="navbar__user-btn"
                onClick={() => setAccountDropdownOpen((prev) => !prev)}
                aria-expanded={accountDropdownOpen}
              >
                <UserCircle size={20} />
                <span className="navbar__user-name">{user?.name?.split(' ')[0]}</span>
                <ChevronDown size={14} />
              </button>

              {accountDropdownOpen && (
                <div className="dropdown__menu dropdown__menu--right">
                  <div className="dropdown__header">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="dropdown__item dropdown__item--highlight"
                      onClick={() => setAccountDropdownOpen(false)}
                    >
                      <ShieldCheck size={16} />
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/account"
                    className="dropdown__item"
                    onClick={() => setAccountDropdownOpen(false)}
                  >
                    <User size={16} />
                    My Account
                  </Link>
                  <Link
                    to="/orders"
                    className="dropdown__item"
                    onClick={() => setAccountDropdownOpen(false)}
                  >
                    <Package size={16} />
                    My Orders
                  </Link>
                  <button
                    type="button"
                    className="dropdown__item dropdown__item--danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar__auth-links">
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <form className="mobile-drawer__search" onSubmit={handleSearchSubmit}>
            <Search size={16} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Go
            </button>
          </form>

          <div className="mobile-drawer__links">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileMenuOpen(false)}>
              All Products
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="mobile-drawer__sublink"
                onClick={() => setMobileMenuOpen(false)}
              >
                {cat.name}
              </Link>
            ))}
            <hr />
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/account" onClick={() => setMobileMenuOpen(false)}>
                  My Account
                </Link>
                <Link to="/orders" onClick={() => setMobileMenuOpen(false)}>
                  My Orders
                </Link>
                <Link to="/cart" onClick={() => setMobileMenuOpen(false)}>
                  Shopping Cart ({itemCount})
                </Link>
                <button type="button" className="mobile-drawer__logout" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <div className="mobile-drawer__auth">
                <Link
                  to="/login"
                  className="btn btn-outline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
