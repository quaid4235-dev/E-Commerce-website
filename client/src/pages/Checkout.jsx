import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, Lock, Loader2, ShoppingBag } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { createOrderApi } from '../api/orderApi';
import FormInput from '../components/common/FormInput';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/formatCurrency';
import {
  PAKISTAN_PROVINCES,
  isValidEmail,
  isValidPakistanPhone,
  isValidPostalCode,
} from '../utils/validators';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const Checkout = () => {
  const { user } = useAuth();
  const { cart, items, refreshCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const idempotencyKey = useMemo(() => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }, []);

  const [form, setForm] = useState({
    fullName: user?.address?.fullName || user?.name || '',
    email: user?.email || '',
    phone: user?.address?.phone || user?.phone || '',
    address: user?.address?.address || '',
    city: user?.address?.city || '',
    province: user?.address?.province || 'Punjab',
    postalCode: user?.address?.postalCode || '',
    instructions: '',
  });
  const [paymentMethod] = useState('COD');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.address?.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.address?.phone || user.phone || '',
        address: prev.address || user.address?.address || '',
        city: prev.city || user.address?.city || '',
        province: prev.province || user.address?.province || 'Punjab',
        postalCode: prev.postalCode || user.address?.postalCode || '',
      }));
    }
  }, [user]);

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name is required (at least 2 characters).';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidPakistanPhone(form.phone)) {
      nextErrors.phone = 'Enter a valid Pakistani phone number (e.g., 03001234567).';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      nextErrors.address = 'Complete street address is required.';
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      nextErrors.city = 'City is required.';
    }
    if (!form.province.trim()) {
      nextErrors.province = 'Province is required.';
    }
    if (!isValidPostalCode(form.postalCode)) {
      nextErrors.postalCode = 'Enter a valid 5-digit postal code (e.g., 54000).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) {
      toast.error('Please fix the highlighted shipping fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createOrderApi({
        shippingAddress: form,
        paymentMethod,
        idempotencyKey,
      });
      await refreshCart();
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${res.data.order._id}`, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not place order. Please review your cart.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container page-container">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          action={
            <Link to="/shop" className="btn btn-primary">
              Go to Shop
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">Complete your shipping information to place your order</p>
        </div>
        <span className="secure-badge">
          <Lock size={15} aria-hidden="true" />
          Verified Backend Pricing
        </span>
      </div>

      <form className="checkout-layout" onSubmit={handleSubmitOrder} noValidate>
        <div className="checkout-main">
          <section className="card-panel">
            <h2 className="card-panel__title">1. Shipping Information</h2>
            <div className="form-grid-2">
              <FormInput
                name="fullName"
                label="Full Name"
                value={form.fullName}
                onChange={handleChange}
                error={errors.fullName}
                placeholder="e.g., Bilal Ahmed"
                required
              />
              <FormInput
                name="email"
                label="Email Address"
                type="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="you@example.com"
                required
              />
              <FormInput
                name="phone"
                label="Phone Number (Pakistan)"
                value={form.phone}
                onChange={handleChange}
                error={errors.phone}
                placeholder="03001234567 or +923001234567"
                required
              />
              <FormInput
                name="city"
                label="City"
                value={form.city}
                onChange={handleChange}
                error={errors.city}
                placeholder="e.g., Lahore, Karachi, Islamabad"
                required
              />
            </div>

            <FormInput
              name="address"
              label="Street Address"
              value={form.address}
              onChange={handleChange}
              error={errors.address}
              placeholder="House/Flat #, Street, Sector/Block, Area"
              required
            />

            <div className="form-grid-2">
              <div className={`form-group ${errors.province ? 'form-group--error' : ''}`}>
                <label htmlFor="province" className="form-label">
                  Province / Territory <span className="required-mark">*</span>
                </label>
                <select
                  id="province"
                  name="province"
                  value={form.province}
                  onChange={handleChange}
                  className="form-control"
                >
                  {PAKISTAN_PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
                {errors.province && <span className="form-error">{errors.province}</span>}
              </div>

              <FormInput
                name="postalCode"
                label="Postal Code"
                value={form.postalCode}
                onChange={handleChange}
                error={errors.postalCode}
                placeholder="e.g., 54000"
                maxLength={5}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="instructions" className="form-label">
                Additional Delivery Instructions (Optional)
              </label>
              <textarea
                id="instructions"
                name="instructions"
                rows={3}
                value={form.instructions}
                onChange={handleChange}
                placeholder="Nearest landmark, preferred delivery time, or gate instructions"
                className="form-control"
              />
            </div>
          </section>

          <section className="card-panel">
            <h2 className="card-panel__title">2. Payment Method</h2>
            <label className="payment-option payment-option--selected">
              <input type="radio" name="paymentMethod" value="COD" checked readOnly />
              <div className="payment-option__icon">
                <Banknote size={22} aria-hidden="true" />
              </div>
              <div className="payment-option__body">
                <strong>Cash on Delivery (COD)</strong>
                <span>Pay in Pakistani Rupees (PKR) at your doorstep upon order arrival.</span>
              </div>
              <CheckCircle2 size={20} className="payment-option__check" aria-hidden="true" />
            </label>
          </section>
        </div>

        <aside className="checkout-sidebar">
          <div className="summary-card">
            <h2 className="summary-card__title">Order Summary</h2>

            <div className="checkout-items">
              {items.map((item) => (
                <div key={item.product._id} className="checkout-item">
                  <img
                    src={resolveImageUrl(item.product.images?.[0], FALLBACK_PRODUCT_IMAGE)}
                    alt={item.product.name}
                    onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
                  />
                  <div className="checkout-item__info">
                    <p>{item.product.name}</p>
                    <span>
                      Qty: {item.quantity} &times; {formatCurrency(item.product.price)}
                    </span>
                  </div>
                  <strong>{formatCurrency(item.subtotal)}</strong>
                </div>
              ))}
            </div>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping Fee</span>
                <span>{cart.shippingFee === 0 ? 'Free' : formatCurrency(cart.shippingFee)}</span>
              </div>
              <div className="summary-divider" />
              <div className="summary-row summary-row--total">
                <span>Total Amount</span>
                <span>{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            {cart.hasUnavailableItems && (
              <p className="summary-warning">
                Some items in your cart exceed available stock. Please update your{' '}
                <Link to="/cart">cart</Link>.
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={submitting || cart.hasUnavailableItems}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="spin-icon" />
                  Placing Order...
                </>
              ) : (
                `Place Order (${formatCurrency(cart.totalAmount)})`
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;
