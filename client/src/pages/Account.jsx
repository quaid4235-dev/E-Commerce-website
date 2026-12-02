import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, Package, LogOut, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { updatePasswordApi } from '../api/authApi';
import { getMyOrdersApi } from '../api/orderApi';
import FormInput from '../components/common/FormInput';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import {
  PAKISTAN_PROVINCES,
  isValidPakistanPhone,
  isValidPostalCode,
} from '../utils/validators';

const Account = () => {
  const { user, updateProfile, logout } = useAuth();
  const { resetLocalCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: {
      fullName: user?.address?.fullName || '',
      phone: user?.address?.phone || '',
      address: user?.address?.address || '',
      city: user?.address?.city || '',
      province: user?.address?.province || 'Punjab',
      postalCode: user?.address?.postalCode || '',
    },
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    getMyOrdersApi({ page: 1, limit: 4 })
      .then((res) => setRecentOrders(res?.data?.orders || []))
      .catch(() => {});
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('addr_')) {
      const field = name.replace('addr_', '');
      setProfileForm((prev) => ({
        ...prev,
        address: { ...prev.address, [field]: value },
      }));
    } else {
      setProfileForm((prev) => ({ ...prev, [name]: value }));
    }
    setProfileErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      nextErr.name = 'Name must be at least 2 characters.';
    }
    if (profileForm.phone && !isValidPakistanPhone(profileForm.phone)) {
      nextErr.phone = 'Enter a valid Pakistani phone number.';
    }
    if (profileForm.address.phone && !isValidPakistanPhone(profileForm.address.phone)) {
      nextErr.addr_phone = 'Enter a valid Pakistani phone number.';
    }
    if (profileForm.address.postalCode && !isValidPostalCode(profileForm.address.postalCode)) {
      nextErr.addr_postalCode = 'Postal code must be 5 digits.';
    }

    if (Object.keys(nextErr).length > 0) {
      setProfileErrors(nextErr);
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      toast.success('Account details updated successfully');
    } catch (err) {
      toast.error(err.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!pwForm.currentPassword) nextErr.currentPassword = 'Current password is required.';
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) {
      nextErr.newPassword = 'New password must be at least 6 characters.';
    }
    if (pwForm.confirmNewPassword !== pwForm.newPassword) {
      nextErr.confirmNewPassword = 'Passwords do not match.';
    }
    if (Object.keys(nextErr).length > 0) {
      setPwErrors(nextErr);
      return;
    }

    setSavingPw(true);
    try {
      const res = await updatePasswordApi({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success(res.message || 'Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to update password');
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = () => {
    logout();
    resetLocalCart();
    toast.info('Logged out successfully');
    navigate('/');
  };

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">My Account</h1>
          <p className="page-subtitle">
            Member since {formatDate(user?.createdAt)} &bull; {user?.email}
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </button>
      </div>

      <div className="account-layout">
        <div className="account-main">
          <form className="card-panel" onSubmit={handleSaveProfile} noValidate>
            <h2 className="card-panel__title">
              <User size={18} aria-hidden="true" />
              Profile &amp; Saved Shipping Information
            </h2>

            <div className="form-grid-2">
              <FormInput
                name="name"
                label="Full Name"
                value={profileForm.name}
                onChange={handleProfileChange}
                error={profileErrors.name}
                required
              />
              <FormInput
                name="email_readonly"
                label="Email Address"
                value={user?.email || ''}
                disabled
                helperText="Account email cannot be modified directly"
              />
              <FormInput
                name="phone"
                label="Phone Number"
                value={profileForm.phone}
                onChange={handleProfileChange}
                error={profileErrors.phone}
                placeholder="03001234567"
              />
              <FormInput
                name="addr_fullName"
                label="Default Recipient Name"
                value={profileForm.address.fullName}
                onChange={handleProfileChange}
                placeholder="Recipient full name"
              />
              <FormInput
                name="addr_phone"
                label="Shipping Phone"
                value={profileForm.address.phone}
                onChange={handleProfileChange}
                error={profileErrors.addr_phone}
                placeholder="03001234567"
              />
              <FormInput
                name="addr_city"
                label="City"
                value={profileForm.address.city}
                onChange={handleProfileChange}
                placeholder="e.g., Lahore"
              />
            </div>

            <FormInput
              name="addr_address"
              label="Street Address"
              value={profileForm.address.address}
              onChange={handleProfileChange}
              placeholder="House/Flat #, Street, Area"
            />

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="addr_province" className="form-label">
                  Province / Territory
                </label>
                <select
                  id="addr_province"
                  name="addr_province"
                  value={profileForm.address.province}
                  onChange={handleProfileChange}
                  className="form-control"
                >
                  {PAKISTAN_PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>
              <FormInput
                name="addr_postalCode"
                label="Postal Code"
                value={profileForm.address.postalCode}
                onChange={handleProfileChange}
                error={profileErrors.addr_postalCode}
                placeholder="54000"
                maxLength={5}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? (
                <>
                  <Loader2 size={16} className="spin-icon" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </form>

          <form className="card-panel" onSubmit={handleChangePassword} noValidate>
            <h2 className="card-panel__title">
              <Lock size={18} aria-hidden="true" />
              Change Password
            </h2>

            <div className="form-grid-3">
              <FormInput
                name="currentPassword"
                label="Current Password"
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => {
                  setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }));
                  setPwErrors((prev) => ({ ...prev, currentPassword: '' }));
                }}
                error={pwErrors.currentPassword}
                required
              />
              <FormInput
                name="newPassword"
                label="New Password"
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => {
                  setPwForm((prev) => ({ ...prev, newPassword: e.target.value }));
                  setPwErrors((prev) => ({ ...prev, newPassword: '' }));
                }}
                error={pwErrors.newPassword}
                required
              />
              <FormInput
                name="confirmNewPassword"
                label="Confirm New Password"
                type="password"
                value={pwForm.confirmNewPassword}
                onChange={(e) => {
                  setPwForm((prev) => ({ ...prev, confirmNewPassword: e.target.value }));
                  setPwErrors((prev) => ({ ...prev, confirmNewPassword: '' }));
                }}
                error={pwErrors.confirmNewPassword}
                required
              />
            </div>

            <button type="submit" className="btn btn-outline" disabled={savingPw}>
              {savingPw ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>

        <aside className="account-sidebar">
          <div className="card-panel">
            <div className="section-header section-header--compact">
              <h2 className="card-panel__title">
                <Package size={18} aria-hidden="true" />
                Recent Orders
              </h2>
              <Link to="/orders" className="btn-link">
                View All
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="muted-note">You have not placed any orders yet.</p>
            ) : (
              <div className="mini-orders-list">
                {recentOrders.map((ord) => (
                  <Link key={ord._id} to={`/orders/${ord._id}`} className="mini-order-item">
                    <div>
                      <strong>{ord.orderNumber}</strong>
                      <span>{formatDate(ord.createdAt)}</span>
                    </div>
                    <div className="mini-order-item__right">
                      <OrderStatusBadge status={ord.status} />
                      <strong>{formatCurrency(ord.totalAmount)}</strong>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Account;
